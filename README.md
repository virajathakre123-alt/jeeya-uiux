# Jeeya Shrivastava Portfolio

The portfolio's contact form posts JSON to `POST /api/contact`. The Vercel serverless function sends messages through Gmail SMTP using Nodemailer.

## Deployment

The workflow in `github/workflow/static.yml` publishes the repository to GitHub Pages. GitHub Pages serves static files and cannot run `/api/contact`, so the form only delivers messages when the site and API are deployed together on Vercel (or another Node serverless host). Configure that host as the public site origin.

Set these server-side environment variables in the hosting project and redeploy:

- `GMAIL_USER` — the Gmail account used for SMTP.
- `GMAIL_APP_PASSWORD` — its Google app password. Keep this secret and out of frontend code.
- `CONTACT_EMAIL` — the inbox that receives submissions.

For local development, copy `.env.example` to `.env.local` and fill in the values. Environment files are ignored by Git.

The API validates submissions, rejects the honeypot field, applies a best-effort per-instance rate limit, and returns an error status if the SMTP credentials are missing or delivery fails.
