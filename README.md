# SkillProof

A student portfolio and learning workspace.

## Open the full app on Windows

1. Install Node.js 22.13 or newer.
2. Extract the entire ZIP to a folder such as Documents.
3. Double-click Start-SkillProof.bat and keep its window open.
4. Open http://localhost:3000 if the browser does not open automatically.
5. Create an account or sign in.

The full app runs on the computer hosting it. A GitHub Pages showcase is a separate static demo. Sharing the localhost address will not give other people access.

## Learning and exams

- Learning hub shows published KTU 2024 subject lists for CSE, ECE, EEE, Mechanical and Civil, with semester selection and links to syllabus PDFs. Some first-year slots vary by college. Electives are marked.
- School mode includes selected CBSE subject units for classes 10–12 and Kerala class 10 part-two chapters. Other boards and classes link to their published resources where chapter lists are unavailable.
- Competitive exams show study areas and official links. NPTEL search reads the available online catalog. Internship searches open provider websites.
- Exam calendar checks UPSC notifications and the NTA calendar notice when online. NTA dates shown are proposed dates from the linked 26 October 2026 notice. If a newer notice is found, those older dates are hidden. Other exam portals are linked for checking notices. Some dates are unavailable until the organizers publish them.
- Personal reminders and study progress are saved to the signed-in account. Reminders appear when you visit. Background or phone notifications are not included.

## AI assistant

The assistant needs an OpenAI API key on the server to generate answers. Without one, it searches official resources for supported topics. It cannot answer arbitrary questions in that mode.

Set OPENAI_API_KEY in the environment before starting the server. Keep the key private and never add it to GitHub or browser code. OPENAI_MODEL can override the default model. API requests can incur charges. Questions are sent to OpenAI when AI is enabled. Answers can be mistaken, so check important dates against official notices.

## Other features

Profiles, projects, certificates, GitHub and LinkedIn links, public portfolio discovery, messaging with opt-in privacy controls, and news feeds. News and live resource searches need internet access.

## Development and hosting

Run node server.mjs to start and node test.mjs to run isolated tests. Account data is stored in data/skillproof.db. Keep it private and back it up. Never commit databases or API keys.

Public hosting needs HTTPS, secure cookies, persistent protected storage, backups, moderation and a security review. Email verification and password recovery are not included. Review publisher terms before redistributing news.
