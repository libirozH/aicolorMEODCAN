# CLAUDE.md: Symbolic Color Palette Tool

## The project
This is a free website that helps artists and filmmakers pick a scene's color palette by symbolic meaning while avoiding obvious clichés. The user describes a scene, and the site shows up to 3 palettes on a line drawing, with each color's hex code, meaning and reference.

The full plan is in `specs.md`. Read it before starting work.

## Format
- A static web page, in its own `palette-tool` folder. Never change the portfolio site.
- English interface only. Scene input can be in Hebrew or English.
- No AI, no paid services, no accounts and no server. Palettes come from keyword matching against the database (CSV files).
- Hosted for free on GitHub Pages.

## Working with me
- I don't write code. Explain everything in plain language and avoid jargon. If you must use a technical term, explain it in one sentence.
- Ask me before any big change: a new file structure, a new tool or library, or anything not in `specs.md`.
- Don't add features I didn't ask for. Put ideas in the Suggestions list in `specs.md`.
- The database content is mine. Draft it, but never change meanings I've approved without asking.

## How we build
1. Follow the **Build order** in `specs.md`, one step at a time. Don't start the next step until the current one works.
2. Step 1 (the database) needs my approval before anything else is built.
3. After each step, check it against that step's **Tests** in `specs.md`. Tell me which passed and which failed, in plain words.
4. When a step works, remind me to commit, and suggest a one-line commit message.
5. Then name the next step and wait for my go-ahead.
