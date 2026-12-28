# Progress: what we built, what was decided, what is left

Last updated: 2026-12-28. Live version: **v=28** (https://libirozh.github.io/aicolorMEODCAN/).
Where this file and `specs.md` disagree, this file is newer.

## Build steps
| Step | What | State |
|---|---|---|
| 1 | Database | Done |
| 2 | Simplest page | Done |
| 3 | Leave out obvious colors, "Why it fits", one base color | Done |
| 4 | Film references in words | Done |
| 5 | Copy button for every color code | Done (a real paste by a person is not confirmed) |
| 6 | Line drawing colored with the palette | Skipped for now. Needs the owner's own line drawing |
| 7 | Up to 3 versions | Done |
| 8.1 | Remove button | Done |
| 8.2 | Comment box | Done |
| 8.3 | "Deeper meaning" button | **Dropped** (2026-12-28). Nothing built. The list is in "Dropped ideas" |
| 9, 10 | More drawings, image upload | Not started |
| 11 | Hebrew input | Done |
| 12 | Grow the word list | Ongoing |
| 13 | Go through the full test list in `specs.md` | Not started |
| Extra | Small film picture under the name, different on every refresh | Done |

## What we did
| Day | What changed | Version |
|---|---|---|
| 2026-12-23 | A small film picture under the name, a different one on every refresh | v=23 |
| 2026-12-23 | This file was added, and the books were saved in a private backup | v=23 |
| 2026-12-27 | The color-expert skill was added and checked: only text, no scripts | v=23 |
| 2026-12-27 | Similar colors are now found by what the eye sees | v=24 |
| 2026-12-27 | Each color appears once in a new palette, the base color included | v=24 |
| 2026-12-27 | New words: lost (אבודה) and supermarket (סופרמרקט, בסופר) | v=24 |
| 2026-12-28 | Green means love only when the scene has something hard in it. New words: jealousy (קנאה) and betrayal (בגידה) | v=25 |
| 2026-12-28 | Green for love is now only for jealousy, always in at least one version, and always deep and dark | v=26 |
| 2026-12-28 | Decided not to build the "Deeper meaning" button; the list moved to "Dropped ideas" | v=26 |
| 2026-12-28 | Learned from film pictures: the last version now has four quiet colors and one that stands out, with a bar of amounts | v=27 |
| 2026-12-28 | The word night (לילה) no longer brings desire, so a scared child does not get romantic colors | v=27 |
| 2026-12-28 | A scene with a child or a teenager never gets desire | v=27 |
| 2026-12-28 | People lead, the place supports: feelings that come only from a place, a time or the weather no longer take over | v=28 |
| 2026-12-28 | Calm and happy scenes get neighboring colors, tense scenes get opposite colors, in two of the three versions | v=28 |
| 2026-12-28 | Five new film pictures under the name (9 in all) | v=28 |

## How the site works now
- Words in the scene -> feelings (`keywords.csv`) -> colors with a meaning in a book (`feelings.csv`), in the film article (`references.csv`, for mystery), or from a general color rule (`rules.csv`).
- Obvious colors are left out (`obvious.csv`). "Rare only" means only dark shades.
- Colors are picked from a hidden color wheel. A palette has 5 colors: 1 base color and 4 with a meaning. No two similar shades, unless the scene has nothing else to offer. "Similar" is measured by what the eye sees (OKLab, since v=24): the gap must be at least 0.10, a limit we chose ourselves.
- Each color appears once in a new palette, the base color included. If a feeling has too few colors, the scene's other feelings fill the gaps. Two shades of one color are used only when nothing else is left: scenes with one feeling, after Remove, or after a comment.
- Green is used for love only together with jealousy (the word jealousy or its forms). The book gives green to lovers and to jealousy (Heather p. 179). At least one version then always has it. It is a deep, dark green, never light and cheerful: that is the owner's choice, not from the book. It stays out when the scene makes green too obvious (a garden, a forest) or when the user removes it. Love that comes only from a place does not count.
- Up to 3 versions: the strongest feelings lead one each, the last is "one color stands out" (see below), or a mix when the scene does not have the right colors for it.
- Enter makes the palette, Shift+Enter starts a new line. An empty box uses the example scene shown in it.

### Hebrew and "no" words
- Female and plural forms are in the list. Small letters at the start (ו ה ב ל מ כ ש) are understood, with a list of words that only look like that (לחם, כאב, מים...).
- ה before the last word of a phrase works (בית החולים). A phrase counts as one thing, so a hospital is not also a home.
- חסר, חוסר, בלי, ללא, אין, "no" and "without" mean without: the next word is not counted. "No hope" is read as hopeless.
- לא and "not" cancel the next word. The site never guesses the opposite.
- Removed from the list because of a second meaning: אבל, ישן. Changed: עבר -> העבר, מדבר -> במדבר / המדבר / לב המדבר.

### Remove button
- A new color always takes the place of the removed one, so the palette stays at 5 (this replaces "minimum 3" in `specs.md`).
- Almost the same color in another version changes too. New colors are marked "new".
- 5 removals for each scene. A removed color does not come back until the page is closed.

### Comment box (`feedback.csv`)
- warmer, cooler, darker, lighter, softer, brighter, and "more" with a feeling, in English and Hebrew. "Too dark" and "less dark" do the opposite.
- Comments add up, change all versions, and start again with a new scene. Obvious colors stay out, and the site explains why.
- A feeling can be added, not taken away.
- Sources: yellow is warm (Goethe p. 307), blue is cold (Goethe p. 311), both seen on the page. Orange and red warm, violet and deep green cold (Chevreul p. xxxiii), read only as the scan's text. Pink and brown as warm colors are our own idea.

### "One color stands out" (v=27)
- Four quiet colors that are close to each other (one is the base color) and one strong color far from them on the wheel. Two shades of one color are allowed here on purpose. A bar shows how much of the picture each color fills: 34, 26, 20, 14 and 6%.
- Learned by measuring film pictures the owner chose. In 3 of 4 (La La Land, Schindler's List, Spider-Verse) one color world fills about 90% and a small color of about 2-11% stands out. In 42 small pictures from a StudioBinder sheet, one color world rules all of them, and none has a clear opposite color. That sheet was made to show one color at a time, so it says nothing against the standout color.
- The pictures teach only how to combine. The meanings still come from the books. The color groups and the exact amounts are our own idea.
- Since v=28 this is the last version only for scenes that are not calm, happy or tense (sad, lonely, mysterious, mixed). When the right colors run out, it turns into a mix.

### People lead, the place supports (v=28)
- Feelings, events and people in the scene decide the palette. A mood that comes only from a place, a time or the weather is used only when the leading moods give fewer than 5 color families. It never names a version, and moods that work against the story (joy in a sad scene) come last.
- A scene without people or feelings ("a forest at night") is led by its place, as before.
- Why: before this, 69% of the colors for "two kids laughing in a sunny garden" came only from the garden and the summer. Now it is about 54%, and only calm and love, because the books give joy few colors. In most scenes it is 0%.
- The number 5 and the split into dark and bright moods are our own idea.

### Neighbors and opposites, by the atmosphere (v=28)
- The owner's idea: a calm or happy scene gets colors that sit close together on the color wheel, a tense scene gets colors from opposite sides.
- Version 1 is built as before. Version 2 follows the idea loosely: out of up to 20 palettes, the closest one is taken. The last version follows it strictly. A scene with only 2 versions has the strict one only, and a scene with 1 version has neither.
- Calm (calm, comfort, love, innocence, hope): soft neighbors. Happy (joy): bright neighbors. Tense (tension, anger, fear, danger): two groups of opposite colors in equal amounts and similar lightness. A calm or happy scene with heavier feelings in it is not calm.
- Sources: "How to Use Color in Film" (StudioBinder) p. 13 (neighbors soothe) and p. 11 (opposites mean conflict and tension); Albers p. 62 (opposites of similar lightness feel aggressive). Goethe p. 318 and 324 disagrees: opposites are harmonious and neighbors are weak.
- Our own idea: which feelings go in each group, the soft and bright split, the equal amounts, and all the numbers. Closeness is measured on the OKLab wheel, which is built to match the eye.
- After Remove, when no color fits, the last version changes to "one color stands out" or to a mix. In fights and jealousy this can happen after the first Remove.

### Scenes with children
- When the scene has a child, a baby, a teenager, or an age under 18, desire is never used, also when a comment asks for it. "Girl" can mean a woman too; we prefer to be wrong on the safe side.

### Yellow
- For happy and calm scenes yellow is always bright, because Goethe gives that meaning only to bright yellow (p. 307). Dirty yellow is shame (p. 308).

### Pictures
- What we read about them, from professional sources: The Truman Show (American Cinematographer: strong light with bright blue skies hints that something is unreal), Across the Spider-Verse (SlashFilm, production designer: Gwen's world changes with her feelings, a red wash when she is angry), BoJack Horseman (Tech Times, production designer: in sad moments the scenery steps back and color and light do the work), Sleeping Beauty (Saturday Evening Post: key colors came from a 15th century book of hours). No good source found for Pride & Prejudice. These are not in the site's meanings.
- The files are in `pictures/`, the list is `database/pictures.csv` (file, description, focus). To add one, add the file and a row.
- They are film pictures that belong to the studios. The owner decided to use them, knowing this. It replaces the "no film images" rule in `specs.md` for this picture only.

## Rules for the work
- Every change is explained and needs a yes before it is made, and another yes before it goes online.
- Color meanings come only from the books, with a page number. An idea reasoned from a book rule is fine, but it must say which part is the book and which part is the idea.
- Every color calculation for the site (similar shades, darker, lighter, softer, contrast) is worked out with the color-expert skill. Color meanings never come from it, only from the books.
- Every upload to git says in its description what was done that day, and gets a row in the "What we did" table.
- Book files are never uploaded.
- When `app.js`, `style.css` or `index.html` change, raise the `?v=` number in `index.html` (next: 29).

## The color-expert skill (added 2026-12-27)
- A reference library about color that Claude reads while working. It is not part of the website, and the website still has no AI.
- Source: https://github.com/meodai/skill.color-expert (by meodai, CC BY 4.0; many of its texts belong to other authors). It is kept in `.claude/skills/color-expert` on the computer and in the private backup, not in this public repository.
- Only the instructions, the reference texts and the license files were copied, without its script.
- First try: a palette for a rainy evening, with measured contrast. It was only an example and is not in the site.
- Used so far: the check for similar colors (v=24). In a test of 1,480 palettes, those with two look-alike colors went from 768 to 46.
- Not changed: colors are still made with HSL, and "darker" and the other comments too. We tried "darker" in OKLCH and it looked almost the same.

## Known small problems
- One-word scenes like "angry" often give similar shades, because the books give few colors for them. After a few removals or comments this can happen in longer scenes too.
- "רב" (fights) is not understood, because it also means rabbi or a lot. "מריבה" works.
- "Scary", "joyful", "fear" and "girl" (in English) are missing from the word list.
- "No train station" still counts "station" (rare).
- "Why it fits" can show the word from the list (חסר תקווה) and not the exact word typed (בלי תקווה).
- Shame yellow can still come out bright, and other meanings that belong to one special shade (golden yellow for love, light lilac for tension, deep red for power) are not checked yet.

## Ideas for later (ask first)
- More books: Kandinsky, Itten, the full Bellantoni (its index of feelings starts on p. 231).
- A check that a bright color fits the rest of the palette.
- Albers' rule about amounts of color (p. 43), when there is a drawing.
- References from art and more animation.

## Dropped ideas (kept here so nothing is lost)
### "Deeper meaning" button (dropped 2026-12-28)
Why: another list and another button would make the site clumsy, and all these colors are already in the main list (`feelings.csv`), so they can already appear in a palette. A surprising color that matters gets one small rule instead, like the deep green for jealous love.

A button that uses the color people do not expect for a feeling. The links are from the books; which color counts as surprising is our own idea.

| Feeling | Color | Book |
|---|---|---|
| love | green (only with jealousy, see above); orange | Heather p. 179; Portal S3 p. 17-18 |
| anger | black | Heather p. 210 |
| joy | white | Portal S1 p. 17 |
| hope | grey | Heather p. 182 |
| grief | green | Heather p. 179 |
| loneliness | green | Heather p. 165, 180 |
| fear, danger | green | Heather p. 173 |
| guilt | dirty yellow | Goethe p. 308 |
| emptiness | yellow | Goethe p. 343 |
| wonder | red | Goethe p. 315 |
| power | blue | Heather p. 180 |
| innocence | blue | Heather p. 165 |
| decay | yellow (sickness) | Heather p. 172 |

No surprising color yet: longing, nostalgia, comfort, mystery, desire, calm, tension.
