# Local n8n setup (Docker + ngrok + Groq AI + Gmail + Google Sheets)

Your computer runs n8n in Docker. ngrok gives it a fixed public address so Netlify and clients can reach your forms. Your computer has to be on for forms to be answered.

## Part A. Accounts and keys (you, about 20 minutes)

1. **Docker Desktop**: install from docker.com and open it once.
2. **ngrok** (free): sign up at ngrok.com. Copy your **Authtoken**. Under **Domains**, claim your free static domain (looks like `something.ngrok-free.app`).
3. **Groq AI** (free, no card): sign in at console.groq.com with your Google account, open **API Keys**, and create a key.
4. **Gmail for sending**: use a Gmail account and turn on 2-Step Verification. Then open myaccount.google.com/apppasswords, create an app password named "n8n", and copy the 16 letters.
5. **Google Sheet**:
   - Create a sheet with a tab named `Leads`.
   - Paste the header row from `leads-sheet-header.csv` into row 1.
6. **Google service account**, which lets n8n write to the sheet without logging in again:
   - Go to console.cloud.google.com, create a project, and enable the **Google Sheets API**.
   - Go to IAM & Admin, then Service accounts, then Create. Open it, go to Keys, then Add key, then JSON, and download the file.
   - Share your Google Sheet with the service account's email address as **Editor**.

## Part B. Start it (Claude can do this on your computer)

1. Put this folder on your computer. Copy `.env.example` to `.env` and fill it in.
2. Run `docker compose up -d`.
3. Run `docker compose exec n8n n8n import:workflow --input=/import/workflow.json`.
4. Open `https://<your ngrok domain>` and create your n8n owner account with a strong password.

## Part C. Connect the keys inside n8n (5 minutes)

Open the workflow **Website leads: proposal, intake and AI quote** and add a credential in each kind of node:

| Nodes | Credential | What to enter |
| --- | --- | --- |
| Groq AI (line), Groq AI (sizing) | Groq | Your API key |
| All email nodes | SMTP | Host `smtp.gmail.com`, port `465`, SSL on, user = your Gmail, password = the app password |
| Save lead to sheet | Google Service Account | Paste the email and private key from the JSON file |

Then turn the workflow **Active**.

## Part D. Netlify

1. Go to Project configuration, then Notifications, then Add notification, then **HTTP POST request**.
2. Choose **New form submission** and **Any form**, and use the URL `https://<your ngrok domain>/webhook/netlify-form`.
3. Go to Project configuration, then General, then Visitor access, and turn off the team login.

## Test

Request "API Test Suite" on your website using your own email. You should get the proposal. Fill in the intake form from it. You should then get the approval email, and a new row should appear in the sheet.
