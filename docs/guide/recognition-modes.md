# Recognition Modes

A recognition mode (an *action*) tells Snippai what to do with a screenshot or with text. Pick one from the row above the result — the same screenshot or text can be run through a different action at any time.

Each action applies to screenshots, text, or both. Most work on both; **Formula**, **Text**, **Table**, **Image**, and **Color** only apply to screenshots, and **Rewrite** only applies to text. For text, see [Text Quick Actions](/guide/capture#text-quick-actions).

## Auto

The default for screenshots. Snippai looks at the image, works out what it contains, and answers in the most useful format. Use it when you just want an answer without thinking about modes.

## Formula

Recognizes mathematical formulas and converts them to **LaTeX**.

- The **Preview** tab shows the rendered formula so you can check it at a glance.
- The **LaTeX source** tab gives you the raw code to paste into your paper, notebook, or editor.

## Text

Extracts the text in the image — great for copying text out of screenshots, photos, scanned pages, or apps that block selection.

## Table

Recognizes tables and outputs them as clean **Markdown tables**. One click exports the result to an **Excel (.xlsx)** file, so a table screenshotted from a PDF or webpage becomes a real spreadsheet.

## Translate

Translates the text in a screenshot, or the text you selected, into another language — and is the first action used for text. The target language defaults to your [answer language](#answer-language); change it with the **Translate to …** chip in the result. On selected text, **Replace selection** puts the translation in place of the original.

## Rewrite

Improves the wording of the text you selected while keeping its meaning, facts, formatting, and language. **Replace selection** puts the rewritten text in place of the original. Text only.

## Explain

Explains a screenshot or a piece of text clearly and concisely in your answer language, defining unfamiliar terms when useful.

## Solve

Snip a question — a math problem, a quiz question, a puzzle — or select it as text, and get a worked answer with reasoning.

## Code

Explains code captured from the screen or selected as text: what it does, and how it works. Useful for code in videos, slides, or screenshots where you can't copy the source.

## Image

Describes what's in the image: objects, scenes, and context.

## Color

Extracts the predominant colors of an image — handy for design work and building palettes from screenshots.

## Calendar

Finds event details in a capture or in text (an invitation, a poster, an email) and lets you **save them as an .ics file** you can import into any calendar app.

## Custom actions

The built-in modes are prompts under the hood — and you can add your own. In **Settings → Actions**, create an action with a name and your instructions, choose whether it applies to screenshots, text, or both, and pick an output format. It then appears in the row next to the built-in actions.

Examples of what people build: "summarize this", "extract all email addresses", "convert to JSON".

## Answer language

Snippai asks the AI to answer in your **AI answer language**, set in **Settings → General**. It starts out as your interface language. To change it while looking at a result, click the **Answer in …** chip and pick a language; the result runs again in that language, and your choice is remembered.

For Translate, the chip reads **Translate to …** and sets the target language instead. Until you choose one, translations go into your answer language. Rewrite always keeps the original language.

## Related

- [Use Your Own AI Models](/guide/ai-providers) — run the modes on your own provider and model
- [Settings](/guide/settings) — manage actions and defaults
