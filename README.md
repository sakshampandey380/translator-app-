# LinguaFlow Translator

I built this project to practice a small but realistic frontend workflow: take user input, call a third-party API, handle bad states properly, and still keep the UI pleasant to use. A translator app is simple enough to finish in a short time, but it still exposes the kind of mistakes that show up in real projects, especially around API keys, loading states, and stale UI state.

## Features

- Translate text between multiple languages using the Google Translate 113 API on RapidAPI
- Searchable language pickers for both source and target language
- Swap button to reverse translation direction quickly
- Copy button for the source text and the translated result
- Recent translation history saved in `localStorage`
- One-click option to clear stored history
- Clear user-facing messages for missing API setup, empty input, network failures, and API response errors
- Character counter with a soft warning after 500 characters
- Reset button to clear the current session state
- Responsive layout that works across phone, tablet, and desktop widths

## Tech Stack

- React 19
- Vite
- Tailwind CSS 4
- JavaScript
- RapidAPI

## Folder Structure

```text
translator-app/
├── public/
│   ├── favicon.svg
│   └── icons.svg
├── src/
│   ├── components/
│   │   ├── LanguagePicker.jsx
│   │   ├── ResultBox.jsx
│   │   ├── SourceTextPanel.jsx
│   │   ├── TranslationHistory.jsx
│   │   └── TranslatorCard.jsx
│   ├── constants/
│   │   └── appConfig.js
│   ├── data/
│   │   └── languages.js
│   ├── services/
│   │   └── translateService.js
│   ├── utils/
│   │   └── translationHistory.js
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── .env.example
├── .gitignore
├── index.html
├── package.json
└── README.md
```

## Environment Setup

This app reads the RapidAPI values only from environment variables.

Required variables:

```env
VITE_RAPIDAPI_KEY=your_api_key_here
VITE_RAPIDAPI_HOST=google-translate113.p.rapidapi.com
```

## How to Create `.env` from `.env.example`

PowerShell:

```powershell
Copy-Item .env.example .env
```

macOS/Linux:

```bash
cp .env.example .env
```

After that, open `.env` and replace `your_api_key_here` with your own RapidAPI key.

## How to Run Locally

```bash
npm install
npm run dev
```

For a production build:

```bash
npm run build
```

## Screenshots

If you want to add screenshots before submission, these are good placeholders to use:

- `screenshots/home.png`
- `screenshots/history.png`
- `screenshots/mobile-view.png`

## What I Learned While Building It

- Small apps still benefit from separation of concerns. Moving the API logic, constants, and browser storage code out of the main component made the UI code much easier to reason about.
- UI feedback matters more than I expected. A plain loading spinner is not enough if the app does not also explain missing config, empty submissions, or bad API responses clearly.
- Environment hygiene is part of frontend work. Removing hardcoded secrets and documenting setup properly is not optional if the project is going to be reviewed by someone else.

## Problems I Faced and How I Solved Them

- The first version kept translation logic and UI state tightly coupled in one component. I split the app into smaller components and moved storage and API code into dedicated files.
- Native `<select>` controls were fine technically, but they became awkward with a long list of languages. I replaced them with searchable pickers to make language selection faster.
- The project originally had a real API key in `.env`, which is a submission risk. I removed that file from the final project, kept only `.env.example`, and made the app show a clear message when credentials are missing.

## Known Limitations

- Translation quality and response time still depend entirely on the external API.
- Translation history is stored only in the current browser, so it is not shared across devices.
- There is no automatic language detection yet, so users need to choose the source language themselves.

## Future Improvements

- Add source-language auto-detection
- Add a small debounce-based translation preview mode
- Let users pin favorite languages
- Add export for recent translation history
- Add lightweight automated tests for the service and key UI flows

## Author

Built by `Pande` as a React + Vite practice project focused on API integration, state handling, and frontend submission quality.
