# SebDaBaNatomy

An anatomy trainer (Anatomie-Trainer). Open it at **https://sebdababo.github.io/SebDaBaNatomy/**

Learn 113 parts of the human body (29 organs, 37 bones, 47 muscles) in English and German on a 3D model.

- **Explore:** turn, zoom and tap the body; peel to the deep layer; hide single parts; search in both languages; German articles, Latin names, one sentence on what each part does, spoken names where a voice is available.
- **Quiz:** name it, find it on the body, translate, write it, or adaptive (gets harder part by part). Rounds bring back weak and due parts first. Progress is kept per language.

## Run

    npm start          # http://localhost:8080 (no dependencies)
    npm run build      # dist/index.html, one file that opens by double click
    npm test           # unit tests, then browser tests (needs the build, and Playwright with Chromium)

The website is the `docs/` folder as it is. GitHub Pages serves it from the main branch (Settings, Pages, Deploy from a branch, `main`, `/docs`).

## Files

| File | What it holds |
| --- | --- |
| `docs/parts.js` | All content, one line per part. Add or correct names here. |
| `docs/logic.js` | Answer checking, spaced repetition, rounds. No page code. |
| `docs/viewer.js` | 3D body: camera, highlighting, tapping, label positions. |
| `docs/app.js` | Screens, texts in both languages, saving, speech. |
| `docs/meshes.json` | The packed 3D model, built by `tools/fetch_and_pack.py` from `tools/manifest.py`. |

To add a part: add its meshes to `tools/manifest.py`, a line to `docs/parts.js`, then
`git clone --filter=blob:none --no-checkout --depth 1 https://github.com/Kevin-Mattheus-Moerman/BodyParts3D.git` and
`git -C BodyParts3D checkout HEAD -- assets/BodyParts3D_data/parts_list_e.txt`,
`pip install numpy fast-simplification pymeshlab`, `python3 tools/fetch_and_pack.py BodyParts3D 280000`.

## Credits and licences

- 3D model: BodyParts3D, © The Database Center for Life Science, licensed under CC Attribution-Share Alike 2.1 Japan. Simplified, regrouped and packed here; `docs/meshes.json` stays under the same licence.
- three.js r147, MIT licence.

The scanned body is male, so the uterus and ovaries are missing. A learning aid, not medical advice.
