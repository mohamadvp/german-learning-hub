# German Learning Hub

Shared German A2.1 course materials. Next.js + Tailwind, static export, free on GitHub Pages.

## Run locally
    npm install
    npm run dev        # http://localhost:3000

## Publish (once)
1. Create a **public** GitHub repository, e.g. `german-learning-hub`.
2. In this folder:

       git init -b main
       git add .
       git commit -m "First version"
       git remote add origin https://github.com/YOUR_USERNAME/german-learning-hub.git
       git push -u origin main

3. Repository → Settings → Pages → Source: **GitHub Actions**.
4. Actions tab → run "Deploy to GitHub Pages" if the first run failed before step 3.

Site address: https://YOUR_USERNAME.github.io/german-learning-hub/

## Admin page (on your computer only)
    npm install
    git pull
    npm run admin      # then open http://localhost:3000/admin/

**Save** writes the files in `content/`. **Publish to GitHub** commits `content/` and `public/audio/` and runs `git push`
with the git login your computer already has (for example SSH or GitHub Desktop's / Git Credential Manager's sign-in).
`git push` must work once in the terminal first. The live website has no editor and never asks for a token.

## Stories and vocabulary
A story has three parts in the admin page: the German text (the first line is the title), the German words and their Persian translations.
Vocabulary is shown as one card per word, in a slider or a grid.

## Artikel Trainer
`/a2-1/artikel/` asks **der, die or das** for every vocabulary word with `"type": "noun"` and an `article`, so new nouns show up by themselves.
Missed words return in the same session, known words return after 1, 2, 4, 8 and 16 days. Progress and memory notes stay in each visitor's browser.
Hints and rules are in `lib/artikel.js`.

## Add content by hand
Edit the files in `content/a2-1/`, then commit and push (editing on github.com also works).

    {
      "id": "v-schule",
      "topic": "Alltag",
      "type": "noun",
      "word": "Schule",
      "article": "die",
      "plural": "die Schulen",
      "fa": "مدرسه",
      "examples": [{ "de": "Die Schule beginnt um acht.", "fa": "مدرسه ساعت هشت شروع می‌شود." }],
      "related": []
    }

- `id` must be unique; `topic` creates the filter buttons (grammar items have no topic).
- `related` takes ids from any section; links appear on both sides.
- Verbs: add `case` ("Akkusativ" / "Dativ") and `forms` (see `helfen`).
- Own recordings: put `schule.mp3` in `public/audio/` and add `"audio": "schule.mp3"`.
- `npm run check` finds broken JSON, duplicate ids and wrong links.

## Add a level
Create `content/a2-2/` with the same six files and register it in `lib/content.js`.

## Note
The repository and site are public. Do not upload scanned textbook pages or publisher audio.
