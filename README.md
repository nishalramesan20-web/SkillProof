# SkillProof Studio

SkillProof is a student portfolio and learning website. The full application lives in [website](website/). It includes profiles, projects, certificates, Explore, messages, news, syllabuses, a calendar, an online AI assistant and Study Studio.

Study Studio includes revision cards, practice exams, progress, a focus timer, resume builder, study groups, an opportunity tracker, a doubt notebook and a study planner. The interface supports English and Malayalam. Practice questions and explanations are available in both languages. Student writing, publisher headlines and official syllabus documents keep their original language.

## Website hosting

The root `index.html` is the earlier GitHub Pages showcase. GitHub Pages cannot run the Node server or store student accounts. The full website runs from `website/` on a server.

This repository includes a Render Blueprint in `render.yaml`. To publish:

1. Sign in to Render and connect the SkillProof GitHub repository.
2. Choose **New Blueprint** and select this repository.
3. Review the paid web service and persistent disk charges before creating them. The disk keeps student accounts across restarts.
4. Enter `OPENAI_API_KEY` as a private environment variable in Render. Create a key at https://platform.openai.com/api-keys if you have API access. API use may cost money.
5. Deploy the Blueprint. Render supplies the public HTTPS address. Open that address to use the website.

Keep the key in the hosting dashboard. Never commit keys or student databases to GitHub. The AI assistant uses the OpenAI API. A ChatGPT subscription alone does not configure the website's API access.

The Blueprint is a deployment configuration. It creates no paid resources until an authorized account deploys it. Hosting and API usage may incur charges. Review privacy, moderation and security before inviting the public to register.

## GitHub workflow

- Open an issue for a bug or improvement using the website issue template.
- Make changes on a branch and open a pull request. Link the issue in the description.
- The **Website container** Actions workflow builds the website image on pull requests and changes to `main`.
- After a Render Blueprint is connected, Render can deploy changes from the default branch. Review the deployment in Render's dashboard.

## Run locally

Open `website/README.md` for Windows setup and local AI configuration. Local accounts and the hosted database are separate.

## സ്വകാര്യതയും മലയാളവും

സൈറ്റ് ഇംഗ്ലീഷിലും മലയാളത്തിലും ഉപയോഗിക്കാം. പ്രൊഫൈലുകൾ ആദ്യം സ്വകാര്യമാണ്. ഹോസ്റ്റിംഗ് സജ്ജമാക്കിയ ശേഷം ലഭിക്കുന്ന HTTPS ലിങ്ക് പങ്കിടാം. AI പ്രവർത്തിക്കാൻ ഹോസ്റ്റിംഗ് ഡാഷ്ബോർഡിൽ സ്വകാര്യമായി OpenAI API key ചേർക്കണം.
