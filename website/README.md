# SkillProof Online AI

## Install SkillProof on a phone

This version includes an installable progressive web app (PWA), app icons, an Install app button and a mobile menu. It is not an APK or an App Store submission.

1. Run locally on Windows using Start-SkillProof.bat for development.
2. To let phones and other students use it, deploy the Node server and public folder together to a host with HTTPS and persistent storage for the data folder. A phone cannot open the laptop's localhost address.
3. Set OPENAI_API_KEY as a private server environment variable on the host. Set SECURE_COOKIE=1 behind HTTPS. Keep the key out of GitHub and browser code.
4. Open the hosted HTTPS address on Android in Chrome. Tap Install app or use the browser menu and choose Install app / Add to Home screen. On iPhone, open the address in Safari, tap Share, then Add to Home Screen.

The included Dockerfile runs the server for a hosting platform. Mount persistent storage at /app/data and configure HTTPS at the host. Review security, moderation, privacy and billing before opening registration to the public. The service worker caches only the public interface. Accounts, AI and current information still need internet access.

For a Play Store listing, a hosted PWA can be packaged using a Trusted Web Activity and submitted through Google Play Console. Store review and signing are separate steps. An iOS App Store release requires an appropriate native package and Apple review.

Run `node tests/pwa.mjs` to check the manifest, icons and service worker routes.

This version uses the OpenAI API for AI answers and flashcards. It contains no offline model or AI runtime.

## Start on Windows

1. Extract the entire ZIP into a folder you can edit.
2. Install Node.js 22.13 or newer if needed.
3. Double-click Start-SkillProof.bat.
4. Enter your OpenAI API key when the black window asks. The key is hidden as you type and the launcher does not save it. Keep the window open.
5. Open the browser window that appears. Sign in or create an account.

The API key is used on the server only. Never paste it into the website, source files, GitHub or a chat. API usage requires internet access and may cost money. ChatGPT subscriptions and API billing are separate. If you do not manage billing yourself, ask a parent or account owner before enabling paid usage.

Press Enter with no key to run the other features without AI. Restart to enter a key. An OPENAI_API_KEY environment variable is also supported.

## Features

The portfolio, certificates, projects, messaging, news, learning hub, calendar and Study studio are included. Study studio has flashcards, practice tests, analytics, focus timer, Malayalam interface mode, resume builder, moderated groups, opportunity tracker, doubt notebook and study planner.

AI requests send the question or study notes to OpenAI. Web search may be used for current information. AI can make mistakes. Check important dates against official sources. Avoid entering private information. Some news and exam feeds require internet access.

## Configuration

The default model is gpt-5.4-mini. Set OPENAI_MODEL in the server environment to use another compatible Responses API model. The API key is never sent to the browser.

AI calls are limited in memory to 10 per user per minute and 100 per server per UTC day by default. SKILLPROOF_AI_DAILY_LIMIT can change the daily request limit. Limits reset when the server restarts and do not guarantee a spending cap. Configure project billing controls separately.

The server runs on localhost. A public deployment needs HTTPS, secure cookies, protected secrets and storage, durable rate limits, moderation and a security review. This ZIP does not publish the site.

## Data and tests

The app creates a data folder for this copy. The ZIP contains no account database. To move an existing database, stop both apps and privately back up and copy the entire data folder into this folder before starting it.

Run node tests/smoke.mjs and node tests/studio.mjs for isolated checks. Run node tests/cloud-ai.mjs for a mocked API test. These tests do not need a real key.
