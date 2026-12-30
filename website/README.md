# SkillProof Studio website

## Windows setup

Install Node.js 22.13 or newer. Open PowerShell in this folder and run `npm ci`. Then double-click `Start-SkillProof.bat`. Keep the window open while using the site. The local version stores data in `data/` and uses SQLite. Do not share this folder publicly.

The launcher can accept an OpenAI API key for the current session. Press Enter without a key to use the other features. API use may cost money. Keep keys private and obtain the account owner's permission before enabling billing.

## Free online hosting

See the [project guide](../README.md) for Render and Turso setup. Hosted mode requires `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN` in private environment settings. Set `SKILLPROOF_REMOTE_REQUIRED=1` to prevent falling back to local storage. The included Docker image sets secure cookies for HTTPS. Add `OPENAI_API_KEY` privately only if you want online AI and have permission to use the API.

Render Free can sleep when idle and has usage limits. Turso Free has storage and query limits. Keep private backups and test restoration. The hosted service has no account recovery or email verification. Human review of reports and a security review are needed before opening registration widely.

## Features and limits

Portfolio profiles, projects, certificates, opt-in messages, blocking, reports, study groups, learning catalogs, news, calendars and Study Studio are included. The English and Malayalam interface covers the main features. Catalogs and official exam dates have gaps. News feeds may be unavailable. AI needs internet and a configured API key. Without it, the assistant provides resource links.

The installable web app works on supported mobile browsers over HTTPS. The public interface can be cached. Accounts, current feeds and AI require a network connection. On Android use Install app or Add to Home screen. On iPhone use Safari Share → Add to Home Screen.

## Tests

Run `npm run check` for local SQLite checks. On macOS or Linux run `NODE_ENV=test SKILLPROOF_TEST_LIBSQL=1 npm run check` for the local libSQL adapter. In PowerShell set those two environment variables before running the same command and remove them afterward. The tests use isolated temporary databases and mock the AI API. A real Turso connection and live AI must be checked after hosting is configured.
