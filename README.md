# NextStep

A free planner for people moving to a new city in India. No sign-up. In English, Hindi, Bengali, Marathi, Gujarati, Tamil and Telugu.

**[Open NextStep](https://next-step-theta.vercel.app)**

![NextStep home page](docs/home.png)

## What it does

- **Moving checklist.** Enter the city, the date and why you are moving. You get a dated list of what to do before you leave, in the first week, in the first month and after. Tick tasks, add your own, print the list or add it to a calendar.
- **Government scheme checker.** Answer up to 12 questions about age, work and family. It sorts 18 central government schemes into "may fit", "need one more check" and "do not fit", and shows the reason for each. Every scheme has an official link and the date its rules were last checked.

Answers are saved only in the visitor's browser. The site has no server, database or tracking.

## Run it

```bash
cd nextstep
npm install
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm test` | Tests the scheme rules, dates and checklist |
| `npm run lint` | Checks the code style |
| `npm run build` | Builds the site into `nextstep/dist` |

To deploy on Vercel, set the root directory to `nextstep`. No environment variables are needed.

## Keep the schemes up to date

Scheme rules change. They are all in [`nextstep/src/data/schemes.js`](nextstep/src/data/schemes.js).

1. Open the scheme's official source, linked in the same file.
2. Correct the rule or the text.
3. Change the `checked` date and run `npm test`.

After 180 days without a check, the site warns visitors that the rules may have changed.

Other data files: `tasks.js` (checklist), `questions.js` (questions) and `cities.js` (city suggestions).

## Languages

Pick a language from the menu in the header, or link straight to one with `?lang=hi` (`bn`, `mr`, `gu`, `ta`, `te`). A language and its fonts download only when chosen.

The English text is the key, and each file in [`nextstep/src/i18n`](nextstep/src/i18n) holds one translation. `npm test` fails if a text is missing in any language, or if a number or a blank like `{city}` does not match.

Corrections from native speakers are welcome. Edit the text on the right-hand side in the language's file.

To add a language, copy `hi.js`, add its fonts in `i18n/fonts`, and list it in `i18n/language.js`.

## The first version

The first version had accounts, job listings and hospital search, using the Express and MongoDB API in [`backend/`](backend). The current site does not use it. Its code and the browser tests in [`tests/`](tests) are kept for reference. To run the API, copy `backend/.env.example` to `backend/.env` and fill in your own values.

## Team

Built by [Aarushi Goel](https://github.com/AAruhsi), [Annirudh Pratap](https://github.com/Annixpratap) and Mohsin Pathan.

NextStep is a student project, not a government website. Always confirm the rules on the official page before you apply.
