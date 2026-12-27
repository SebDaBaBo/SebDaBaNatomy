# SebDaBaNatomy

An anatomy trainer (Anatomie-Trainer). Open it at **https://sebdababo.github.io/SebDaBaNatomy/**

Learn the parts of the human body in English and German on a 3D model of a woman or a man: 37 bones, 47 muscles, 40 brain regions and 32 organs (woman) or 29 organs (man).

- **Woman / Man:** switch the body at any time. Uterus, ovaries, Fallopian tubes, cervix and mammary glands belong to her, prostate and testicles to him; lists, search and quiz follow.
- **Brain:** three layers (lobes, their folds, deep structures) and a cut through the middle that shows what lies between the halves.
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
| `docs/meshes.json` | The man, packed by `tools/fetch_and_pack.py` from `tools/manifest.py`. |
| `docs/meshes-female.json` | The woman, packed by `tools/pack_female.py`. Loaded only when chosen. |
| `docs/meshes-brain.json` | The brain regions for both bodies, packed by `tools/pack_brain.py`. Loaded in the background. |

To add a part: add its meshes to `tools/manifest.py`, a line to `docs/parts.js`, then
`git clone --filter=blob:none --no-checkout --depth 1 https://github.com/Kevin-Mattheus-Moerman/BodyParts3D.git` and
`git -C BodyParts3D checkout HEAD -- assets/BodyParts3D_data/parts_list_e.txt`,
`pip install numpy fast-simplification pymeshlab`, `python3 tools/fetch_and_pack.py BodyParts3D 280000`.
Afterwards rebuild the woman, who borrows some of his parts, and put the new file sizes into `BODY` in `docs/app.js`:
`git clone --filter=blob:none --no-checkout --depth 1 https://github.com/hubmapconsortium/ccf-releases.git`, check out the
`.glb` files named in `tools/pack_female.py`, `pip install scipy trimesh`, `python3 tools/pack_female.py ccf-releases BodyParts3D`.

The brain regions are rebuilt with `python3 tools/pack_brain.py BodyParts3D`. The lobes are joined from their folds in the browser
(`LOBES` in `docs/parts.js`). One name was corrected: the mesh BodyParts3D calls "accessory short gyrus" is the inferior frontal gyrus.

## How the woman was made

Her organs, pelvis, thigh and lower leg bones are models of a real woman, the Visible Human Female. There is no free,
complete female skeleton or muscle set, so the rest (skull, ribs, spine, arms, feet, all muscles, brain, eyes, stomach,
esophagus, gallbladder, adrenal glands) is the man's scan, fitted to her: about 2,800 matching points on both bodies steer
one smooth deformation, and the soft organs are placed against the marks they leave on her liver. Sizes and positions
follow her body; the fine shape of those parts is still his. The vagina and vulva are missing because the source has no model of them.

## Credits and licences

- The man, the brain regions, and the parts the woman borrows: BodyParts3D, © The Database Center for Life Science, licensed under CC Attribution-Share Alike 2.1 Japan. Simplified, regrouped and packed here, and deformed for the woman; `docs/meshes.json`, `docs/meshes-brain.json` and these parts of `docs/meshes-female.json` stay under the same licence.
- The woman's own parts: Kristen Browne, Heidi Schlehlein, Bruce W. Herr II, Ellen Quardokus, Andreas Bueckle, Katy Börner (2022), [HuBMAP CCF 3D Reference Object Library](https://humanatlas.io/3d-reference-library), from the Visible Human Female of the US National Library of Medicine, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Simplified and regrouped.
- three.js r147, MIT licence.

A learning aid, not medical advice.
