# Specs: Symbolic Color Palette Tool

*Working name. Based on the problem breakdown "מסמך בעיה ראשוני" and the interview answers.*

---

## Format

**A web page** that opens in any browser (computer, tablet or phone). There is nothing to install and no login. You share it with a link.

- **Languages:** users can type the scene in Hebrew or English. The whole site (buttons, menus and results) is in **English only**. There is no language switch.
- **Its own site:** a separate website in its own folder (`palette-tool`, inside the `פרוייקט מאגר צבעים` folder). The portfolio is not changed.
- **Look:** a new design in the same spirit as the portfolio, not a copy of it.
- **One-page flow:** describe the scene → see up to 3 colored versions → give feedback → refine.
- **No accounts and no server-side storage.** Everything the user does is forgotten when the page is closed.
- **Completely free, for users and for you.** No AI and no paid services. Palettes come from your database using rules (see "How the palette is chosen" under Systems).
- **Free hosting:** GitHub Pages serves the site at no cost.

---

## 1. Goal

Help artists and filmmakers pick a color palette for a scene that:

1. fits the background and the characters,
2. carries symbolic meaning that matches the emotional spirit of the scene, and
3. avoids obvious, clichéd color choices.

The tool does this at the start of production, when choosing a palette is hardest. It shows the result on an illustration so the user can see it, not just read hex codes.

**Why existing tools fall short (from the breakdown):**
- **Pinterest** shows finished artworks instead of palettes, and makes it hard to credit the source.
- **Coolors** picks colors by personal taste only, ignores symbolism and setting, and charges for its AI.

---

## 2. Users

Artists and media creators (film, animation, illustration, graphic art) who want to be precise about their palette and about what its colors symbolize.

- They know art, but are not necessarily experts in color theory or symbolism.
- They write in Hebrew or English.
- They come with a scene in mind and want a starting point that has emotional depth.

---

## 3. Systems

The tool has four parts. **The database is the most important.**

### 3.1 Database
It stores two collections:

1. **Color meanings.** For each color (a named shade, not only "red"): one exact hex code and its symbolic meanings, using **Western culture only**. The meanings are based on Patti Bellantoni, *If It's Purple, Someone's Gonna Die*, and Kassia St Clair, *The Secret Lives of Colour*. Each color is also marked as **common or rare**. "Deeper symbolism" uses the rare ones.
2. **Color use in media.** How a color or palette was used in **live-action film, animation and painting / art history**: the work's name, the creator, the year, the color(s), and what they expressed.

It also includes:

3. **An obvious-colors list.** Moods paired with a **whole color family** that is too obvious for them (e.g. any red for love, any blue for sadness, any black for death). Every shade in that family is removed for that mood.
4. **Famous works are allowed as references.** Popular movies, animation and art can be shown as examples, because they used color in a unique way. They are inspiration only: the palette is never copied from one work.

**Who writes it:** Claude Code drafts a starting version, then **you review and edit it**. You control the content. Claude Code picks the exact hex for each shade, and you can change any of them. Claude Code can't open the two books, so you check the meanings against your copies. The database is kept as **spreadsheet files (CSV)** you can open in Excel or Google Sheets, so you can update it without code.

**Copyright rule:** the database stores *facts in words*: a work's title, creator, year and a short description of how it uses color, written in our own words. It never stores or shows stills, frames or images from films or artworks. Naming a work and describing its color use is fine. Copying images is not.

### 3.2 Colors (the engine)
This takes the scene description and:
1. Translates the scene into candidate colors.
2. Removes obvious colors (using the obvious-colors list).
3. Checks the symbolic meaning of each remaining color against the database.
4. Compares those meanings with the spirit of the scene the user described.
5. Fixes or refines colors that don't fit, swapping or adjusting them.
6. Makes sure the palette works for both the background and the characters.

### 3.3 Feedback (critique)
- It saves the user's comments **for this session only**.
- It removes specific colors when the user asks.
- When asked for **deeper symbolism**, it picks rarer, more unusual shades with richer symbolic stories.
- A removed color is removed from **all versions** for the rest of the session.
- Free comments are understood through a **feedback word list** (e.g. warmer, cooler, darker, brighter, softer, more hopeful). If a comment has no known words, the tool says it didn't understand it.
- Each new round takes all of the session's earlier comments into account.

### 3.4 Filter
- It removes obvious colors.
- It removes references that are too well known.

### How the palette is chosen: rules, no AI (free)
Step 3.2.1 ("translate the scene into colors") works by **keyword matching**:

1. The tool looks for known words in the description, such as "rain", "grief", "dawn", "kitchen" or "old". These words can be in Hebrew or in English.
2. Each word points to moods, places and times of day in the database.
3. Those point to colors whose meanings fit, minus the obvious ones.

This needs one more part in the database:

5. **A keyword list.** Words in Hebrew and English, each linked to a mood, place or time of day (e.g. "גשם" / "rain" → melancholy, cleansing, grey-blue light). Claude Code drafts it and you edit it, just like the rest.

**The trade-off:** the tool only understands words that are in the keyword list. The more words you add, the smarter it gets. That costs nothing, and you can keep adding words over time.

---

## 4. Interactions

### Main flow
1. **Describe the scene** in free text, in Hebrew or English. Example: *"An old man alone in his kitchen at dawn, the day after his wife's funeral."* The results are always in English.
2. **Choose the base illustration:**
   - pick one from the built-in line drawings (each split into areas: background, character(s), details), **or**
   - upload your own sketch or image.

   The built-in drawings are **your own flat line drawings** (closed black lines on white, large PNG). It starts with one, and more are added later. Claude Code marks each drawing's areas, and you confirm them.
3. **Generate.** The tool shows **up to 3 versions**. Each palette has **5 colors** (2 background, 2 character, 1 detail). Each version follows a **different mood** found in the scene, and the last one mixes them. Clicking Generate again gives fresh palettes.
4. **The result for each version** shows:
   - the illustration colored with that palette,
   - next to it, every color in the palette, with:
     - a color swatch,
     - its **hex code** (e.g. `#3A2F5B`) and a **copy button**,
     - its **symbolic meaning**,
     - **why it fits this scene**,
     - where it was relevant, a **reference** (a work's name, creator and year, plus a description of the color use in words).
5. **Feedback.** The user can:
   - remove a color ("remove this one"),
   - ask for deeper symbolism,
   - write a free comment.
   The tool regenerates, keeping all earlier comments from this session in mind.
6. **Finish.** The user copies the hex codes they want. Closing the page clears everything.

### Uploaded images
- Built-in drawings have their areas defined in advance, so each palette color goes to a known area.
- Uploaded images are recolored by mapping the image's existing main tones onto the palette, from dark to light.

### Limits (from the breakdown)
- **No more than 3 versions** per generation.
- **No endless removing:** the user can't keep removing colors and be overly picky. The palette never drops below **3 colors**. Below that, a removed color gets **replaced** instead of deleted. One session allows **5 removals**. After that, the tool asks the user to start a new description instead.

---

## 5. Data

| What | Where it lives | How long |
|---|---|---|
| Color meanings (Western) | Database file, edited by you | Permanent |
| Color use in media (references) | Database file, edited by you | Permanent |
| Obvious-colors list | Database file, edited by you | Permanent |
| Built-in base illustrations | Files that ship with the tool | Permanent |
| Scene description | The user's browser | Until the page closes |
| Keyword list (Hebrew + English) | Database file, edited by you | Permanent |
| Uploaded image | The user's browser (never sent anywhere) | Until the page closes |
| Feedback comments | The user's browser | Until the page closes |
| Generated palettes | The user's browser | Until the page closes |

**What one palette color holds:** a color name (in English), a hex code, its symbolic meaning, why it fits the scene, an optional reference, and its role (background / character / detail).

**What one reference holds:** the work's title, its creator, its year, its medium (film / painting / graphic art), the colors involved, and a description of the color use in our own words.

---

## 6. Out of scope

These are deliberately **not** part of this tool:

- User accounts, logins, or saving work between visits
- More than 3 versions per generation
- Cultural contexts other than Western
- Showing images, stills or frames from films or artworks
- A Pinterest-style gallery of existing artworks
- Downloading files (the result is shown on screen and codes are copied)
- A plugin for Photoshop, Procreate, Figma, etc.
- Paid plans or charging users
- AI or any other paid service
- Languages other than Hebrew and English for input
- A Hebrew interface, Hebrew results, or right-to-left layout (the site is English only)

---

## 7. Tests

### 7.1 Known answers
Each test passes if the result matches the expectation.

| # | Input | Expected |
|---|---|---|
| K1 | "A couple falling in love on a summer evening" | No red of any shade appears for the love mood (the whole red family is on the obvious list) |
| K2 | "A funeral in winter" | Pure black does not appear. Each color has a meaning that ties to grief, memory or cold |
| K3 | Any valid scene | At most 3 versions. Each palette has a hex code, a meaning and a "why it fits" for every color |
| K4 | Any valid scene | The palette is never an exact copy of a reference's colors |
| K5 | Any valid scene | No images of real films or artworks appear anywhere |
| K6 | Same scene in Hebrew and in English | Both give meaningful palettes, and all explanations are in English |
| K7 | Click a copy button next to `#3A2F5B` | Pasting elsewhere gives exactly `#3A2F5B` |
| K8 | Remove a color, then regenerate | That color doesn't come back in this session |
| K9 | Ask for "deeper symbolism" | The new palettes use rarer, more unusual shades than before |
| K10 | Open the site | The whole interface is in English, with no language switch |
| K11 | Choose a built-in illustration | Background and character areas are both colored, with no area left blank |
| K12 | Close and reopen the page | All earlier text, feedback and results are gone |
| K13 | Every color meaning in the database | Matches what you approved. The tool doesn't invent meanings that aren't in the database |

### 7.2 Messy inputs
Each test passes if the tool **doesn't crash** and gives a **clear, friendly message** or a sensible result.

| # | Input | Expected |
|---|---|---|
| M1 | Empty description | Uses the example scene shown in the box, puts it in the box, and shows its palette |
| M2 | One word: "sad" | Works, or asks for a bit more detail |
| M3 | Very long text (3+ pages) | Works, or politely asks for a shorter description |
| M4 | Gibberish: "asdkjh qwe" | Message that it couldn't understand a scene |
| M5 | Hebrew and English mixed in one sentence | Works |
| M6 | Typos: "a sadd rany nite" | Still understood where possible |
| M7 | Contradictions: "a happy funeral, joyful and devastating" | Gives a palette that reflects the tension, without crashing |
| M8 | Emojis only: "😢🌧️" | Works, or asks for words |
| M9 | Not a scene: "what's the weather tomorrow?" | Message saying it only works with scene descriptions |
| M10 | Upload a PDF, video or text file | Message: "Please upload an image" |
| M11 | Upload a huge image (e.g. 50 MB) | Shrinks it, or explains the size limit |
| M12 | Upload a full-color photo instead of a sketch | Still recolors it with the palette |
| M13 | Upload an all-black or all-white image | Explains it can't recolor this image |
| M14 | Try to remove every color, one by one | Hits the minimum and replaces colors instead of emptying the palette |
| M15 | Ask in feedback for "10 versions" | Still shows a maximum of 3 |
| M16 | Ask in feedback to "use red for love" | Obvious colors stay removed, and the tool explains why |
| M17 | Click "Generate" many times fast | Doesn't break or show duplicate results |
| M18 | A scene with no word from the keyword list ("the zorblax danced") | Friendly message asking the user to describe the mood, place or time of day in other words |
| M19 | Click "remove" a 6th time (the cap is 5) | The tool stops removing and suggests starting a new description |
| M20 | A free comment with no known words ("make it more zorbly") | The tool says it didn't understand the comment, and nothing breaks |

---

## 8. Build order (smallest working piece first)

Each step should work and be testable before the next one starts.

1. **A starter database.** Claude Code drafts color meanings, media references and the obvious-colors list and the Hebrew/English keyword list, all as spreadsheet files. **You review and edit them. The build stops here until you approve the database.** *(Test: K13)*
2. **The simplest page.** A text box and a button. Clicking it shows **one** palette of colors with hex codes and meanings, using keyword matching. *(Tests: M1, M4, K3 partly)*
3. **Obvious-color filter and "why it fits" explanations.** *(Tests: K1, K2)*
4. **References,** with the "words only, no images" rule. *(Tests: K4, K5)*
5. **Copy buttons for hex codes.** *(Test: K7)*
6. **One built-in illustration** (your line drawing), colored with the palette and shown next to it. *(Test: K11)*
7. **Up to 3 versions** side by side. *(Tests: K3, M15)*
8. **Feedback:** remove a color, ask for deeper symbolism, free comment, all remembered for the session, with the minimum-colors rule. *(Tests: K8, K9, K12, M14, M16)*
9. **More built-in illustrations** to choose from.
10. **Image upload** with tone-mapping recoloring. *(Tests: M10–M13)*
11. **Hebrew input:** Hebrew keywords understood, with results in English. *(Tests: K6, K10, M5)*
12. **Grow the keyword list and put the site online** with GitHub Pages (free). *(Tests: M2, M3, M6–M9, M18)*
13. **Run the full test list** and fix what fails.

---

## Suggestions (not requested, for you to decide)

None of these are in the spec above. Add one only if you want it.

- **Download button:** save the result (illustration, palette and meanings) as one image to share with a team.
- **Contrast check:** warn when a character color and its background are too similar to tell apart.
- **Lock a color:** keep a color you love while regenerating the rest.
- **AI later (optional, costs money):** if the free version ever feels too limited, AI could be added behind the same screen to understand descriptions better. It would cost a few cents per use, paid by you.
- **Database editor screen:** a simple form for editing the database, instead of editing the file directly.
- **Example scenes:** two or three ready-made descriptions that first-time users can click to try.
