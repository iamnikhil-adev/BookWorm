import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";

// Everything under (dashboard) — dashboard, upload, plan, study/[topicId] —
// requires a signed-in user. Sign-in/sign-up and API health stay public.
//
// API routes are matched here too. Previously only the *page* routes were
// gated — every /api/** route handler was reachable anonymously and fell
// back to a shared "dev-user-01" identity, so unauthenticated callers could
// hit LLM-calling endpoints (notes/mcq/plan generation, upload) for free
// and have their data land in one shared bucket.
// That fallback has since been removed everywhere (routes now return 401
// if somehow reached without a session) — this matcher list is what makes
// that safe to rely on.
// Gate every API route that costs money or touches per-user data; leave
// /api/health public since it does neither.
const isProtectedRoute = createRouteMatcher([
  "/dashboard(.*)",
  "/upload(.*)",
  "/plan(.*)",
  "/study(.*)",
  "/profile(.*)",
  "/reference(.*)",
  "/tree(.*)",
  "/api/upload(.*)",
  "/api/notes(.*)",
  "/api/mcq(.*)",
  "/api/plan(.*)",
  "/api/profile(.*)",
  "/api/reference(.*)",
]);

export default clerkMiddleware(async (auth, req) => {
  if (isProtectedRoute(req)) {
    await auth.protect();
  }
});

export const config = {
  matcher: [
    // Skip Next.js internals and static files
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
