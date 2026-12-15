# StudyOS local setup for Windows (zero cost). Safe to re-run.
$ErrorActionPreference = "Stop"
$root = $PSScriptRoot
if (-not (Test-Path "$root\AgenticService") -or -not (Test-Path "$root\Frontend")) {
    Write-Host "Put this script in the StudyOS-main folder (next to AgenticService and Frontend) and run it again." -ForegroundColor Red
    exit 1
}
function Step($msg) { Write-Host "`n=== $msg" -ForegroundColor Cyan }
function Have($cmd) { [bool](Get-Command $cmd -ErrorAction SilentlyContinue) }

Step "Checking prerequisites"
$py = $null
# Newer Pythons (3.14+) lack wheels for some packages, so pick 3.13 or 3.12 when the launcher has them.
if (Have "py") { foreach ($v in "3.13", "3.12") { $p = & py "-$v" -c "import sys; print(sys.executable)" 2>$null; if ($LASTEXITCODE -eq 0 -and $p) { $py = $p.Trim(); break } } }
if (-not $py) { if (Have "py") { $py = "py" } elseif (Have "python") { $py = "python" } }
if (-not $py) { Write-Host "Python not found. Install Python 3.12 from https://www.python.org/downloads/ (tick 'Add python.exe to PATH')." -ForegroundColor Red; exit 1 }
& $py --version
if (-not (Have "node")) { Write-Host "Node.js not found. Install the LTS version from https://nodejs.org/" -ForegroundColor Red; exit 1 }
node --version; npm --version
$mysqlFound = (Have "mysql") -or [bool](Get-Service -Name "MySQL*" -ErrorAction SilentlyContinue)
if ($mysqlFound) { Write-Host "MySQL: found" } else { Write-Host "MySQL: NOT found yet. Continuing with the rest." -ForegroundColor Yellow }

$secret = -join ((1..32) | ForEach-Object { '{0:x2}' -f (Get-Random -Minimum 0 -Maximum 256) })
$agentEnv = "$root\AgenticService\.env"
if (Test-Path $agentEnv) {
    $m = Select-String -Path $agentEnv -Pattern '^INTERNAL_SERVICE_JWT_SECRET=(.+)$'
    if ($m) { $secret = $m.Matches[0].Groups[1].Value }
}

Step "AgenticService: virtual environment + packages (a few minutes)"
Push-Location "$root\AgenticService"
if (-not (Test-Path ".venv")) { & $py -m venv .venv }
& .\.venv\Scripts\python.exe -m pip install --upgrade pip
& .\.venv\Scripts\python.exe -m pip install -r requirements.txt -r requirements-dev.txt
if (-not (Test-Path ".env")) {
@"
# StudyOS AgenticService settings (local)
ENV=development
LLM_PROVIDER=groq
GROQ_API_KEY=
GROQ_MODEL_NAME=llama-3.3-70b-versatile
GEMINI_API_KEY=
QDRANT_URL=
QDRANT_API_KEY=
QDRANT_LOCAL_PATH=vector_db
INTERNAL_SERVICE_JWT_SECRET=$secret
ALLOWED_ORIGINS=http://localhost:3000
"@ | Set-Content -Encoding utf8 ".env"
    Write-Host "Created AgenticService\.env"
} else { Write-Host "AgenticService\.env already exists, left as is" }
Step "AgenticService: running tests (expect 44 passed)"
& .\.venv\Scripts\python.exe -m pytest -q
Pop-Location

Step "Frontend: installing packages (a few minutes)"
Push-Location "$root\Frontend"
npm ci
if (-not (Test-Path ".env.local")) {
@"
# StudyOS Frontend settings (local)
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_SIGN_IN_FALLBACK_REDIRECT_URL=/dashboard
NEXT_PUBLIC_CLERK_SIGN_UP_FALLBACK_REDIRECT_URL=/dashboard
DATABASE_URL=mysql://studyos:studyos_local_pw@localhost:3306/studyos
AGENTIC_SERVICE_URL=http://localhost:8000
INTERNAL_SERVICE_JWT_SECRET=$secret
"@ | Set-Content -Encoding utf8 ".env.local"
    Write-Host "Created Frontend\.env.local"
} else { Write-Host "Frontend\.env.local already exists, left as is" }
Step "Frontend: running tests (expect 63 passed)"
npm run test
Pop-Location

Step "Writing .gitignore"
if (-not (Test-Path "$root\.gitignore")) {
@"
# StudyOS
.env
.env.*
.venv/
__pycache__/
.pytest_cache/
AgenticService/vector_db/
node_modules/
.next/
out/
coverage/
*.tsbuildinfo
.vscode/
.idea/
"@ | Set-Content -Encoding utf8 "$root\.gitignore"
    Write-Host "Created .gitignore"
}
Step "Done"
Write-Host "Next: MySQL, then your keys, then start both services." -ForegroundColor Green