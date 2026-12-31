# Y-clusive Admin Workspace

A standalone, browser-local administration demonstration for the supplied Y-clusive project.

## Run on Windows

1. Extract the ZIP.
2. Open the extracted `yclusive-admin` folder in VS Code.
3. Open the VS Code terminal in that folder.
4. Run `python -m http.server 8000 --bind 127.0.0.1`.
5. Open http://127.0.0.1:8000 in your browser.

If Windows uses the Python launcher, use `py -m http.server 8000 --bind 127.0.0.1`.
Press Ctrl+C in the terminal to stop the server. Opening index.html directly will prevent the browser from loading the JSON files.

## What is included

- Dashboard with counts derived from the supplied question bank and local activity.
- Searchable, paginated question bank with age, category, difficulty and status filters.
- Local MCQ creation and editing, including duplicate ID checks and answer selection.
- Quiz preview with 12 original illustrated backgrounds. Enter a question ID or open a question from the bank.
- Sample student results and illustrative category scores.
- Editable sample toy categories and learning descriptions.
- Local media inventory with image and audio previews where available.
- Supabase reporting overview with unavailable values and optional manually imported summaries.
- JSON import review, duplicate detection and scoped JSON export.
- Local activity history, workspace export and confirmed demo reset.
- Branded demonstration entry screen, available from the avatar or Settings.

## Existing project findings

The source archive contains HTML, CSS and JavaScript interfaces and a Node.js/Express backend. Its database code references Supabase/PostgreSQL tables `quiz.questions`, `quiz.assets` and `quiz.subcategories`. The backend uses database records and media metadata for assessments. The student flow selects five questions from each of five categories, giving 25 questions per assessment.

The extracted question files contain 20,500 distinct question IDs. Ages 3–9 have 2,500 records each and ages 10–15 have 500 each. The five categories are logical reasoning, mathematical numerical, spatial creative, language communication, and memory attention strategy.

The younger records use fields such as `age_group`, `domain`, `subskill`, `options` and `correct_answer`. Senior records use fields such as `age`, `category`, `sub_category`, `content` and `answer`. Both shapes are retained in the included JSON. Existing IDs are preserved.

New questions use the senior text MCQ schema. Supported single-choice questions can be edited locally. Other interaction formats remain available as read-only records with their original content. The preview is a simplified admin demonstration and does not reproduce every student interaction.

The archive did not establish a definitive toy catalogue or live usage totals. Toy descriptions and student results are fictional examples. Database size, remote storage, transfer, requests and other reporting metrics remain unavailable unless a reporting summary is manually supplied. The included media size represents local archive files.

## Local data

The panel reads the included JSON and media files. Edits, imports, toy changes and activity are stored in this browser using IndexedDB. They never write back to the included JSON. Use Import and Export to download question data or Settings to download workspace changes. Reset clears only the panel’s browser-local demo data after confirmation.

No live Supabase connection is made. Production administrator access, live reporting and database integration require a separate implementation and approval. The demonstration entry screen does not provide production access control.

## Reporting summary

The Supabase Usage page accepts a local JSON file with a `period` string and a `metrics` object. See `data/usage.json` for the example structure. Values are displayed as supplied and do not establish billing totals.

## Verification

See `TEST-RESULTS.md` for browser checks and data verification. Run `node tests/check-data.cjs` from this folder to verify the included question data and media files.

## Formal edition

The workspace uses a dark teal sidebar, muted category colours, gold accents and warm white surfaces. Draft status remains available.

The dashboard starts from the included archive summary. Question records load on demand when opening a page that needs them. Search results and dashboard counts are cached until local data changes. Saved edits are included in the dashboard counts.
