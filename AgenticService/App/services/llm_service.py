"""
llm_service.py — LangChain wrapper around the configured LLM provider.

Every agent/workflow in App/ talks to the model through this single
`get_llm()` / `call_llm()` choke point, via LangChain's standard chat model
interface. Which provider actually gets called (Groq, Gemini, or Anthropic)
is controlled entirely by `LLM_PROVIDER` in .env — no agent code needs to
change when you switch. No caching, no DB — pure model interaction.
"""

import json
import re
import time
from typing import Optional

from langchain_core.language_models.chat_models import BaseChatModel
from langchain_core.messages import HumanMessage, SystemMessage

from config import settings

# Bounded timeout behavior applied to every provider. Without this, some
# SDKs default to aggressive built-in retry (e.g. ChatGoogleGenerativeAI
# defaults to max_retries=6 with no timeout), which on a rate-limited or slow
# provider can silently hang for minutes before finally raising.
#
# max_retries is deliberately 0 here, NOT >0 — call_llm_json() below already
# retries failed calls at the app level (and can improve the prompt on
# retry, which an SDK-level retry can't). Setting a nonzero SDK-level
# max_retries on top of that multiplies worst-case latency.
#
# The numbers below (15s timeout, paired with retries=1 in every agent's
# call_llm_json() calls) are sized against Vercel's Hobby-plan hard ceiling
# of 60s per serverless function invocation (see maxDuration in each
# Next.js route under Frontend/src/app/api/**) — not just against
# lib/agentic.ts's own fetch timeout. Worst case per call_llm_json
# invocation: 2 attempts x 15s + 1s sleep = 31s. The generate->validate->
# repair workflow can invoke this twice (a generate pass, then a repair
# pass), so true worst case is ~62s — still tight against a 60s ceiling.
# This is a deliberate trade-off, not a guarantee: a genuinely slow-but-
# otherwise-fine LLM response can still get cut off. If timeouts persist
# under real usage, the actual fix is either a paid Vercel tier (300s+
# ceiling) or restructuring generation to be asynchronous (kick off a job,
# poll for completion) rather than blocking the whole HTTP request.
_LLM_MAX_RETRIES = 3
_LLM_TIMEOUT_SECONDS = 15

_llm_cache: dict[tuple, BaseChatModel] = {}


def _build_llm(max_tokens: int, temperature: float) -> BaseChatModel:
    provider = settings.llm_provider.lower()

    if provider == "groq":
        from langchain_groq import ChatGroq

        if not settings.groq_api_key:
            raise ValueError("GROQ_API_KEY is not set (LLM_PROVIDER=groq).")
        return ChatGroq(
            model=settings.groq_model_name,
            api_key=settings.groq_api_key,
            max_tokens=max_tokens,
            temperature=temperature,
            max_retries=_LLM_MAX_RETRIES,
            request_timeout=_LLM_TIMEOUT_SECONDS,
        )

    if provider == "gemini":
        from langchain_google_genai import ChatGoogleGenerativeAI

        if not settings.gemini_api_key:
            raise ValueError("GEMINI_API_KEY is not set (LLM_PROVIDER=gemini).")
        return ChatGoogleGenerativeAI(
            model=settings.gemini_model_name,
            google_api_key=settings.gemini_api_key,
            max_output_tokens=max_tokens,
            temperature=temperature,
            max_retries=_LLM_MAX_RETRIES,
            timeout=_LLM_TIMEOUT_SECONDS,
        )

    if provider == "anthropic":
        from langchain_anthropic import ChatAnthropic

        if not settings.anthropic_api_key:
            raise ValueError("ANTHROPIC_API_KEY is not set (LLM_PROVIDER=anthropic).")
        return ChatAnthropic(
            model=settings.anthropic_model_name,
            anthropic_api_key=settings.anthropic_api_key,
            max_tokens=max_tokens,
            temperature=temperature,
            max_retries=_LLM_MAX_RETRIES,
            default_request_timeout=_LLM_TIMEOUT_SECONDS,
        )

    raise ValueError(
        f"Unknown LLM_PROVIDER '{settings.llm_provider}'. Use 'groq', 'gemini', or 'anthropic'."
    )


def get_llm(max_tokens: int = 4096, temperature: float = 0.0) -> BaseChatModel:
    """Return a cached chat model instance for the given provider/settings."""
    key = (settings.llm_provider, max_tokens, temperature)
    if key not in _llm_cache:
        _llm_cache[key] = _build_llm(max_tokens, temperature)
    return _llm_cache[key]


def _content_to_text(content) -> str:
    """
    Normalize a LangChain message .content value to plain text.

    Most providers (Groq, Anthropic in the common case) return a plain
    string. Gemini (and some Anthropic tool-call responses) can return a
    list of content blocks instead, e.g.:
        [{"type": "text", "text": "..."}]
    This flattens either shape into a single string so every downstream
    consumer (extract_json, logging, etc.) can rely on getting a string.
    """
    if isinstance(content, str):
        return content

    if isinstance(content, list):
        parts = []
        for block in content:
            if isinstance(block, str):
                parts.append(block)
            elif isinstance(block, dict):
                # Standard shape: {"type": "text", "text": "..."}
                if "text" in block:
                    parts.append(block["text"])
                else:
                    parts.append(str(block))
            else:
                parts.append(str(block))
        return "".join(parts)

    # Fallback for any other unexpected shape
    return str(content)


def call_llm(system: str, user: str, max_tokens: int = 4096) -> str:
    """
    Call the configured LLM via LangChain and return raw text.

    Any SDK-level failure (rate limit, auth error, network/timeout) is
    caught here and re-raised as a ValueError, so it's guaranteed to hit
    the `except ValueError` handling every /agent/* route in main.py
    already has — turning what would otherwise be an unhandled exception
    (a bare 500 with no useful body) into a clean, catchable, logged error.
    """
    llm = get_llm(max_tokens=max_tokens)
    try:
        response = llm.invoke([SystemMessage(content=system), HumanMessage(content=user)])
    except Exception as exc:
        provider = settings.llm_provider
        detail = str(exc)
        lowered = detail.lower()
        if "429" in detail or "rate limit" in lowered or "resource_exhausted" in lowered or "quota" in lowered:
            raise ValueError(
                f"LLM provider '{provider}' rate limit / quota exceeded. "
                f"Try again shortly, or switch LLM_PROVIDER / the model name "
                f"in Render's env vars if this keeps happening. Detail: {detail[:300]}"
            ) from exc
        raise ValueError(
            f"LLM provider '{provider}' request failed: {detail[:300]}"
        ) from exc
    return _content_to_text(response.content)


def extract_json(text: str) -> dict:
    """
    Strip markdown fences or prose around a JSON object and parse it.
    Tries: direct parse → ```json fence → ``` fence → first { } block.
    """
    text = _content_to_text(text).strip()

    try:
        return json.loads(text)
    except json.JSONDecodeError:
        pass

    fence = re.search(r"```(?:json)?\s*([\s\S]*?)```", text)
    if fence:
        try:
            return json.loads(fence.group(1).strip())
        except json.JSONDecodeError:
            pass

    brace = re.search(r"\{[\s\S]*\}", text)
    if brace:
        try:
            return json.loads(brace.group(0))
        except json.JSONDecodeError:
            pass

    raise ValueError(
        f"Could not extract valid JSON from model response. Preview: {text[:300]}"
    )


def call_llm_json(
    system: str,
    user: str,
    max_tokens: int = 4096,
    retries: int = 1,
) -> dict:
    """
    Call the LLM expecting JSON. Retries up to `retries` times on parse failure.
    Second+ attempts append a correction hint nudging the model back to raw JSON.
    Default matches what every current call site passes explicitly — see the
    latency-budget comment above _LLM_TIMEOUT_SECONDS for why this is 1, not 2.
    """
    last_error: Optional[Exception] = None

    for attempt in range(retries + 1):
        prompt = user
        if attempt > 0:
            prompt = (
                user
                + "\n\nIMPORTANT: Your previous response could not be parsed as JSON. "
                "Return ONLY a raw JSON object — no fences, no prose, nothing else."
            )
        try:
            raw = call_llm(system, prompt, max_tokens)
            return extract_json(raw)
        except (ValueError, json.JSONDecodeError) as exc:
            last_error = exc
            if attempt < retries:
                time.sleep(1)

    raise ValueError(
        f"Model failed to return valid JSON after {retries + 1} attempts: {last_error}"
    )
