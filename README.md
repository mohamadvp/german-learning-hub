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

## Admin page
Address: `/admin/` (not linked in the menu; bookmark it). Anyone can open it, but only a valid token can publish.

Create the token once: GitHub → Settings → Developer settings → Fine-grained tokens → Generate new token.
Repository access: **only this repository**. Permissions: **Contents: Read and write**. Set an expiry date.
Never put the token in the code or share it. "Remember on this device" stores it in the browser, which is shared by all your github.io sites.

Without a token, the page saves drafts in the open tab and lets you download the JSON files.
After publishing in the admin page, run `git pull` before editing files on your computer.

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

- `id` must be unique; `topic` creates the filter buttons.
- `related` takes ids from any section; links appear on both sides.
- Verbs: add `case` ("Akkusativ" / "Dativ") and `forms` (see `helfen`).
- Own recordings: put `schule.mp3` in `public/audio/` and add `"audio": "schule.mp3"`.
- `npm run check` finds broken JSON, duplicate ids and wrong links.

## Add a level
Create `content/a2-2/` with the same six files and register it in `lib/content.js`.

## Note
The repository and site are public. Do not upload scanned textbook pages or publisher audio.
