# SkillProof

SkillProof is a student portfolio and learning workspace with a calendar and optional GPT assistant.

## Open on Windows

1. Install Node.js 22.13 or newer if it is not already installed.
2. Extract the entire ZIP using **Extract All**.
3. Open the extracted folder and double-click **Start-SkillProof.bat**.
4. Keep the command window open. SkillProof opens in your browser. If it does not, open the localhost address printed in the window.
5. Sign in or create an account. Select **AI assistant** or **Calendar** in the menu.

Your existing account and events are stored in the `data` folder beside the app. To update an existing copy, stop SkillProof, back up that folder, and copy the new app files into the existing app folder while keeping `data`. A separate extracted copy has a separate database.

## Connect GPT

The assistant can answer general questions when an OpenAI API key is configured. Without a key it provides limited local exam help and official resource links. It cannot generate general GPT answers offline.

1. Visit https://platform.openai.com/api-keys to obtain your own API key if you have access.
2. Start SkillProof with **Start-SkillProof.bat**. At **Connect GPT for this session?**, type `y` and press Enter.
3. Paste the key into that command window and press Enter. It is hidden while you type. Keep the key private.
4. Ask a question in **AI assistant**. The key is held for this running session only.

API usage can cost money and is billed separately from ChatGPT subscriptions. Ask a trusted adult before setting up paid API access if needed. Never put a key in a chat, GitHub, a browser page, or a shared file. Questions and conversation context are sent to OpenAI when GPT is connected. GPT can make mistakes, including on exam dates. Check official notices.

An existing `OPENAI_API_KEY` environment variable also works. `OPENAI_MODEL` can override the default model, `gpt-5.4`. API access depends on the account and model availability.

## Calendar

- Switch between Month, Week, Day and Agenda.
- Create, edit and delete personal, study, leave and celebration events. Choose all-day or timed events, notes and yearly repetition.
- Show or hide personal events, holidays, special days and exam dates.
- Kerala holiday dates for 2026 and 2027 come from published government holiday lists. Other years include fixed Indian national holidays and available observances. School and college leave may differ, so add your own dates.
- UN observances refresh from the UN list when internet access is available. A smaller fixed list is used if the feed is unavailable. The list cannot cover every local celebration.
- Exam dates come from the available official feeds and notices. Check the linked organizer before making plans. Not every exam publishes dates in a feed.
- **Export my events to Google Calendar** downloads an .ics file. Import it in Google Calendar settings. This is a one-time import, so later changes do not sync automatically.
- Events and reminders are visible in the app. Phone and background push notifications are not included.

## Other features

Profiles, projects, certificates, GitHub and LinkedIn links, public portfolio discovery, opt-in messaging, learning syllabuses, NPTEL search and news feeds are included. Online feeds require internet access.

## Development and hosting

Run `node server.mjs` to start directly and `node test.mjs` for isolated checks. Account data is stored in `data/skillproof.db`. Keep it private and back it up. Never publish databases or keys.

This is a local development app. Public deployment needs HTTPS, secure cookies, persistent protected storage, backups, moderation and a security review. Email verification and password recovery are not included. Review publisher terms before redistributing news.
