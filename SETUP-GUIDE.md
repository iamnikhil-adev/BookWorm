# Run StudyOS on your Windows PC (free)

Everything below is free. MySQL and the vector database run on your own computer. The only accounts you need are free Groq, Gemini and Clerk keys (no credit card).

Your project folder: `C:\Users\Nikhil\Desktop\Projects\StudyOS-main`

## 1. Run the setup script

1. Copy `setup-windows.ps1` into `C:\Users\Nikhil\Desktop\Projects\StudyOS-main` (next to the `AgenticService` and `Frontend` folders).
2. Open that folder in File Explorer, click the address bar, type `powershell` and press Enter.
3. Run:

   ```
   powershell -ExecutionPolicy Bypass -File .\setup-windows.ps1
   ```

It checks Python and Node, installs all packages, creates both settings files with a matching secret, runs the tests (44 Python, 63 frontend) and adds a `.gitignore`. It takes 5 to 10 minutes. If it stops with a red message, paste that message in the thread.

If it says Python or Node is missing, install them first, reopen PowerShell and run it again:
- Python 3.12: https://www.python.org/downloads/ (tick "Add python.exe to PATH")
- Node.js LTS: https://nodejs.org/

## 2. Install MySQL (free) and create the database

Skip the install if the script said "MySQL: found".

1. In PowerShell run `winget install Oracle.MySQL`, or download "MySQL Installer for Windows" from https://dev.mysql.com/downloads/installer/ and choose **Server only**. Set a root password you'll remember.
2. Open "MySQL 8.0 Command Line Client" from the Start menu, enter the root password, then paste:

   ```sql
   CREATE DATABASE studyos;
   CREATE USER 'studyos'@'localhost' IDENTIFIED BY 'studyos_local_pw';
   GRANT ALL PRIVILEGES ON studyos.* TO 'studyos'@'localhost';
   FLUSH PRIVILEGES;
   ```

That matches the `DATABASE_URL` already in `Frontend\.env.local`. Tables are created automatically the first time the app runs.

## 3. Paste your keys

Open each file in Notepad and paste the key after the `=` with no spaces or quotes.

| Key | Where to get it | File |
| --- | --- | --- |
| `GROQ_API_KEY` | https://console.groq.com/keys | `AgenticService\.env` |
| `GEMINI_API_KEY` | https://aistudio.google.com/apikey | `AgenticService\.env` |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` (`pk_test_...`) | https://dashboard.clerk.com, create an app, then API Keys | `Frontend\.env.local` |
| `CLERK_SECRET_KEY` (`sk_test_...`) | same page | `Frontend\.env.local` |

Never share these files or commit them; the `.gitignore` keeps them out of git.

## 4. Start the app (two windows)

**Window 1, the AI service:**

```
cd C:\Users\Nikhil\Desktop\Projects\StudyOS-main\AgenticService
.venv\Scripts\python -m uvicorn main:app --reload
```

Check http://localhost:8000/health shows `"status":"ok"`.

**Window 2, the website:**

```
cd C:\Users\Nikhil\Desktop\Projects\StudyOS-main\Frontend
npm run dev
```

Open http://localhost:3000, sign up, then upload a syllabus PDF on the Upload page.

Keep both windows open while you use the app. Next time you only need step 4.

## If something goes wrong

- **Window 1 says "FATAL: ... API key is not set":** `GROQ_API_KEY` is empty in `AgenticService\.env`.
- **The website says "Invalid environment configuration":** a Clerk key or `DATABASE_URL` is missing in `Frontend\.env.local`.
- **Upload fails with "Access denied" or "ECONNREFUSED 3306":** MySQL isn't running or step 2 wasn't done. Start it from Services ("MySQL80").
- **Upload fails with "Invalid service token":** `INTERNAL_SERVICE_JWT_SECRET` differs between the two files; make them identical.
- Anything else: paste the error into the thread.
