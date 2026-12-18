# SkillProof

A student portfolio workspace for showcasing projects, skills and certificates, discovering public portfolios and connecting with other students.

## Features

- Local account creation and sign-in
- Profiles with GitHub and LinkedIn links
- Public/private profiles and item visibility
- Project and certificate attachments
- Explore, messaging, blocking and reporting
- Career guidance, course reminders and news headlines
- Optional OpenAI-powered guidance with a server-side API key

## Interactive showcase

The root index.html contains a static, fictional-data showcase. It can be published with GitHub Pages. It demonstrates the interface without creating accounts or storing personal information.

After uploading this repository, open Settings → Pages. Under Build and deployment, select Deploy from a branch, choose main and / (root), then Save. GitHub will display the published URL when deployment finishes. The URL is usually https://USERNAME.github.io/SkillProof/ if the repository is named SkillProof.

GitHub Pages hosts only the showcase. The complete application requires a Node.js server and persistent database storage on a hosting service.

## Run the full application

Install Node.js 22.13 or newer. On Windows, double-click Start-SkillProof.bat and keep the window open. Open http://localhost:3000.

For configuration, privacy limitations and tests, see the local setup section below.

---

# SkillProof

Student portfolio and learning workspace.

## Windows-ൽ തുറക്കാൻ

1. Node.js 22.13 അല്ലെങ്കിൽ അതിനുശേഷമുള്ള പതിപ്പ് ഇൻസ്റ്റാൾ ചെയ്തിരിക്കണം.
2. ZIP ഫയൽ Extract All ചെയ്യുക.
3. തുറന്ന ഫോൾഡറിൽ Start-SkillProof.bat ഡബിൾ ക്ലിക്ക് ചെയ്യുക.
4. ബ്രൗസറിൽ SkillProof തുറക്കും. തുറന്നില്ലെങ്കിൽ http://localhost:3000 സന്ദർശിക്കുക.
5. Create account അമർത്തി നിങ്ങളുടെ അക്കൗണ്ട് ഉണ്ടാക്കുക.

കറുത്ത വിൻഡോ തുറന്നുവെക്കുക. അത് അടച്ചാൽ SkillProof നിർത്തും. വീണ്ടും തുറക്കാൻ Start-SkillProof.bat ഉപയോഗിക്കുക. Notepad ആവശ്യമില്ല.

## ഉപയോഗം

- My profile-ൽ പേര്, skills, GitHub, LinkedIn, ചിത്രം എന്നിവ ചേർക്കാം.
- Public തിരഞ്ഞെടുക്കുന്നതുവരെ പ്രൊഫൈൽ സ്വകാര്യമാണ്. ഓരോ project/certificate-നും പ്രത്യേകം public തിരഞ്ഞെടുക്കാം.
- Projects, Certificates എന്നിവയിൽ ചേർക്കാനും തിരുത്താനും നീക്കം ചെയ്യാനും കഴിയും. ഫയൽ പരിധി 5 MB ആണ്.
- Explore പൊതുവായ പ്രൊഫൈലുകൾ കാണിക്കും. Messages ഉപയോഗിക്കാൻ രണ്ടു പേരും public ആക്കി chat അനുവദിക്കണം.
- Career guide കോഴ്സ് ലിങ്കുകളും ഓർമ്മപ്പെടുത്തലുകളും നൽകുന്നു. Overview-ൽ തിരഞ്ഞെടുത്ത NPTEL അവസരം കാണാം. കോഴ്സ് തീയതി ഔദ്യോഗിക പേജിൽ പരിശോധിക്കുക.
- News brief ഇന്റർനെറ്റ് ഉപയോഗിച്ച് BBC വാർത്താ തലക്കെട്ടുകൾ കൊണ്ടുവരുന്നു.

## പ്രധാന പരിധികൾ

ഇത് ലോക്കൽ സെർവറിൽ പ്രവർത്തിക്കുന്ന വെബ് ആപ്പാണ്. localhost ലിങ്ക് മറ്റൊരാളുടെ കമ്പ്യൂട്ടറിൽ തുറക്കാൻ കഴിയില്ല. മറ്റുള്ളവർക്ക് ഉപയോഗിക്കാൻ സുരക്ഷിതമായ ഹോസ്റ്റിംഗ് വേണം. ഒരേ സെർവറിൽ ഉണ്ടാക്കിയ അക്കൗണ്ടുകൾക്കിടയിലാണ് Explore, chat പ്രവർത്തിക്കുന്നത്. ഡാറ്റ data/skillproof.db-ൽ സൂക്ഷിക്കുന്നു. അത് സുരക്ഷിതമായി ബാക്കപ്പ് ചെയ്യുക. പഴയ index.html-ലെ വിവരങ്ങൾ സ്വയം മാറിവരില്ല.

AI key നൽകിയിട്ടില്ലെങ്കിൽ Career guide മുൻകൂട്ടി തയ്യാറാക്കിയ നിർദേശങ്ങൾ ഉപയോഗിക്കും. പുതിയ കോഴ്സുകൾ സ്വയം തിരയുന്ന സേവനവും ഫോണിലേക്ക് push notification-ഉം ഉൾപ്പെടുത്തിയിട്ടില്ല. തിരഞ്ഞെടുത്ത അറിയിപ്പുകളും തീയതി ഓർമ്മപ്പെടുത്തലുകളും ആപ്പിൽ കാണിക്കും.

## Optional AI configuration

Set OPENAI_API_KEY in the server environment before starting. The key is never sent to the browser. API usage may incur charges. Set OPENAI_MODEL to override the default gpt-4o-mini. Questions are sent to OpenAI only when the key is configured. Do not include sensitive personal information.

## Development and deployment

Run node server.mjs to start. No npm packages are required. Node 22.13+ with built-in SQLite is required. Run node tests/smoke.mjs for isolated API tests.

Environment variables include PORT, HOST, SKILLPROOF_DATA_DIR, OPENAI_API_KEY, OPENAI_MODEL and SECURE_COOKIE. The default host is 127.0.0.1 and port is 3000. A public deployment needs HTTPS, SECURE_COOKIE=1, a persistent protected database volume, backups, and a security review. Configure the reverse proxy to preserve the original Host header. Do not expose the development server directly to the internet. Email verification, password recovery, moderation dashboard and production-grade abuse controls are not included.

## Sources

NPTEL course snapshot checked 18 December 2026:
https://www.nptel.ac.in/courses/106106145?semester=jan2027
https://www.nptel.ac.in/faq
BBC feeds: https://support.bbc.co.uk/platform/feeds/SportFeeds.htm



