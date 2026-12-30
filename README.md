# SkillProof Studio

SkillProof is an English and Malayalam student portfolio and learning website. The full server and interface live in [website](website/). Features include private profiles, projects and certificates, Explore, opt-in messages, study groups, learning catalogs, news, calendars and Study Studio.

## Free hosting setup

The included Render Blueprint uses a Free web service and a separate Turso libSQL database. The database keeps accounts and study records when the web service restarts. Free plans have usage limits, and Render may take about a minute to wake after inactivity. No provider guarantees permanent availability.

1. Create a free database at [Turso](https://app.turso.tech/). Choose a libSQL database when offered. Copy its database URL and create a database access token with read and write access. Keep the token private.
2. Sign in to [Render](https://dashboard.render.com/), choose **New → Blueprint**, and select this GitHub repository and its `main` branch. Review the plan before creating anything. The included `render.yaml` selects Free compute and has no paid disk.
3. Enter the URL as `TURSO_DATABASE_URL` and the token as `TURSO_AUTH_TOKEN` in Render's private environment settings. Never put the token in GitHub, a chat or browser code. The server refuses to start in hosted mode without database settings.
4. Deploy. Open the HTTPS address Render displays and check sign-up, private profiles and a saved study item. Check again after a restart. Keep independent, private database backups and test restoration.
5. For the online AI assistant, optionally add `OPENAI_API_KEY` privately in Render's environment settings. API usage may cost money and requires the account owner's permission. Without a key the assistant offers resource links only.

Free limits and terms can change. See [Render Free](https://render.com/docs/free) and [Turso pricing](https://turso.tech/pricing). Do not enable paid upgrades without the account owner's approval.

## Local Windows setup

Install Node.js 22.13 or newer. In the `website` folder run `npm ci`, then double-click `Start-SkillProof.bat`. The local app uses SQLite. See [website setup](website/README.md) for details.

## Checks and limitations

GitHub Actions runs application checks and builds the Docker image. The hosted database adapter is checked against local libSQL in CI. A live Turso connection and AI require the owner's private credentials and must be verified after deployment.

Catalog and exam coverage is incomplete. Official notices can change. News feeds may be unavailable. Account recovery and email verification are not implemented. Group owners can moderate their groups, and reports need human review. Review privacy, security and moderation before inviting students to register.

## മലയാളം

Free hosting ഉപയോഗിക്കുമ്പോൾ അക്കൗണ്ട് വിവരങ്ങൾ Turso database-ൽ സൂക്ഷിക്കുന്നു. Render-ൽ database URL, token എന്നിവ സ്വകാര്യ environment settings-ൽ ചേർക്കണം. Token അല്ലെങ്കിൽ API key ചാറ്റിലോ GitHub-ലോ പങ്കിടരുത്. AI പ്രവർത്തിക്കാൻ പ്രത്യേക OpenAI API key ആവശ്യമാണ്. അതിന് ചെലവ് വരാം.
