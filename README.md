# SkillProof

Student portfolio and learning workspace.

## Run the full app on Windows

1. Install Node.js 22.13 or newer.
2. Download the repository ZIP and choose Extract All.
3. Open the extracted folder and double-click Start-SkillProof.bat.
4. Open http://localhost:3000 if the browser does not open automatically.
5. Create an account or sign in. Keep the startup window open.

The GitHub Pages website is a static showcase with sample data. The full app needs the local server or a properly configured hosting service. Localhost links work only on the computer running the app.

## Features

- Profiles, projects, certificates, attachments, GitHub and LinkedIn links.
- Private by default. Public portfolios appear in Explore. Messaging requires both profiles to opt in.
- Learning hub with suggested BTech topics for semesters 1–8 across several branches, school revision for classes 10–12, CBSE and selected state boards, and competitive exam resources including JEE, NEET, NDA and state exams.
- Other course and custom topic options let students enter their own syllabus. Progress is saved to their account.
- Internship searches open Unstop, Google Careers, Internshala and LinkedIn. Students can save listings and deadline reminders.
- News brief loads recent headlines from BBC, Indian Express, CNBC, Google News and Google News searches for 24 News, Reporter TV and Cricbuzz.
- Career guide uses preset suggestions unless an OpenAI API key is configured.

## Limits and sources

Study topics are illustrative. Exact subjects and semester order depend on the university, regulation, board and stream. Use the official links and add topics from your own syllabus. Internship searches open provider pages and do not automatically import listings. Reminders appear inside the app when visited. Phone push notifications are not included. News needs internet access and feeds may be unavailable. Headlines link to their sources.

Check publisher terms and obtain any required permissions before public or commercial news redistribution. Google News results for selected publishers link through Google News.

## Development

Run node server.mjs to start and node test.mjs to run isolated tests. No npm installation is needed. Account data is stored in data/skillproof.db. Keep it private and back it up. Never commit databases or API keys.

Optional OPENAI_API_KEY and OPENAI_MODEL enable the AI guide. Requests may incur charges and questions go to OpenAI when configured. HOST, PORT, SKILLPROOF_DATA_DIR and SECURE_COOKIE are also supported.

Public hosting requires HTTPS, secure cookies, persistent protected storage, backups, moderation and a security review. Email verification and password recovery are not included. Configure the reverse proxy to preserve the original Host header.