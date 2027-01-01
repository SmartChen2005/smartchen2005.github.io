# Technical Operations Standard

## Purpose

This repository is the source of truth for the **Polaroid of Yesterday** web archive. The published website is generated as static files in `dist/` and is deployed to GitHub Pages from the `master` branch.

本文件规定项目的存档（存档 / archive）、更新摘要（summary）和 GitHub 上传（upload）标准，确保每次修改都可追溯、可复现，并且能及时上线。

## Repository map

- `tools/notion-source.md` — source document for visible content.
- `tools/render-notion.mjs` — renderer that generates the static document.
- `tools/validate-site.mjs` — local integrity and source/render parity checks.
- `dist/index.html` — deployable website entry point.
- `dist/assets/` — shared site assets such as the portrait and fonts.
- `dist/projects/polaroid-of-yesterday/game-design-document/assets/` — image assets owned by the Polaroid of Yesterday document.
- `DESIGN.md` — visual and content-preservation constraints.
- `tools/gallery-notion/`, `tools/gallery-document.mjs`, `tools/render-gallery.mjs` — Notion content snapshots, native media mappings and the shared editorial article renderer.
- `tools/sync-gallery-notion.mjs`, `tools/GALLERY-NOTION-SYNC.md` — Read-only Notion export, local watcher and setup instructions.
- `dist/gallery/` — Gallery homepage, photography/film articles, shared exhibition styles and local media.
- `tools/gallery-image-policy.json`, `tools/prepare-gallery-images.py`, `tools/gallery-image-renditions.json` — selected 3000px limit, reproducible responsive images and original/variant hashes.
- `.github/workflows/pages.yml` — GitHub Pages deployment workflow.

## Standard update cycle

`AGENTS.md` is the entry point for all project chats. The user has authorized agents to summarize, commit, push, and verify publication after each completed update without asking again, unless the current task explicitly requests local-only work. Use Git CLI; opening GitHub Desktop is optional. Commit only the current task's changes and preserve work from other chats.

Every update MUST follow this order:

1. **存档 / Archive** — before editing, preserve the current source, assets, and relevant configuration in Git history. For source imports or generated content, record the origin and date in the corresponding file or update note. Never rely on an external URL as the only copy of an asset.
2. **修改 / Update** — make the smallest coherent change. Keep visible document content sourced from `tools/notion-source.md`; keep generated output in `dist/` synchronized with the source.
3. **验证 / Validate** — run the project validation command below. Confirm that all referenced local assets exist and that the rendered headings, text, and image order still match the source.
4. **摘要 / Summary** — write a short update summary in the commit message. The summary must state what changed, why it changed, and how it was verified. If the update is substantial, add a dated entry to this document's change log.
5. **提交 / Commit** — commit the complete update as one logical unit. Do not leave generated output, source changes, or required assets uncommitted.
6. **上传 / Upload** — push the commit to `origin/master` immediately after a successful commit. A local-only update is not considered complete.
7. **上线确认 / Confirm publish** — do one brief publication check and open the public URL to confirm the updated feature works. Following the user's 2026-10-14 clarification, finish after that check instead of repeatedly polling Actions or concurrent Notion runs. If publication is still pending or unavailable, report that actual state with the run link.

### Required commands

```powershell
# From the repository root
node tools/validate-site.mjs
git status --short
git add -- <explicit-files-for-this-update>
git commit -m "Describe the update and its purpose"
git push origin master
```

For a source change that requires regeneration:

```powershell
node tools/render-notion.mjs
node tools/validate-site.mjs
```

The shared tab icon is an opaque white square. Run `node tools/render-site-favicon.mjs` to regenerate `dist/favicon.ico` (16px and 32px) and synchronize live page links. Page renderers use `tools/site-favicon.mjs`; preserved Figures of Speech editions use the browser's `/favicon.ico` fallback without rewriting archived payloads.

North-east UI arrows use the font-independent inline SVG from `tools/site-icons.mjs`. All maintained page renderers normalize visible arrow characters at output; run `node tools/render-site-icons.mjs` for directly maintained pages and `node tools/test-site-icons.mjs` to verify every current live page. No extra client script, image request or font is required.

Do not use `git add -A` blindly when unrelated files are present. Review `git status` and `git diff --stat` first, then stage the intended complete update.

## Commit summary standard

Use a concise imperative subject, for example:

```text
Publish refreshed game design archive
```

The commit body should answer:

- **What:** files or content changed.
- **Why:** the user or product reason.
- **Verified:** the validation command and deployment check performed.

## Archive standard

Git history is the primary archive. Each meaningful update must retain:

- the original source or source reference;
- the generated site output required to reproduce the published page;
- local copies of all assets used by the page;
- the validation or rendering tool needed to check the output;
- the commit summary explaining the change.

If an asset is replaced, keep it beside the document or page that owns it, update the source reference or renderer mapping, and verify that no expiring external asset URL remains. Do not delete a prior asset unless it is unused and the removal is explicitly documented in the commit summary.

## GitHub Pages standard

- Canonical repository: `https://github.com/SmartChen2005/smartchen2005.github.io`
- Deployment source: `master` push, via `.github/workflows/pages.yml`.
- Published directory: `dist/`.
- Expected public URL: `https://smartchen2005.github.io/`
- Confirm that the public URL returns the current, working update. Check the workflow result when readily available; do not prolong the task with repeated deployment polling. Report pending or failed publication accurately.

The workflows deploy the existing `dist/` directory. Before uploading the artifact, both run `node tools/prepare-site-analytics.mjs` to add the shared GA4 script to live HTML pages. The checked-in HTML stays compatible with its page renderers and pinned imports. The 404 page and the archived editions and game snapshots are excluded. The script reports only top-level visits on the portfolio's production domains and honors Global Privacy Control and Do Not Track. It sends page paths without URL queries or fragments, and disables Google signals and advertising personalization.

Pages push publication and Gallery Notion synchronization use workflow-specific concurrency groups (`github.workflow` + `github.ref`), so a scheduled synchronization cannot cancel a normal website update. Their publishing jobs share `pages-deploy` with `cancel-in-progress: false` and `queue: max`: publication stays serial and waiting jobs are retained. The Gallery job still skips export and deployment when its Notion connection is not configured.

Both workflows name their artifact `github-pages-${{ github.run_id }}-${{ github.run_attempt }}`. For a push to `master`, the `validate` job uploads the artifact and passes its name to `deploy` as a job output. The deployment starts after the upload job finishes, giving Actions time to index the artifact. A deploy-only retry takes the name from the successful upload job. The Gallery workflow passes the same job-level name to its upload and deploy steps. Attempt-specific names distinguish artifacts if an upload is repeated.

## Current baseline

At the time this standard was added, the repository contains the complete current static archive, its local image assets, the Notion source, the renderer, the validator, and the design context. The baseline is published by the commit that adds this document and the Pages workflow.

## Change log

### 2027-01-01 — Promote Battlefront and add a separate DRIVEFRAME preview

- The main Battlefront page now owns `kinetic.css` and `kinetic.mjs`. Run `node tools/render-masb.mjs` then `node tools/render-masb-kinetic.mjs` to refresh the original preview URL with shared resources. The project directory still links to the main page.
- Keep `/projects/driveframe-kinetic/` unlisted and noindex. It is a public test link. Run `node tools/render-driveframe-kinetic.mjs` after changes to the published DRIVEFRAME page. Add `--check` to check synchronization. The generator writes only the study HTML. Its sibling CSS and JS own the layout and scroll-driven instrument.
- The tachometer and 18 shift lights are an illustration. Keep the original dashboard video, playback controls and six full-size image links independent of the scroll position. Verify scrolling in both directions, touch and keyboard navigation, media controls and direct links to all three headings on narrow and wide screens.

### 2027-01-01 — Unlisted Battlefront typography study

- Keep `/projects/multiverse-all-star-battlefront-kinetic/` out of navigation. The Projects card still opens the original page. The test URL is public and carries a noindex directive.
- Run `node tools/render-masb-kinetic.mjs` after regenerating the main Battlefront project. It reads the original HTML and writes only the study HTML. The study shares the original assets, battle controls and PDF. Its own styles and motion live in `kinetic.css` and `kinetic.mjs` beside the generated page.
- Check synchronization with `node tools/render-masb-kinetic.mjs --check`. Scroll the cover in both directions, drag the fighter reveal to override it, and check chapter links and the six battle beats at desktop and phone sizes. Reduced motion and short viewports skip the sticky cover.

### 2027-01-01 — Complete the unlisted scroll study

- The two supplied recordings run continuously through HUMAN INSTINCT. The 600 opening samples lead into the next 837 samples on the same scroll scale. The final position is 1436. Keep this study off index pages and menus.
- Edit the second half in `dist/scroll-study/`. The second recording starts at local time zero in `sequence.mjs`. Edit the lettering and copy there, the work cards, awards and principles in `archive.mjs`, and the closing titles and clock in `closing.mjs`. The drawing helpers are in `typekit.mjs`.
- The second user-supplied recording provided the reference and the individual project thumbnails on 2027-01-01. Each WebP contains one piece of portfolio artwork. Each binary contains a single row-major 8-bit relief sampled from one object, with zero representing empty space. The capital measures 112 × 128 cells, the hand 88 × 184 and each of the five busts 128 × 128. `exhibits.mjs` builds geometry and animates these objects. The particle fields share the shader in `sculptures.mjs`. Keep recordings and reference sheets out of deployment.
- Serve `dist/` locally and run `node tools/test-scroll-study.cjs` with Playwright on NODE_PATH and STUDY_ORIGIN set to the server origin. The test checks scroll distance, desktop and touch input, the join, the final green clock, scene changes and reverse rendering. Also run the standard site validation.

### 2027-01-01 — Extend the native scroll study to ten seconds

- Keep `/scroll-study/` unlisted. Continue the stone turn at coordinate 300 and hold the seven-line title at 600. Coordinates use 60 units per second of reference motion and follow scroll position in either direction.
- `emblem.mjs` controls the relief rotation. `drum.mjs` controls the transition from the O to rotating columns. `alphabet.mjs` shares vector paths across the close-ups, tilting SVG cards and moving symbols. Edit the words in `layers.mjs` and their spacing and timing in `finale.mjs`. The only new assets are code. The first recording supplied for the opening five seconds also provided the visual reference for this extension.
- Run the site, icon, cursor and analytics checks and `node tools/test-scroll-study.cjs` against a server rooted at dist. The browser test covers the five-second handoff, forward and reverse checkpoints, the seven-line endpoint, keyboard, touch emulation and reduced motion. It also checks that the study has no video or media requests.

### 2027-01-01 — Rebuild the first five seconds as a native scroll study

- The unlisted `/scroll-study/` now covers just the opening clock through the first repeating STUDIO pattern. The initial video implementation, its poster and its decoder remain in Git at `bb0be41` and were removed from the deployment. There is no media timeline in the new page.
- Maintain the labels and type in `layers.mjs`, clock and construction lines in `draft.mjs`, instanced cubes and wave in `sculptures.mjs`, shared mark and three-dimensional geometry in `emblem.mjs`. The scroll coordinate runs from 0 to 300 and can be fractional. WebGL 2 uses the existing local Three.js distribution.
- On 2027-01-01 two static luminance grids were sampled from poses 46 and 180 in the supplied first recording. To rebuild, run `node tools/sample-scroll-sculptures.mjs <path-to-b133436f4571fc2f851c1a37abeefe29_raw.mp4>` with FFmpeg installed. Each nonzero byte describes one surface sample. The browser estimates depth, lighting and occlusion. Neither grid contains a sequence.
- Validate with `node tools/validate-site.mjs`, shared cursor, icons and analytics tests. Serve dist on port 4174 and run `node tools/test-scroll-study.cjs` with Chrome and Playwright. Set `STUDY_ORIGIN` to use another server and `STUDY_QA` for optional captures.

### 2027-01-01 — Unlisted Kreativa Studio scroll study

- Maintain `dist/scroll-study/` directly. Keep it out of the site navigation, project lists and archive. The route is public to anyone with the URL and requests no indexing.
- The two supplied recordings were joined in order (`b133436f4571fc2f851c1a37abeefe29_raw.mp4` then `2e2c73ce97a19d145a757ea3a820a1ae_raw.mp4`). The second starts on frame 600. Only the silent browser encode and first-frame poster are published. The system gesture bar is interpolated on frames 21–111.
- Preserve the 1760 × 1320 picture, 1,437 frames at 60 fps and six-frame closed groups without B frames. The range decoder reads this specific MP4 layout. To rebuild in the route directory with FFmpeg, assign the two source paths to `$first` and `$second` in PowerShell.

```powershell
ffmpeg -i $first -i $second -filter_complex "[0:v]delogo=x=506:y=1278:w=748:h=22:enable='between(n,21,111)'[first];[first][1:v]concat=n=2:v=1:a=0,settb=1/60,setpts=N,scale=in_range=full:out_range=tv:in_color_matrix=bt709:out_color_matrix=bt709,format=yuv420p[v]" -map '[v]' -map_metadata -1 -an -r 60 -fps_mode cfr -c:v libx264 -preset veryfast -crf 17 -bf 0 -g 6 -sc_threshold 0 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -movflags +faststart study.mp4
ffmpeg -i study.mp4 -frames:v 1 -update 1 opening.png
```

- Change `edits` in `layers.mjs` to override selected artwork. Null fields preserve the recorded pixels. The seven HUMAN INSTINCT rows span frames 589–616, the moving green pixel 648–677, and the closing WE MAKE THE NEW title and rule 1173–1211. Replacement type follows sampled poses with system fonts. Use the optional paint callback for additional overlays. Other imagery remains flattened.
- Run `node tools/validate-site.mjs`, `node tools/test-site-icons.mjs` and `node tools/test-site-cursor.mjs`. Check wheel, touch, one-frame arrow steps, reverse through frames 599–600, both endpoints, and native video seeking with WebCodecs unavailable.

### 2026-12-31 — Figures of Speech, Car Enthusiast

- FIG. 004 defaults to the night film pinned to `d49c0d1`. Verify the two independent archives with `node tools/freeze-figures-edition.mjs --cars-night` and `node tools/freeze-figures-edition.mjs`. Leave the October payloads intact.
- List earlier editions newest first in `tools/figures-of-speech.mjs`. Rebuild with `node tools/render-figures-of-speech.mjs` and check with `node tools/test-figures-of-speech.mjs`. Check both thumbnails, playback, the separate page link and dated chronology entries on desktop and mobile.

### 2026-12-31 — Car Enthusiast night lighting

- The live homepage uses `dist/home-motor-lights.mjs` to read the animated lantern and car transforms and batch depth-tested glows, dust and sparks. The existing lamp target carries the additive effects. No new textures, libraries or animation loops are needed.
- `dist/home-motor-line.mjs` reconstructs positions from depth for diffuse and specular lighting, approximate wet-road reflections and underbody shadows. The shader builds the stars and Milky Way from world directions.
- Run `node tools/test-motor-race.mjs` for light attachment during flight, preview continuity, replay and static idle behavior. Inspect the street, exhaust, loop and flypast in WebGL.

### 2026-12-31 — Car Enthusiast vehicle silhouettes

- Edit the live Three.js modules in `dist/home-motor-*.mjs` directly. Both cars share a depth function between the body ends and the trim. The MINI has a longer roof and upright hatch. The E85 has a sloped nose, recessed cabin and raised rear deck. The preserved Figures of Speech film remains on its original models.
- Vehicle normals and narrow trim share a separate render target capped at 3.4 million pixels. The street and lamp passes keep their existing resolution. Keep the six shots and native interaction timing intact.
- Run `node tools/test-motor-race.mjs` for lamp clearance, proportions, motion and framing. Inspect the hover, both rear views and the final flypast on desktop and narrow screens.

### 2026-12-31 — Multiverse All-Star Battlefront

- The selected Swiss layout combines an editor palette with a prompt that highlights the knight, wings and shield. The cover, directory card and animated fighters use original pixel drawings in `tools/masb-fighters.mjs` and the preserved description in `tools/masb-source/experience.json`.
- Run `node tools/render-masb.mjs` to regenerate the page, example data and both cover SVGs. Then run `node tools/render-projects.mjs`. The project and directory share `cover.css`. Keep the early transition rule consistent with the shared Gallery stylesheet so Chrome can reveal the destination when arriving from Projects.
- Validate with `node tools/test-masb.mjs`, `node tools/validate-site.mjs` and `tools/test-masb-browser.cjs` against a local server. Check keyboard and touch selection, the letter-to-pixel divider, responsive card artwork and the existing scroll sequence.

### 2026-12-25 — Add Studies in Line to Visual

- The artist supplied six JPEGs in exhibition order and identified 02 and 03 as blind contour drawings. Keep the originals in `dist/gallery/assets/works/studies-in-line/`. The cover, captions and image descriptions live in `tools/gallery-studies.mjs`.
- After changing images, run `python tools/prepare-gallery-images.py` before `node tools/render-gallery.mjs`. Run the Gallery, image optimization and site tests. Check the four Visual covers, both rows of images, phone layout and viewer labels.

### 2026-12-24 — Roll the Mini’s speed inside the original SPEED LIMIT sign

- Restored the lettering, frame and numeral outlines from `33b5b0e`. The Visual cover reads 55. The exhibition starts at 00 and keeps the Mini’s existing acceleration, shifts and braking.
- `dist/gallery/signs/start.mjs` samples that speed curve for two sets of clipped digits. Changing digits slide up as the Mini accelerates and down as it slows. Pause shows the exact rounded speed.
- Run `node tools/render-gallery.mjs`, `node tools/test-gallery.mjs` and `node tools/validate-site.mjs`. Check both directions through 100, the fixed lettering, paused readings and the return to 00.

### 2026-12-24 — Show the Mini’s speed in Signs

- The Visual cover and exhibition now share a speedometer drawn by `tools/gallery-signs.mjs`. Its red pointer and three digits read from the same speed curve in `dist/gallery/signs/start.mjs`.
- The 12-second loop integrates speed to obtain the Mini’s progress through one S bend. `dist/gallery/signs/drift.mjs` draws the car and tyre marks from that fraction of the route. Adjust the speed curve in seconds from green.
- Run `node tools/render-gallery.mjs`, `node tools/test-gallery.mjs` and `node tools/validate-site.mjs`. Check the stationary red lights, gear changes, braking, loop seam and paused readings.

### 2026-12-24 — Pair the signal and speed limit with the Mini in Signs

- The supplied road-sign reference guided the new inline signal and SPEED LIMIT 55 artwork. `tools/gallery-signs.mjs` converts the stroke ratio from `boxSignFrame` in `tools/box-project.mjs` to each viewBox, accounting for the diamond scale. Keep the scale in sync with `dist/gallery/signs/signs.css`.
- `dist/gallery/signs/start.mjs` coordinates the three lamps, both number drums and the existing drift. All three use one playback position for autoplay, pause, keyboard and touch. The Visual cover and reduced-motion view start at 55.
- Run `node tools/render-gallery.mjs`, `node tools/test-gallery.mjs` and `node tools/validate-site.mjs`. Check the red hold, green launch, return to 55, shared controls, border widths and all three layouts.

### 2026-12-24 — Correct the direction of the Mini’s skid marks

- The Visual cover and Signs exhibition now show the Mini from behind. `dist/gallery/signs/drift.mjs` uses the wheel geometry to sample fixed points on a repeating road. One camera offset scrolls the old marks down the sign as the car advances.
- Run `node tools/render-gallery.mjs`, `node tools/test-gallery.mjs` and `node tools/validate-site.mjs`. The Gallery checks compare the start of each mark with its rear tyre and follow previously drawn marks through a complete loop.

### 2026-12-24 — Drift a Mini Cooper on the slippery-road sign

- The supplied slippery-road reference guided the yellow diamond and twin skid marks. `tools/gallery-signs.mjs` renders the original vector Mini in both the Visual cover and the Signs exhibition.
- `dist/gallery/signs/drift.mjs` projects the body and wheels through a six-second drift and samples rear axle positions for the tracks. The exhibition shares the existing playback controls and reduced-motion fallback.
- Run `node tools/render-gallery.mjs`, `node tools/test-gallery.mjs` and `node tools/validate-site.mjs`. Check the turn in both directions, the track clearance and the five-sign layouts in a browser.

### 2026-12-24 — Add RIGHT LANE CLOSED AHEAD to Signs

- The supplied street photograph provided the orange diamond, border and narrow letterforms. `tools/gallery-signs.mjs` draws them as inline vectors on the Visual cover and in the exhibition. The original photograph stays outside the public archive.
- `dist/gallery/signs/lane.mjs` animates the four lines, road worker, striped marker and helmet over 8.4 seconds. The exhibition shares playback and the animation clock with the pedestrian sign. The Visual cover uses the original lettering alone.
- Regenerate with `node tools/render-gallery.mjs`, then run `node tools/test-gallery.mjs` and `node tools/validate-site.mjs`. Check the helmet landing, pause and manual switching, reduced motion, and both the single row and two-by-two layouts in a browser.

### 2026-12-23 — Animate the pedestrian crossing in Signs

- `tools/gallery-signs.mjs` renders the same starting pose for the Visual thumbnail and the exhibition. The middle sign uses `dist/gallery/signs/crossing.mjs` for its 8.64-second cycle. The two white signs keep their original interactions.
- `dist/gallery/signs/signs.mjs` coordinates playback of both animations and suspends the animation loop when the tab is hidden. Select the diamond to jump between walking and skating.
- After motion changes, run `node tools/render-gallery.mjs`, `node tools/test-gallery.mjs` and `node tools/validate-site.mjs`. Check the skateboard contacts, the shared pause control, reduced motion and the portrait layout in a browser.

### 2026-12-23 — Add Signs to Visual

- `/gallery/signs/` is a local exhibition between Trauma-Induced Dissociative Amnesia and Gran Turismo. The Gallery renderer reserves the slug and includes the project in the generated page list.
- `tools/gallery-signs.mjs` draws the turn sign from the supplied NO RIGHT TURN reference and reuses the exhibition artwork from `streetSign()`. The four lines of type move by one row inside a fixed frame. The second sign links to The Box.
- Run `node tools/render-gallery.mjs`, `node tools/test-gallery.mjs` and `node tools/validate-site.mjs`. In the browser check both readings, manual switching, pause and resume, reduced motion, the Visual thumbnail and navigation to The Box.

### 2026-12-23 — Open The Box with the Gallery sign

- The Photography listing and exhibition share the inline `streetSign()` artwork. The Gallery cover stays the same when the photographer changes the first selection. Both pages opt in to native sign transitions before the external styles load.
- The exhibition starts on the centered sign. Scroll progress from −1 to 0 moves the sign into the title row and reveals the first selection. The sign has no catalogue number. Index links jump to the selected work, while Back to sequence returns to the sign.
- Regenerate with `node tools/render-gallery.mjs`. Test the Gallery link, forward and reverse scroll, direct Index jumps, keyboard and reduced motion. Verify the editor previews with zero, one and multiple selections.

### 2026-12-23 — Add the street sign to The Box

- `streetSign()` in `tools/box-project.mjs` draws the lettering and intersection beside the project title. The reference photograph stays off the site. The sign has no catalogue number or slot in the editor.
- Use the existing opening progress in `box.mjs` to retract the four arms of the X during a transition. Reduced motion and an empty opening keep the sign still. After regenerating the Gallery, check the sign on narrow screens, scroll both ways and try the Index link.

### 2026-12-23 — Cap public photographs from The Box

- Keep the 27 full-resolution files outside the website. Export JPEGs with orientation applied, original framing, embedded color profiles where present and no camera metadata. The maximum long edge is 2560 pixels. The smaller 2286-pixel work uses a 2048-pixel export. This applies to linked files and responsive images, including removed works.
- Apply the same limit to the four matching Cathedrals of Light prints and the three matching former homepage previews. The latter also appear in the public 2026-10-27 Figures of Speech edition. Its manifest records the replacement file hashes and preserves the historical source hashes. The other two shared photographs use the Polaroid exhibition paths directly.
- Regenerate with `python tools/prepare-gallery-images.py` and `node tools/render-gallery.mjs`. Remove obsolete derivatives after checking that no other source or route uses them. Run the Gallery image checks and verify the affected exhibition, homepage and edition manifests. Past Git commits may still contain earlier files.

### 2026-12-23 — Remove and restore works in The Box

- Apply the photographer’s shared layout with 28 works and nine opening selections. The video appears fifth in the opening.
- In the editor, 移出 removes a work from both views. 已移出 allows restoration. A leading `~` in a layout preserves the original slot and opening choice, including the `-` marker for an index-only work. At least one work remains on view for the Gallery cover.
- Removed works stay in the editor and an inert template for restoring previews. Their files remain available at the original URLs. Saving a browser draft does not publish it.

### 2026-12-23 — Arrange The Box and select the opening sequence

- Use `/gallery/the-box-project/edit/` to reorder the complete index and select works for the opening. The editor saves drafts in the current browser. The preview URL contains the entire arrangement, so another browser can open it without access to that draft.
- To publish an approved preview, copy its `layout` query value into `tools/box-order.txt` as one line. Periods separate stable work IDs. A leading minus keeps the work in the index only. The renderer checks that every ID occurs exactly once. The first selected work supplies the Gallery cover, falling back to the first index entry when none are selected.
- Run `node tools/render-gallery.mjs`, `node tools/test-gallery.mjs` and `node tools/validate-site.mjs`. Check the preview against the rendered page, including the selected count, index order and muted video loop. Commit the source order and changed Gallery output together.

### 2026-12-20 — Follow the three featured VR objects with their titles

- Replace the gold light with SVG text paths fitted to the tent, spray cans and camera. `shelf.mjs` fills each path from its project title and uses the short shelf name when the subtitle cannot fit. Hover and keyboard preview pause that title. Opening details or enabling reduced motion pauses all three.
- For the Projects previews use the light theme, hide the header and fill the viewport with the room. Pause each `.title-loop` SVG at time zero after sizing the viewport. Keep the three capture sizes listed on 2026-12-02, then regenerate the responsive covers and Projects markup.

### 2026-12-20 — Present the full TAG! deck and demo on the VR shelf

- The live spray cans open `#tag`. The `tagFinal` record in `tools/vr-source/content.json` pairs the [22-slide presentation](https://slides.vegshark.com/tag-final/) with [its YouTube demonstration](https://youtu.be/5jVf7gn8JEk). The concept deck remains in the archive.
- Run `node tools/render-vr.mjs` after changing either source. The shelf mounts both frames on entry and removes them on exit. Check one-click return after advancing slides, since the deck maintains its own history.

### 2026-12-20 — Highlight three projects on the VR shelf

- The TAG! cans sit next to the headset. Garage Ready and Photography 101 share the bottom board. Pitch Together, TAG! and Photography 101 emit staggered gold light while the shelf is visible. Reduced motion keeps the gold halo still.
- Refresh the three light-theme Projects captures at the dimensions listed on 2026-12-02. Hide the header, let the room fill the viewport and pause the gold animations at 940 ms. Encode the WebP originals at quality 92, then run `python tools/prepare-project-covers.py` and `node tools/render-projects.mjs`.
- The shelf markup lives above the generated details in `dist/projects/vr-for-skill-learning/index.html`. Run `node tools/test-vr.mjs` and `node tools/test-vr-browser.cjs` against the local preview to check shelf alignment, the spray cans' touch target, animation and reduced motion.

### 2026-12-06 — Show the Artificial Dome dots on hover

- FIG. 008 opens in the `2026-12-06-artificial-dome-hover` edition. Hover or keyboard focus reveals the dots on paper. Moving away fades the original blue image back in. The catalogue instruction and Recorded Development describe the new interaction.
- Verify both motion editions with `node tools/render-artificial-dome-motion.mjs` and `node tools/render-artificial-dome-motion.mjs --hover`. Regenerate the catalogue with `node tools/render-figures-of-speech.mjs`.

### 2026-12-06 — Play the Game Designer reveal in Artificial Dome

- FIG. 008 opens in the `2026-12-06-artificial-dome-motion` edition. The homepage light reveal runs once and settles on the original Artificial Dome image. The surface can replay it and reduced motion uses the still.
- `node tools/render-artificial-dome-motion.mjs` snapshots the desktop and phone artwork and shared Game Designer renderer from `2d268d7`. Run `node tools/render-figures-of-speech.mjs` to update the catalogue.

### 2026-12-06 — Reverse the Projects return and align the Gallery handoff

- The Projects VegShark.com link plays the shared Game Designer sky timeline in reverse. Filmmaker hover and keyboard focus show the clicked viewfinder's four corners. The archived hover photos remain available and the homepage no longer requests them.
- Generate responsive WebP card covers with `python tools/prepare-project-covers.py`, then update the Projects markup with `node tools/render-projects.mjs`. The published originals and larger candidates remain available.
- Size the Gallery preview to the top-level viewport so its own scrollbar and responsive breakpoints match the live page. From Projects, the incoming white layer covers the grid in a single fade. Bound the Gallery wireframe canvas to 2.25 million pixels.
- Chrome verified matching masthead and feature geometry before handoff, after arrival and after reload at widths of 1440, 704 and 390 pixels. The six unique card images transfer 205,784 bytes at 1440 pixels and DPR 1, down from 450,392 bytes. At 390 pixels and DPR 2 they transfer 255,024 bytes, down from 420,414 bytes.

### 2026-12-06 — Reduce work during the Gallery and Projects entrances

- Batch museum lines with matching strokes, compute the camera projection once per frame and cache the fixed Projects artwork in the animation canvas resolution. The moving oculus reveals the same screen-aligned image.
- Reuse rendered light stamps for Game Designer and prepare the Projects iframe when that entrance is engaged. Keep nested previews from preparing Gallery again or initializing the homepage's car renderer just to preview the paper return.
- In local Chrome at 4× CPU throttling, the Gallery animation callback's 95th-percentile cost decreased from 12.0 to 3.9 ms on desktop and from 10.2 to 3.3 ms in a phone viewport. Frame comparisons still find the Projects lights at the same viewport coordinates as the opening moves.

### 2026-12-06 — Hold the Projects lights still in the Gallery entrance

- Paint the existing responsive Projects background at the same viewport coordinates during the museum animation. Only the oculus clip follows the camera. Preserve the Projects scrollbar gutter during the transition to keep the background aligned.

### 2026-12-06 — Carry the Projects sky through both homepage entrances

- `archive/game-designer-paper-2026-12-06` preserves the homepage's drifting objects and paper curl at `fb7551c`.
- Game Designer reveals lights from the center during hover, then brings in the blue surface and Projects on click. The Gallery entrance projects those same lights above the museum's oculus using the existing camera. Both use the published desktop and phone Projects artwork.
- Regenerate the Projects directory with `node tools/render-projects.mjs`. Verify with the homepage, Game Designer, Gallery transition and site validation scripts.

### 2026-12-05 — Animate the Gran Turismo belt and thruster visuals

- Copy the belt and thruster hover clips and their final stills from `Gran Turismo Resource Visuals 2026-12-05`. Both use the same one-shot playback and reduced-motion still behavior as Star Stone. The unused thruster firing still is preserved in Git history.
- Give both opening links the same flight control typography.

### 2026-12-05 — Publish the supplied Gran Turismo resource visuals

- Copy the stills and the 1.2-second hover clip from `Gran Turismo Resource Visuals 2026-12-05` into the Atlas `resource-visuals/` directory. The clip uses all ten supplied Star Stone states in order. The first and last stills provide the resting and reduced-motion views.
- Hover to see both shrines depleted or the handheld thruster firing. Tap or use the keyboard to preview the same states. The belt shows its three gauges. The previous shrine reference sheet is preserved in Git history.

### 2026-12-05 — Add the Gran Turismo Resource Management timeline entry

- Place the illustrated entry after A Space Golf. It shares the map-free article shell with the Watchmen origin and reserves screenshot positions for the player belt, handheld thruster, and Star Stone in flight.
- `dist/projects/gran-turismo/space-golf-resources-preview.png` is the unchanged `docs/SPACE_GOLF_RESOURCES_PREVIEW.png` from the SquidGame Unity project. The Atlas displays the two active shrine illustrations from the reference sheet.

### 2026-12-04 — Preserve the Gran Turismo opening in Figures of Speech

- FIG. 009 presents the full real-time shot from the World Tree through the Longship arrival, with play, pause, replay and a scrubber. The source opening uses scroll as its timebase. The study assigns it 40 seconds and preserves the camera choreography before the transition to the survey map.
- `node tools/freeze-gran-turismo-flight.mjs` verifies the frozen edition, whose 3D assets and camera code come from `f50cc47`. To build a draft before freezing, use `--draft` and capture a 1280 × 720 JPEG of the World Tree orbit as `flight.jpg` beside the player. Regenerate the catalogue with `node tools/render-figures-of-speech.mjs`.

### 2026-12-02 — Add Photography 101 to the VR shelf

- The new camera uses the user-supplied front-view photograph, clipped to its silhouette on the yellow shelf. Move the Quest headset to its left.
- The live shelf pairs the user-supplied three-page Photography 101 document and its extracted images with the linked YouTube demo. The PDF checksum is recorded in `tools/vr-source/sources.json`. The historical project archive remains a separate snapshot.
- Regenerate the shelf details with `node tools/render-vr.mjs`. The Projects card captures keep their 1440 × 850, 1000 × 900, and 1440 × 660 dimensions, with the shared header hidden during capture. Regenerate the card markup with `node tools/render-projects.mjs`.

### 2026-12-01 — Play the Music Station cover forward and backward on hover

- Create `dist/projects/assets/music-station-bounce.mp4` from the user-supplied `dist/projects/world-sensing-music-station/assets/prototype-motion.mp4`. In FFmpeg, use `[0:v]fps=30,split[forward][return];[return]trim=start_frame=1,reverse,trim=start_frame=1,setpts=PTS-STARTPTS[backward];[forward][backward]concat=n=2:v=1:a=0[out]` with `-map '[out]' -map_metadata -1 -an -c:v libx264 -preset slow -crf 22 -pix_fmt yuv420p -movflags +faststart`. The return leg omits the two turnaround frames so each is played once per cycle.
- Hide the visible cover title during playback and restore it with the still on pointer exit. Regenerate the Projects page with `node tools/render-projects.mjs`.

### 2026-11-30 — Read the VR design documents beside their demonstrations

- `tools/vr-source/web-documents.json` contains the body of the three supplied design PDFs and a TAG! text adaptation grounded in the concept presentation. `node tools/render-vr.mjs` renders the document bodies into the shelf project details.
- Keep the document in the main scroll flow. The desktop media column stays visible as the reader scrolls, and phones place the media above the text.

### 2026-11-29 — Expand the VR shelf into in-page project details

- Use the four project records in `tools/vr-source/content.json` for shelf titles, summaries, descriptions and media links. `node tools/render-vr.mjs` updates the marked project detail section and the archive.
- The live shelf and archive share the wheel and garage diagram artwork, styles and motion. The shelf uses compact step controls, and the archive retains its scroll-driven interaction. Verify with `node tools/test-vr.mjs`, `node tools/validate-site.mjs` and browser checks on both routes.

### 2026-11-25 — Unroll the homepage when returning from Projects

- Play the homepage entrance's paper curl in reverse from the Projects directory's VegShark.com link. Share the curl geometry and shading in `dist/home-paper.mjs`. Regenerate the Projects directory with `node tools/render-projects.mjs`.

### 2026-11-25 — Match the Projects curl to the drifting objects

- End recycling on click and carry the visible objects offscreen on their current diagonal paths. Peel from the upper right toward the lower left after the last object exits. Check both directions with `node tools/test-game-entrance.mjs`.

### 2026-11-25 — Add photographed objects and a paper curl to the Projects entrance

- Isolate the MINI key, green wallet, folded pocketknife, black MINI and silver BMW Z4 from five photos supplied by the owner on 2026-11-25. Publish trimmed transparent WebP copies in `dist/assets/game-objects/` with photo metadata removed.
- Keep the diagonal preview, final lower-left landings and lower-right paper curl in `dist/home-game-entrance.mjs`. The homepage files are maintained directly. Run `node tools/test-game-entrance.mjs` alongside the homepage and site checks.

### 2026-11-25 — Connect the Polaroid card to its room

- The native transition from Projects carries the script title to the wall and expands the print's photograph to the room's uncropped image. The paper links and navigation fade in as the photograph settles.
- The room's Projects link reverses the same handoff. The room controls fade out, the title settles back into the card, and the photograph shrinks into the print. The loaded room photograph can fill the print while its smaller rendition loads.
- `dist/projects/polaroid-entry.css` and `polaroid-entry.mjs` are shared by the generated directory and the room. The room keeps its original photograph and uses an existing WebP rendition while the original loads during the transition. Direct visits, history, reduced motion and forced colors use normal navigation.

### 2026-11-25 — Deploy Pages after the upload job finishes

- Both attempts to deploy `decc0b4` passed upload, then immediately failed to find their artifact. The Actions API subsequently listed both artifacts by the expected names.
- Upload from the validation job and pass the exact artifact name to the separate deploy job. Keep the shared Pages deployment queue and the validated site files intact.

### 2026-11-25 — Publish DRIVEFRAME

- Add the DRIVEFRAME card and project page. Regenerate them with `node tools/render-projects.mjs` and `node tools/render-driveframe.mjs`.
- The project description uses the owner's brief on driving enjoyment, track days and mountain roads, with technical details from the Extended Dashboard README and design notes. Record the 0.8.3 dashboard’s original browser Demo with its simulated telemetry and the site's Gotham fonts at 1280 × 600, 20 fps for 16 seconds. The recording is a silent H.264 MP4.
- Use the five dashboard captures and two in-car photos supplied on 2026-11-25. Ship WebP derivatives, remove image metadata, and cover exact GPS coordinates in the trip replay images. The two photographs are cropped to show the devices in context.

### 2026-11-21 — Measure portfolio visits with GA4

- Use the existing VegShark web stream for visitor and pageview counts, approximate geography, referrals, and active engagement time.
- Apply the analytics tag in both Pages publishing workflows. Run `node tools/test-site-analytics.mjs` to verify tag placement, exclusions, and the browser configuration.

### 2026-11-20 — Fit the research exhibits to the three experiments

- Draw the No Signal example from the pinned monitor level. Catwalk's mini editor uses its shipped ground generator and a standalone jump preview. Replace the Two Minds trait selector with a short collaboration record and a translated excerpt from the original Notion notes.
- Regenerate the project entry with `node tools/render-ai-game-design.mjs`.

### 2026-11-20 — Rework the Beyond Vibe Coding experiment notes

- Set the title and headings in the site's Gotham. Rewrite the three cases from the Notion handbook and pinned design notes, with a specific handoff or design decision in each case.
- Regenerate the project entry with `node tools/render-ai-game-design.mjs`.

### 2026-11-20 — Set the Beyond Vibe Coding research masthead

- List the June–August 2026 experimental period and the three games' Codex model, GPT-5.6 Sol (Medium), in the opening. Set the study in black and white with Instrument Serif headings, grayscale preview images, and more space between sections.
- Regenerate the project entry with `node tools/render-ai-game-design.mjs`.

### 2026-11-20 — Condense the Beyond Vibe Coding study

- Use one short design record for each game. Remove nested panels and set the title, method, experiments, and handbook on a shared paper surface. Keep the diagrams and expandable technical notes with their cases.
- Regenerate the project entry with `node tools/render-ai-game-design.mjs`.

### 2026-11-19 — Unify the Beyond Vibe Coding game index

- Restore the earlier violet and luminous yellow palette across the technical archive. Place the game frames in a full-width index within the opening sheet and repeat the case labels below. The frames stack into compact rows on phones.
- Regenerate the project entry with `node tools/render-ai-game-design.mjs`.

### 2026-11-19 — Restyle Beyond Vibe Coding as a technical archive

- Pair the cover and research question with a game-frame index. Use cobalt, cool aluminum, and slate across the evidence records, rule diagrams, and handbook. The Gran Turismo atlas informs the archive structure. Marathon's website and in-game UI inform the typography and control hierarchy.
- Regenerate the project entry with `node tools/render-ai-game-design.mjs`. The stylesheet and generated page own the presentation. The imported playables and timeline remain in their pinned builds.

### 2026-11-19 — Publish Beyond Vibe Coding

- Build the English project study from `tools/ai-game-design.html` with `node tools/render-ai-game-design.mjs`. Its source is the Notion page **游戏 Vibe Coding 说明书** (`391abc37-a86f-80a0-a16d-dfd0d0ba4935`, version read 2026-11-19), the supplied résumé, and the games' committed code and design records. The handbook entries adapt those materials. The plotted rule sketches illustrate the implementations at reduced scale.
- `node tools/import-ai-game-design.mjs [path to Vibe Coding for Games]` imports playables from pinned commits `cac95cb` (No Signal, Catwalk, and Catwalk's nine timeline builds) and `56e65d8` (Two Minds). The archive uses the original builds and excludes the original project menu. The Home links in No Signal and Catwalk return to the study. The shared HTML rewrite tools skip the imported builds.
- The game plates are captures of No Signal's first level, Catwalk's campaign route, and the False Water Curtain formation in Two Minds (source capture `docs/game3/audits/2026-09-09-false-water-curtain-formation.png` in `56e65d8`). The Projects cover combines the three captures. Update the directory with `node tools/render-projects.mjs`.

### 2026-11-29 — Integrate the Gran Turismo atlas with Projects navigation

- When importing a new release, retain the shared navigation and head assets from `tools/project-header.mjs` in the atlas HTML. Keep the opening controls below the overlay header and retain the shared cursor's action intent on map contact buttons. The atlas route participates in the shared header, cursor and icon checks.

### 2026-11-21 — Publish the Gran Turismo blockout outlines atlas

- Publish the eight webpage files from `Gran Turismo Website 2026-11-21 v4` at `/projects/gran-turismo/`. They match the `gran-turismo-sites-2026-11-21-blockout-outlines-deployment.tar` export for `archive/2026-11-21-atlas-blockout-outlines`.

### 2026-11-20 — Use the first Atlas frame on the Gran Turismo card

- Capture the Tavi Choice Atlas at scroll position zero with its original opening camera. Hide the Atlas text, gameplay link and scrollbars for the 1680 × 900 WebP export at quality 91. Replace `dist/projects/assets/gran-turismo-atlas-cover.webp` and regenerate the Projects directory.

### 2026-11-20 — Publish the Gran Turismo Tavi Choice atlas

- Publish the seven webpage files from `Gran Turismo Website 2026-11-20 v3` at `/projects/gran-turismo/`. The files match the `gran-turismo-sites-tavi-choice-deployment.tar` export for `archive/2026-11-20-atlas-tavi-choice` and add Tavi's choice to the opening flythrough.

### 2026-11-19 — Replace the standalone Gran Turismo atlas with v4

- Publish the supplied `Gran Turismo Website 2026-11-19 v4` folder byte-for-byte at `/projects/gran-turismo/`. This edition adds the interactive map history and its bundled milestone data.

### 2026-11-18 — Replace the standalone Gran Turismo atlas with v2

- Publish the supplied `Gran Turismo Website 2026-11-18 v2` folder byte-for-byte at `/projects/gran-turismo/`. This edition adds story captions and a YouTube player to the opening flythrough.

### 2026-11-17 — Use the World Tree as the Gran Turismo Projects cover

- Render `dist/projects/assets/gran-turismo-atlas-cover.webp` from the standalone Atlas at scroll position zero using its original models, sky and renderer. For the capture only, add 44 metres to the opening orbit radius passed to `orbitPoint`, keep the original opening azimuth, and aim 1 metre below the tree center. Capture the scene in Chrome at 1680 × 900 with scrollbars hidden and encode WebP at quality 88.
- Regenerate the directory with `node tools/render-projects.mjs`. The featured card combines the cover with two text lines and opens the atlas in a new tab.

### 2026-11-17 — Publish the standalone Gran Turismo World Atlas

- Copy the six original files from the supplied `Gran Turismo Website` folder directly into `dist/projects/gran-turismo/`. The folder is the publishable source. Shared page generators skip the atlas, and Git preserves its original bytes.
- Generate the Projects card link with `node tools/render-projects.mjs`. The card opens the atlas in a new tab, and the Gallery retains its separate Game Screenshots route.

### 2026-11-17 — Tighten the Wave preview arrangement

- Label the default photo view Wave. Bring its surrounding previews closer and vary their offsets, tilts and sizes while preserving the center print size and depth handoff.
- Regenerate with `node tools/render-gallery.mjs`. Run site validation and the Stills checks for repeatable photo positions, thumbnail visibility and the lead-print handoff.

### 2026-11-17 — Spread the Polaroid prints across a 3D wave

- Keep the center print's size and spread smaller neighbors to either side along a dipping and rising path. Maintain space between the two lead prints at the depth handoff. Edge thumbnails remain readable and open the same viewer.
- Regenerate with `node tools/render-gallery.mjs`. Run site validation and the Stills browser checks for thumbnail visibility, handoff clearance and full center prints.

### 2026-11-17 — Bring the central Polaroid print forward in 3D

- Compress vertical spacing and rotate the photos around the helix as scrolling brings them toward the front. The center print faces the reader while adjacent prints turn away and recede. Keyboard focus brings its target to the front, and reduced motion keeps the prints forward-facing.
- Enlarge portrait prints in the spiral and reserve taller portrait rows in Index. Regenerate with `node tools/render-gallery.mjs`. Verify centered print geometry, click targets, portraits and reduced motion in Chrome.

### 2026-11-17 — Align Polaroid Index photos and animate the tighter spiral

- Size Index previews from their frames so the responsive source resolution cannot change their display size. Preserve each image's aspect ratio.
- Tighten the helix and let it turn with native scrolling. Keep projected print widths consistent through depth changes and hold the helix angle fixed for reduced motion.
- Regenerate with `node tools/render-gallery.mjs`. Check the wide Index with small previews, the Spiral geometry and reduced motion in Chrome, and run `node tools/validate-site.mjs`.

### 2026-11-17 — Replace the Polaroid exhibition photographs and open up the spiral

- Import the 17 photographs supplied in the local `New Folder` on November 17, 2026. `tools/polaroid-exhibition-photos.json` records their modification times and order. The Gallery page renders that order in Spiral, Index and the viewer.
- Keep the original files under `dist/gallery/assets/polaroid-exhibition/`. Run `python tools/prepare-gallery-images.py` and `node tools/render-gallery.mjs` to regenerate responsive images and the page.
- The spiral uses larger prints and more vertical space between them. Verify with `node tools/test-stills.mjs`, `node tools/test-gallery-image-optimization.mjs` and the Chrome checks in `tools/STILLS-QA.md`.

### 2026-11-12 — Give the VR collection three illustrated settings

- Replace the A3 role diagram with a low-poly forest camp and give the earlier chapters a home garage and auto parts store. The three covers use distinct palettes, native color emoji and short on-entry motion.
- Regenerate with `node tools/render-vr.mjs` and verify site, icon and VR source parity. The browser suite covers the covers, responsive chapter links, reduced motion, original interaction studies, video and document links.

### 2026-11-09 — Sync Artificial Dome text and simplify the Figures footer

- Import only Notion Fig. 008's title, description and design perspective, retaining a dated source snapshot. Preserve the approved blue artwork byte-for-byte in a text-revised independent edition; regenerate catalogue labels and dialog copy.
- Remove the requested credit/date paragraphs from the footer and left-align the existing visual reference. Check source-copy parity, immutable payloads, site/icon/cursor validation and rendered footer/dialog behavior.

### 2026-11-09 — Give the Figures Projects card a typography cover

- Replace its wide placeholder layout with a compact card: three stacked titles in the Figures cover typography, then its pronunciation and dictionary definition. Share the exact dictionary copy between the two renderers through `tools/figures-cover.mjs`; preserve the standalone cover output and native card navigation.
- Regenerate Projects and Figures with their renderers; verify site, archive, icon/cursor checks, responsive title fit and keyboard/native-link behavior before publishing.

### 2026-11-09 — Share the approved Figures curved sky with Projects

- Apply the approved FIG. 008 concave blue surface to the Projects homepage; `tools/render-projects-sky.mjs` verifies the immutable edition payload SHA-256 values and copies its desktop/phone SVGs byte-for-byte to `dist/projects/assets/blue-concave-sky.svg` and `blue-concave-sky-mobile.svg`.
- Use a fixed, non-interactive negative-layer pseudo-element within the body's isolated stacking context, select the phone image for portrait viewports at 600px and below, hide it for forced colors and print, and preserve the shared Header, cards and interactions; before publication, verify asset parity, renderer idempotence, site/archive/icon/cursor checks and responsive background/overlay behavior, recording actual results in the commit.

### 2026-11-09 — Give the Figures blue sky a shallow inward curve

- Update FIG. 008, stable source ID 010, to a flattened concave blue surface with regular white light points, retaining “Inspired by 德国地铁站。” The native SVG projection places the center farther away and the sides closer, with independently sampled desktop and phone versions and a matching catalogue plate.
- `tools/render-figures-sky.mjs` owns the reproducible assets and the new `2026-11-09-concave-sky` edition. Keep the original flat edition, all previous payloads and the Projects directory background intact. Regenerate the catalogue with `node tools/render-figures-of-speech.mjs`.
- Site, immutable archive/dependency closure, icon and cursor checks pass; the sky generator produces byte-identical output. Strict route audit reports zero findings. Real-browser desktop and 390px phone checks confirm the blue arc, loaded SVGs, catalogue/dialog/new-page routes, Escape/Close focus restoration and preview iframe cleanup. The official DESIGN.md linter could not run because this environment has no `npx` command.

### 2026-11-09 — Add 蓝色星空 to Figures of Speech

- Add FIG. 008 with the user's title and “Inspired by 德国地铁站。” Preserve the Projects blue/white light grid in a static independent edition with a hashed manifest and native SVG plate; keep prior editions intact.
- Regenerate the index/browser catalogue and update the eight-study verification. Archive hashes/dependency closure, dated source record, site/icon/cursor checks and local browser dialog/preview verification pass.

### 2026-11-09 — Make Pages retries select one unambiguous artifact

- The `c10de37` run passed all validation and upload steps but timed out after ten minutes in Pages `syncing_files`. Retrying its deploy job produced two default-named `github-pages` artifacts and failed metadata selection.
- Give each run attempt a unique artifact name and use the same job-level value for upload/deploy in both publishing workflows. Preserve permissions, concurrency, content and the black/white card design. Check upload/deploy name pairing, distinct retry names and the static site before publishing the fix; GitHub Actions validates the workflow syntax when it starts.

### 2026-11-09 — Use black and white station-sign cards in Projects

- Translate the user's latest reference into explicit white/black card variants and a wider horizontal Figures card, with narrow-screen stacking and the same seven project destinations. Retain the blue ceiling, project imagery and existing interactions; Polaroid's script becomes black on white.
- Use palette-local hover/focus/preference states and synchronize the generated stylesheet revision. Normalize Header line endings before its strict preservation assertion so Windows Git checkouts render reliably. Site/icon/cursor checks, CRLF/idempotence, strict audit, contrast and responsive/navigation checks pass; see `design-qa.md`.

### 2026-11-09 — Give the Projects homepage a blue ceiling background

- Apply a route-local deep-blue canvas and restrained, regular white light points inspired by the user's station photograph. Keep the Header, project cards, links and interactions intact; synchronize browser theme metadata and the CSS revision.
- Use static CSS without new assets or runtime work, with plain forced-colors/print fallbacks. Required site/icon/cursor checks, renderer idempotence, strict design audit and desktop/phone browser checks pass; see `design-qa.md`.

### 2026-11-09 — Extend the unlisted halftone experiment into five motion studies

- Add independently addressable Exposure, Lunar, Botanical, Shoal and Tide animations plus an unlisted collection under `halftone-bloom/studies/`. Only the original Bloom page links to the collection; the public Figures catalogue and editions remain unchanged.
- Reuse the existing self-portrait without changing its bytes. Four other scenes are deterministic native Canvas artwork. Shared white-square dithering, replay, pause, native timeline, density/speed, preference fallbacks and interruption cleanup belong to the new study runtime.
- Regenerate with `node tools/render-halftone-studies.mjs`; run the new studies checks, original Bloom checks and existing site/archive/cursor/icon gates. Browser evidence and verification limits are recorded in `tools/HALFTONE-STUDIES-QA.md`.

### 2026-11-09 — Add an unlisted Halftone Bloom motion study

- Add the independent `/projects/figures-of-speech/halftone-bloom/` experiment without changing the Figures of Speech catalogue, chronology, numbering or immutable editions. Its HTML, CSS and ES modules are maintained directly in `dist/`; no generation step is needed.
- Keep large white typography stationary while deterministic square pixels proliferate across a glyph-aware, organically varied grid. Include replay and density/size/speed controls, static reduced-motion behavior and a sleeping final frame.
- Run the experiment's model/lifecycle checks, required site validation and archive/cursor/icon checks. Real-browser coverage and actual outcomes are recorded in `tools/HALFTONE-BLOOM-QA.md`.

### 2026-11-04 — Tilt the Music Station preview toward the pointer

- Add two-axis pointer tilt to the existing device preview, using a fixed perspective stage and the shared interruptible spring controller. Keep the compact card layout and native navigation; return to rest on leave and retain static keyboard/touch/reduced-motion fallbacks.
- Reuse the original SVG without changing the device/detail page. Site/icon/cursor/Music Station checks, renderer idempotence, motion lifecycle/regression checks, strict design audit and real browser responsive/navigation checks pass; see `design-qa.md`.

### 2026-11-04 — Bring Polaroid's own title artwork into its card

- Release the Apple-only visual constraint in the Projects design context, keeping a shared browsing structure while allowing each project's own art direction.
- Add a named Polaroid theme that reuses the detail page's Great Vibes font and yellow title. Keep the color during hover/focus, reserve script ink clearance, and adapt it for forced colors/print. Site/icon/pointer checks, renderer idempotence, strict design audit, responsive inspection and keyboard navigation pass; see `design-qa.md`.

### 2026-11-04 — Add more stars and show the Music Station device

- Increase Gran Turismo's static starfield from 56 to 160 points, with 72 visible points on phones instead of 33. Keep the same three-layer pointer interaction and foreground image slot.
- Replace Music Station's placeholder with its existing `device.svg` reconstruction, using correct intrinsic dimensions and a contained presentation that keeps the complete device silhouette visible. Reuse the original SVG without changing its model or the detail page. Site/icon/pointer/Music Station checks and desktop/phone visual verification pass; see `design-qa.md`.

### 2026-11-04 — Reserve an image for every Projects card

- Keep Gran Turismo's starfield as its background and restore a separate 16:9 foreground image slot. Add image-above-copy slots to the five smaller cards, using an explicitly labelled neutral local SVG until real images are supplied.
- Each catalog record owns its `previewImage` path, so all six placeholders can be replaced independently. Preserve the Polaroid print, starfield runtime, copy, seven links and responsive column counts. Regenerate Projects and verify loaded images, reserved ratios, narrow layouts, keyboard/native navigation and star interaction over the foreground image.

### 2026-11-04 — Widen the landscape print rim and simplify Gran Turismo to stars

- Slightly increase Polaroid's top/side white rim to 9–14px and its bottom margin to 24–42px. Preserve its original photograph, development and reflection.
- Replace Gran Turismo's thumbnail window and fragment assembly with a full-card black starfield. Three deterministic, server-rendered layers respond to pointer position with different shallow shifts and a gentle brightness change. Static stars remain without JavaScript or motion; phones show fewer points. Remove the obsolete fragment runtime/styles and retain the thumbnail archive unchanged.
- Regenerate Projects, run site/icon/pointer/runtime checks, and inspect desktop, narrow, keyboard, pointer and navigation behavior. The latest evidence is recorded in `design-qa.md`.

### 2026-11-04 — Give the first two Projects cards their own interactions

- Present Polaroid's existing photograph as a paper print with reversible development and pointer-driven reflection/tilt. Tessellate the existing Gran Turismo thumbnail into twelve shallow image fragments that reassemble on hover, with a pointer-driven window perspective. Keep the same image bytes, copy, project destinations, Header, title-only intro and five smaller cards.
- `tools/render-projects.mjs` owns both static preview structures; `dist/projects/projects.css` and `projects.mjs` own their materials and one sleeping spring loop. Keyboard, touch, motion/contrast preferences, print, no-JS links and lifecycle cancellation retain complete static alternatives. No additional dependencies, image downloads, players or navigation interception.
- Verification: site, icon/renderer-idempotence and pointer checks; runtime state/mesh/lifecycle checks; desktop/phone comparison and real in-app browser pointer, keyboard and navigation checks. Scope and evidence are recorded in `design-qa.md`.

### 2026-11-04 — Prevent scheduled Gallery sync from cancelling Pages publication

- Separate the two workflows' cancellation groups and serialize their publishing jobs with a non-cancelling queue. A Gallery run that skips deployment must not cancel a validated website update.
- The Projects card commit `53cd033` passed its CI validation, but its deploy job was cancelled when the old shared `pages` group was taken by Gallery synchronization. That Gallery run had no configured Notion connection and skipped deployment. This fix republishes the existing, verified `dist/` without changing page content.

### 2026-11-04 — Redesign only the Projects homepage with Apple Design

- Retain the shared Header exactly. Replace the rest of `/projects/` with system typography, a clear content hierarchy, two stacked game preview cards, a quieter native-link directory and a new minimal footer. Put Gran Turismo directly below Polaroid of Yesterday.
- Reuse the existing optimized Polaroid screenshot and retain the supplied Gran Turismo video's public thumbnail locally with its source/hash. Add a bounded, interruptible press spring, reduced-motion/static fallbacks and responsive layouts without new dependencies.
- Regenerate with `node tools/render-projects.mjs`. Check Header parity at desktop/phone sizes, all seven destinations/order, keyboard/native links, narrow layout and press cancellation. No project detail or Gallery files are changed.

### 2026-11-03 — Add the supplied Gran Turismo video

- Embed `https://youtu.be/OFylHWSwYDY` in `/projects/gran-turismo/` using the YouTube privacy host, responsive dimensions, no autoplay and a direct Watch on YouTube fallback. Keep the rest of the page minimal.
- Regenerate with `node tools/render-gran-turismo.mjs`; validate exact video identity, local assets, responsive player geometry and working links.

### 2026-11-03 — Restore Selected and compact parallel Stills cards

- Preserve the independent CMS-selected feature at the top, then Photography, Stills and Film in that order. Put TIDA and Gran Turismo into equal left/right Stills cards using the Film image-above-caption pattern with smaller, contained images.
- Give Gran Turismo an explicit neutral SVG image placeholder. Retain both columns on phones and the unfilled project/detail pages. Original artwork, full exhibitions and existing viewer behavior remain intact.
- Verify category order, separate Selected placement, peer links, image sizing and responsive keyboard navigation; exact checks are recorded in the commit body.

### 2026-11-03 — Add Gran Turismo project and game screenshot pages

- Add the unfilled `/projects/gran-turismo/` page and Projects link. The shared header and title are the only page content; regenerate with `node tools/render-gran-turismo.mjs`.
- Make Gallery Stills a two-entry section: the existing Trauma-Induced Dissociative Amnesia exhibition and the new `/gallery/gran-turismo/` Game Screenshots page. Keep its empty content intentional and preserve it through ordinary `node tools/render-gallery.mjs` / Notion sync runs.
- Retain the full mixed Polaroid collection, original files and viewer. Reuse existing site/Gallery tokens and navigation. Verification is recorded in the commit body.

### 2026-11-03 — Refine portrait scale and Gallery image viewing

- Hyphenate Trauma-Induced in the exhibition title. Make portrait long edges match landscape short edges in Spiral and Index; remove Index category captions and their reserved spacing.
- Keep the actual Gallery masthead and working navigation inside the open viewer, with restoration on close. Group Close and its cross into one compact control. Decode capped images before one geometry-stable swap and prepare neighboring images, preserving late-load guards, original access and retry.
- Verify static site/collection/media checks and real Chrome across seven viewport shapes. Additional browser assertions measure portrait scales, caption-free Index, header preservation/navigation, grouped Close, and frame-by-frame geometry across Next/Previous. See `tools/STILLS-QA.md`.

### 2026-11-03 — Combine TIDA concept art and Polaroid screenshots

- Make `/gallery/trauma-induced-dissociative-amnesia/` the single Gallery exhibition, retaining its title and the shared article shell. Combine eleven current TIDA photographs, explicitly labeled Concept art, with all twenty in-game screenshots in a reproducible shuffled order shared by Spiral, Index and the original Stills viewer.
- Update Gallery navigation/counts and the Polaroid room's Gallery caption/destination; preserve old Stills query/hash bookmarks with a redirect. Keep source snapshots, original image bytes, native Original links and all responsive renditions unchanged. The shared generator includes future Notion changes without reinstating the prior split layout.
- Validate with the static Gallery/document/layout/media checks, project-room checks and `node tools/test-stills.mjs` (also added to Pages CI). Real Chrome checks cover seven viewport shapes, mixed image completeness, shell/footer, both modes, category-only viewer, keyboard/focus, reduced motion, offline/no-JS/error recovery and old-address redirects. Reproduction: `tools/STILLS-QA.md`.

### 2026-10-29 — Optimize all Gallery photographs with a 3000px viewer limit

- Preserve all 163 source files and generate 547 responsive size variants (539 distinct WebP files), covering Gallery covers/articles and the linked twenty-photo Stills collection. Use quality 92, natural proportions, embedded color profiles, no enlargement and a user-selected 3000px maximum long edge.
- Reuse shared responsive attributes throughout all 14 Gallery/Stills pages. Load capped high-resolution copies on opening the viewer; retain native Original links and remove Stills' automatic uncapped-original fetch. Source CMS text, photo order, captions, original bytes and frozen editions are unchanged.
- Notion sync prepares new image copies before rendering; its workflow installs pinned Pillow. New static checks verify every source hash, encoded dimensions, coverage and cap. Browser comparisons show phone Gallery-home images decreasing from 3,130,804 to 1,616,760 bytes after browsing all thirteen images (48.4%); sampled article/Stills reductions range from 21.6% to 54.5%. These are transfer-size results, not promised loading-time speedups.
- Verification/reproduction and detailed request measurements: `tools/GALLERY-IMAGES-QA.md`.
### 2026-10-29 — Resize the portrait and prevent emoji link arrows

- Resize only the homepage display portrait to the user-requested 3000×2000 using Lanczos and quality-95 WebP (318,602 bytes); retain the full original. Synchronize intrinsic dimensions, cache revision, manifest and checks. Cars still load on arrival and the four film previews retain their existing optimization.
- Replace all 27 emoji-capable north-east arrows across five maintained live pages with one color-inheriting inline SVG, including all six Projects rows. Extend every maintained page renderer and the future Cursor lab template; preserve historical frozen payloads and native link behavior.
- Mobile browser geometry/screenshot checks cover Projects, Polaroid, Music Station (including open native details/viewer), Battlefront and VR. Static checks cover all 23 maintained pages and renderer idempotence; the new icon regression is included in Pages validation.

### 2026-10-29 — Lightly compress the full-resolution portrait

- Following the user's latest request, serve a quality-95 WebP portrait at the complete 6000×4000 resolution, without cropping or resizing. Its size falls from 2,551,590 to 1,908,962 bytes (25.2%); the original JPEG remains unchanged and hash-verified.
- Extend the existing home asset generator and manifest with separate portrait provenance. Enlarged face-detail comparison found no obvious detail/color change. The four Filmmaker previews and eager car initialization remain intact.
- Update current design guidance, media validation and desktop/phone/4K browser checks to protect full portrait resolution and the existing interactions.

### 2026-10-28 — Keep full portrait quality and load cars on arrival

- Following the user's clarification, restore the full original 6000×4000 portrait and the original arrival-time motorsport/Three.js import and scene initialization. Keep responsive quality-90 compression only for the four Filmmaker photographs.
- Remove the now-unused portrait WebP derivatives and lazy car loader; Git retains the prior experiment. Asset generation and media budgets now apply exclusively to the film photos, and browser checks verify the original portrait plus initial 3D requests.
- Supersedes the portrait and car-loading changes below. Current request measurements and applicable validation are documented in `tools/HOME-PERFORMANCE-QA.md`.

### 2026-10-28 — Reduce homepage media and defer the car scene

- Preserve all original photographs; generate color-profile-preserving quality-90 WebP previews with `tools/prepare-home-assets.py`. Responsive Filmmaker images use 480/960/1920px alternatives and the portrait uses 480/960px, with explicit image priorities and SHA-256 provenance in `tools/home-assets.json`.
- Defer the existing motorsport/Three.js graph and scene construction until the first car interaction. Preserve queued cold clicks, cancellation, resize/input state and native fallback on request failure; leave immutable archived editions untouched.
- Real Chrome cold-load checks measured homepage image payloads of 369,228 bytes on desktop 2×, 135,916 bytes on phone 3× and 1,082,872 bytes on 4K 2×, versus 26,090,075 original image bytes. These measure transfer size, not a promised wall-clock speedup. Reproduction and verification are in `tools/HOME-PERFORMANCE-QA.md`.

### 2026-10-28 — Publish the directional Adaptive Cursor edition

- FIG. 009 now opens `2026-10-28-cursor-axis`, pinned to verified source `8c39410`. The new thumbnail shows the four-way Drag glyph while retaining the six-form layout; Range uses its separate directional glyph in the demo. Older editions remain immutable.
- Updated catalogue revisions, 27 actual source records and browser assertions: glyphs differ while capsule geometry, inversion and contraction remain equal. The X/Y Drag mechanism and native Range/Text behavior are retained.
- Passed all 16 Pages Node checks, 102 hashes across seven editions, cursor profile verifiers, six exhibit browser groups, global/home regressions and strict dist audit with zero findings. Latest verification profile: `--cursor-axis`.

### 2026-10-28 — Distinguish free-drag and slider directions

- Free draggable objects use four-way arrows; range/semantic sliders use two-way arrows along their declared or rendered axis, including vertical writing modes. Both retain the existing capsule geometry, inversion and held contraction.
- Verified all 16 Pages Node checks, 22 live routes plus future fixture / eleven final browser groups and nine homepage groups. Actual Music device/ranges and a real vertical range verify glyph priority, direction, movement/value changes and capture. Revision: `20261028-drag-axis`.

### 2026-10-28 — Refresh the Adaptive Cursor exhibit

- FIG. 009 now uses `2026-10-28-cursor-text`, pinned to verified type-scaling source `24b4a58`, while every earlier edition remains immutable. The new thumbnail puts dot/action circle/text on top and the three link/zoom/drag capsules below.
- Drag now moves freely on X/Y with four-direction keys and Home-to-center. Range retains one-axis native adjustment; both share identical hover/held cursor forms. The Text field uses the actual font-aware bar with native editing.
- Regenerate or verify with `node tools/freeze-figures-edition.mjs --cursor-text`; `node tools/test-cursor-lab-browser.cjs --write-thumbnail` captures the actual plate. Updated catalogue revisions, source records and generated metadata.
- Passed all 16 Pages Node checks, 94 hashes across six editions / 26 source dates, six exhibit browser groups (actual iframe, desktop, narrow, reduced motion and focus teardown), global pointer/home regressions and strict dist audit with zero findings.

### 2026-10-28 — Scale text bars with rendered type

- Text bars now use max(24px, 1.1 × actual rendered font size), with no maximum. Mixed-size text nodes and editor fields supply their own metrics; active selection keeps its starting height.
- Verified all 16 Pages Node checks, 22 live routes plus future fixture / eleven browser groups, nine homepage groups, 10/72/112px type, nested mixed-size text and live size changes. Script revision: `20261028-type-scale`.

### 2026-10-28 — Add a low-priority text/editor cursor bar

- Added a thin inverted 2×24px bar over rendered text, text-like inputs, textarea and contenteditable. Links, previews, buttons and drag intents retain their existing higher hover priority, including nested text-styled links.
- Use native caret hit testing plus text-fragment rectangles to exclude empty padding and support wrapped text. Keep a stable bar during native selection; preserve browser focus, caret, typing, input replacement and multiline editing. Native pickers, YouTube and immutable editions retain ownership.
- Passed all 16 Pages Node checks, 22 live routes plus future fixture / eleven browser groups, nine homepage groups, frozen payload hashes and strict dist audit with zero findings. Scripts use `20261028-text`; styles remain `20261028-feather`.

### 2026-10-28 — Add the adaptive cursor as an archived object

- Added FIG. 009 with a white six-form thumbnail, five actual Git milestones and immediate access to eight working interaction mechanisms on one screen. The demo reuses the current cursor's real geometry, inversion, springs, shadow and semantic intent handling.
- Preserved eight payloads in `2026-10-28-cursor`, pinned to `bb2bac9`. The copied controller explicitly opts into its dedicated archive frame; the live site's iframe exclusion is untouched. Every earlier edition remains intact. Generate/verify with `node tools/freeze-figures-edition.mjs --cursor`, then regenerate the catalogue normally.
- Archive validation covers eight studies, 86 hashes across five editions, all local dependencies and 24 source dates. Site/shared-cursor checks and native desktop/narrow interaction verification are recorded in `tools/FIGURES-OF-SPEECH-QA.md`.

### 2026-10-28 — Smooth homepage shadow falloff beyond its measured bounds

- Removed rectangular overflow/paint clipping from the decorative attraction layer. The gray shadow now fades through a multi-stop elliptical alpha mask on a child expanded 32px horizontally / 24px vertically, then receives a 10px blur on its parent so the feathered tail remains visible.
- Retained 15% peak ink, native 10px hit padding, word geometry, local hotspot, action circle and all pointer behavior. Only stylesheet revisions changed to `20261028-feather`; script revisions remain `20261028-circles`.
- Passed all 16 Pages Node checks, 22 live routes plus future fixture / ten browser groups, nine homepage groups, immutable hashes and strict dist audit with zero findings. Controlled before/after screenshots and pixel profiles confirm a faint tail outside the previously clipped boundary; see `tools/SITE-CURSOR-QA.md`.

### 2026-10-28 — Simplify actions to circles and adapt range sliders

- Replaced ordinary action/homepage identity capsules and their center dot with a plain 26px inverted circle. Kept existing arrow/magnifier/drag presentations and separate word attraction.
- Recognize range inputs and semantic sliders as global drag intents, including Music Station's `ew-resize` fallback. Native range presses show the active drag state without taking capture or changing input events/value/keyboard handling.
- Extended actual Music slider and unknown future-page browser checks; synchronized revision `20261028-circles` and current design/integration records.
- Verified all 16 Pages Node checks, 22 live routes plus the unknown future route / ten browser groups, nine homepage groups, actual Music slider value changes/outside release/keyboard adjustment, all immutable hashes and strict dist audit with zero findings.

### 2026-10-28 — Unify foreground capsules and simplify action/drag cues

- Replaced the rejected hand drawings with a small action dot and a thin bidirectional drag arrow. Actual dragging contracts the arrow and capsule while retaining the existing component's capture/lifecycle ownership.
- Homepage identities now use the same 34×26px inverted foreground capsule as every other action. Moved the accepted gray word shadow/hotspot into a separate background attraction layer, sharing one RAF with the cursor; removed the standalone homepage hand icon.
- Updated the integration/design contract and browser checks to verify rendered capsule surfaces on homepage, modal buttons and both Music drag states, in addition to existing global/future-route coverage. Shared revision: `20261028-unified`.
- Verified all 16 Pages Node checks, 22 live routes plus the unknown future-route fixture / ten browser groups, all nine homepage groups, unchanged immutable hashes, renderer idempotence and a strict dist audit with zero findings. Pixel comparison samples active dragging over stable dark paper rather than the animated room.

### 2026-10-28 — Make cursor intents global and add action/drag gestures

- Replaced Gallery-specific photo matching with one shared semantic/CSS intent resolver. Projects image previews, document sheets, future image links, native actions and dynamically inserted controls use the same capability rules. The contract is `tools/CURSOR-CONTRACT.md`.
- Added pointing-finger action capsules and homepage tap hints. Existing grab/grabbing styles now produce open/closed-hand capsules, observing actual capture and native drag lifecycle without changing component behavior. Device movement, out-of-bounds dragging, release/cancel recovery and 404 grabs are exercised.
- Passed all 16 Pages Node checks, 22 live routes plus an unknown future-route fixture / ten browser groups, nine homepage groups, pixel contrast checks, immutable hashes and strict dist audit. Evidence and reproduction are in `tools/SITE-CURSOR-QA.md`; shared revision is `20261028-intents`.

### 2026-10-28 — Widen and feather the homepage shadow

- Widened the identity shadow's elliptical footprint and softened its perimeter with 6px blur and 20px vertical feathering. Kept the 15% gray weight, moving hotspot and native interaction region.
- Updated shared asset revisions and design context. Site validation, all Pages checks, existing shadow/hotspot pixel assertions, 22-route/eight-group browser coverage and nine homepage groups passed; visual evidence is in `wide-shadow-site/` and `wide-shadow-home/` in the task visualization directory.

### 2026-10-28 — Match photo capsules and restore homepage inversion

- Corrected photo detail feedback to use the exact navigation capsule (34×26px, 13px radius, 88% fill), replacing only its arrow with a compact magnifier. Both states share one geometry definition and press feedback.
- Restored difference blending to homepage free pointers and contact links. Only identity attraction uses normal compositing below the lettering. A visible 15% gray elliptical shadow stays anchored to the word while an 18px pale hotspot follows the pointer; the shape retains no rectangular fill or outline.
- Synchronized asset revisions and made include detection tolerant of Windows line endings. The full Pages check sequence, eight browser groups across 22 live routes, nine homepage groups, source parity and strict audit passed. Pixel assertions verify actual shadow/hotspot visibility and brightened Résumé text beneath the capsule; evidence is in `tools/SITE-CURSOR-QA.md`.

### 2026-10-28 — Distinguish photo viewing and soften identity attraction

- Added a fine-line magnifier for Gallery editorial/index photo details and Stills image entries. Covers that navigate to a project keep the arrow capsule; native viewer behavior and fallback image links remain intact.
- At the user's selected follow-up direction, replaced the homepage's gray rectangle/outline with borderless soft light: no rectangular fill or edge, a localized 4.5% ink glow and a pointer-following white hotspot. Identity text and the real 10px hit region retain their geometry.
- Bumped shared asset revisions and synchronized all live templates/output; no camera or frozen-edition payload changed. Site/coverage/Gallery/Stills/source-parity checks, 22-route/seven-group browser QA, nine homepage groups and strict design audit passed. Current evidence and reproduction are recorded in `tools/SITE-CURSOR-QA.md`.

### 2026-10-27 — Extend the adaptive pointer across live pages

- Promoted the homepage implementation to shared site assets and connected 22 live pages. The white difference-blended dot/capsule reads pale on dark backgrounds and dark on light backgrounds. Homepage identity frames retain their accepted treatment.
- Preserved the live SX-70 camera document, all immutable editions, embedded experiments and native drag/zoom/editing/media controls. The shared pointer follows native modal top-layer ownership and releases to iframes without overriding keyboard or touch.
- `tools/site-cursor.mjs` supplies canonical includes to Gallery, Stills and shared project-header generation. Run `node tools/render-site-cursor.mjs` for direct pages; `node tools/test-site-cursor.mjs` enforces coverage/exclusions in Pages validation. Existing generators remain idempotent and preserve source/render parity.
- Passed the full Pages validation sequence, Gallery/Stills/entrance checks, strict dist audit, real Chrome coverage of all 22 routes and the original nine homepage browser groups. Actual pixel contrast, modal/native controls and camera exclusion evidence are recorded in `tools/SITE-CURSOR-QA.md`.

### 2026-10-27 — Add the adaptive homepage pointer

- Added a fine-pointer dot that morphs into complete identity frames, using real 10px native hit regions and a moving interior light. Contact-card links use an arrow capsule with press feedback. Existing scene inks adapt the pointer to the dark car preview.
- Kept the enhancement homepage-only and isolated from existing controllers and immutable archive editions. Keyboard, touch, reduced motion, forced colors and failed module loads retain native operation; idle and page lifecycle cleanup stop the cursor loop.
- Site/home/card/entrance/motor/archive checks and strict dist audit passed. Actual Chrome interaction and screenshot coverage, including 390px mouse/touch and navigation/Back, are recorded in `tools/HOME-CURSOR-QA.md` and reproducible with `tools/test-home-cursor-browser.cjs`.

### 2026-10-27 — Make the complete Gallery logo much smaller

- At the user's follow-up request, scaled the entire archived Gallery logo to 40% of its previous size throughout the animation, including its mark, lettering and white clearance. Updated the thumbnail to match.
- Added the six-payload `2026-10-27-gallery-small` edition while preserving every earlier edition. Verify it with `node tools/freeze-figures-edition.mjs --gallery-small`. Archive checks now cover all four editions, including superseded ones, and 78 payload hashes.

### 2026-10-27 — Refine catalogue plates and restore the native Gallery wordmark treatment

- Re-rendered the preserved SX-70 model as a larger, clearer 960×840 plate. Re-captured Personal Card with its real hover reflection and updated the Gallery thumbnail to show the native white clearance. Prior thumbnails remain in the archive.
- Corrected the Gallery isolation's missing white oval, traced mark/title reveal and oversized final logo. A new six-payload `2026-10-27-gallery` edition preserves this correction without rewriting either earlier edition or changing the live entrance. Its destination follows the actual Gallery masthead's type and spacing, centered without page context.
- Regenerate the index with `node tools/render-figures-of-speech.mjs`; freeze/verify the new edition with `node tools/freeze-figures-edition.mjs --gallery`. Archive validation now checks 72 payload hashes in three editions. Verification evidence is in `tools/FIGURES-OF-SPEECH-QA.md`.

### 2026-10-27 — Archive the Polaroid document camera

- Added FIG. 008, Polaroid Camera, to Figures of Speech with a white isolated-object thumbnail, the original 2026-09-22 development records and immediate interactive playback.
- Preserved the native SX-70 model, folding, viewfinder, page capture and physical print ejection in the separate `2026-10-27-sx70` edition pinned to `1de028b`. Its 9 hashed payloads include the local capture library/license and a small test-subject photo. The original 57-file edition and live GDD camera remain unchanged.
- Regenerate the catalogue with `node tools/render-figures-of-speech.mjs`; verify both editions with the freezer's default mode and `--camera`. Archive checks now cover seven studies, 66 hashes and 19 Git dates. Camera regressions run on both the production controller and preserved controller (`node tools/test-camera.mjs --archive`), including toolbar input isolation and coarse-pointer controls. Browser evidence is recorded in `tools/FIGURES-OF-SPEECH-QA.md`.

### 2026-10-27 — Isolate and preserve the Figures of Speech experiments

- Merged Game Designer and its entrance into one study, kept the two film/gallery studies separate, and moved Figures of Speech immediately below Polaroid of Yesterday.
- Replaced live homepage/404 embeds with six independent experiments on white pages. The dialog starts its component automatically; Open in New Page points to the same preserved component. New thumbnails come from the isolated experiments; earlier captures remain unused as provenance.
- Added a 2026-10-27 edition with 57 hashed payload files pinned to source commit e6bb1c9. Code, fonts, photos, textures, résumé and vendor modules all resolve within the edition. Rendering the index never rewrites an edition. The freezer verifies existing editions; future changes require a new edition. Byte-preservation attributes prevent Windows line-ending conversion from invalidating its hashes.
- Verification: site and strengthened archive checks, frozen dependency closure/hashes, source/render parity, source regression checks and real desktop/narrow component interactions. Details are in `tools/FIGURES-OF-SPEECH-QA.md`.

### 2026-10-27 — Open the Figures of Speech design archive

- Added a Projects entry and a print-catalogue-inspired square grid of seven existing motion/interface studies, with original site thumbnails, locations, recorded dates, design commentary and a chronological view.
- Added opt-in current-version experiences using the existing homepage/404 implementations; closing or resetting retires the iframe. Homepage query links enter each real identity without changing normal arrivals.
- Editorial source and renderer: `tools/figures-of-speech.mjs` and `tools/render-figures-of-speech.mjs`; regenerate with `node tools/render-figures-of-speech.mjs`. Source records link to dated Git commits, with no claim of archived interactive playback. Validate with `node tools/test-figures-of-speech.mjs` and the homepage/transition checks as well as `node tools/validate-site.mjs`. Browser verification is recorded in `tools/FIGURES-OF-SPEECH-QA.md`.

### 2026-10-27 — Restore the previous second-shot height

- Reversed the 18cm camera trial at the user's request: second-shot height returns to 65cm desktop / 70cm phone. Camera source and its regression expectations match dc58115 exactly. Motor/home checks and site validation passed.

### 2026-10-27 — Lower the second-shot chase camera

- Lowered the solo MINI rear camera from 65cm desktop / 70cm phone to 18cm above the road. Existing following distances and upward targets retain the complete vehicle while strengthening the ground-level perspective.
- Motor/home regressions, site validation and strict dist audit passed. Chrome desktop and narrow viewport review covered the low view and the full second-shot movement; evidence is in `tools/MOTOR-RACE-QA.md`.

### 2026-10-25 — Trim the second and third shots again

- Shortened both middle street setups by another 0.4s: solo MINI rear is 1.4s and oblique city pair is 1.5s. Later setups move 0.8s earlier; full duration is 19.85s.
- Kept later choreography and the shared 4.6m road intact. Motor/home regressions, site validation and strict dist audit passed; native browser playback/restoration is recorded in `tools/MOTOR-RACE-QA.md`.

### 2026-10-25 — One narrow carriageway across street cameras

- Added one shared 2.3m road half-width for both city layouts and the dissolving exit. All street cameras now use the same 4.6m narrow two-car corridor, with matching building/lantern/bridge/kerb placement. Paving marks stay within its edges.
- The road keeps its width during the existing far-to-near dissolve instead of expanding into the larger abstract grid. Vehicle motion, cameras and the 20.65s edit retain their approved state.
- Motor/home checks, site validation and strict dist audit passed. Desktop and narrow browser evidence is recorded in `tools/MOTOR-RACE-QA.md`.

### 2026-10-25 — Smaller MINI lamps and a tighter city edit

- Reduced the complete MINI headlamp assemblies another 5%, preserving the earlier narrower oval proportions. Third-shot road width is now 4.6m; car centers move to ±1.05m, the camera stays within the corridor, and architecture/lanterns/kerbs/banners fit the tighter width.
- Shortened the second and third setups by 0.4s each, to 1.8s and 1.9s. The later choreography shifts earlier by 0.8s and full duration becomes 20.65s; boost, loop and flypast local timing remain intact.
- Passed motor/home lifecycle and state checks, site validation and strict dist audit. Actual desktop/narrow visual review and evidence are recorded in `tools/MOTOR-RACE-QA.md`.

### 2026-10-25 — Restore second-shot streets and add the front space pass

- Fixed stale instanced-mesh culling spheres: derive the original street bounds before recycling the hover, rather than letting the renderer cache a recycled layout. Long hover → second shot now restores both transforms and valid visibility. Narrow solo-rear framing also keeps the whole MINI in view.
- Return from the loop exterior camera about half a second earlier. At 19.8s, after both cars clear the final portal, directly cut to a fixed camera between the outgoing lanes. Z4 passes screen-left slightly before MINI passes screen-right. This shot contains only cars/stars and ends at 21.45s; the physical trajectories and 4.6s exhaust remain intact.
- Added lazy-renderer-bound reproduction, restored-frustum, phone rear-bounds, earlier-camera and actual front-to-behind flypast/side-order regressions. Passed home/motor/state, photo/game transition checks, site validation and strict dist audit. Browser evidence and limitations are recorded in `tools/MOTOR-RACE-QA.md`.

### 2026-10-25 — Endless street preview and a 360-degree grid loop

- Narrowed MINI headlamp assemblies by 9% and raised roof/glass/pillars about 3cm. Added camera-relative frontage/lamp/paving recycling for the continuously moving hover. Activation inherits live preview progress, hides the sentence and cuts to the next setup after one second.
- Added a C2 left/up approach, full 22m-radius vertical loop, laterally separated exit and open-star departure. Path frames remain continuous at vertical tangents; cars, portals and rails share the same loop and actual lane-distance motion. Exterior/portrait cameras reveal the entire stunt, with modest grid stroke/contrast support.
- Film timing is now 20.5s: the opening shortens by 1.2s and the final stunt extends by 4s; the exhaust remains 4.6s. Existing acceleration ramp is preserved before terminal cruise. Full playback returns to moving preview only when still hovered/focused.
- Extended infinite-preview bounds/restoration, exact click handoff/one-second cut, loop inversion/tangent/exit, complete-loop viewport coverage and determinism checks. Actual browser evidence, checks and limits are recorded in `tools/MOTOR-RACE-QA.md`. No new dependency or external production asset.

### 2026-10-25 — Separate hover preview from click playback and smooth the grid entry

- Hover/focus now stops inside the first setup at 2.18s. Click/Enter/Space starts the complete film and hides the sentence without changing layout; completion/Escape/failure restore it, with keyboard focus restoration. The first camera places both cars below/right of the native sentence. Movie/preview lifecycle regressions preserve one RAF and graphics/preference/background handling.
- Advanced grid/path/road/camera entry by about 0.5s. Replaced the straight temporary plane with curved strips, instanced paving and kerbs on the grid centerline; world-depth alpha dissolves far paving first. Anchored growing portals to the floor, removing floating bars in front of the cars.
- Integrated each offset lane's actual arc distance, so inner lines naturally gain progress at equal road speed. Softened MINI's delayed acceleration slightly and reduced unrelated pace oscillations. Extended route inversion, constant road speed, lane advantage, first-shot text clearance and portal anchoring checks.
- Updated design/QA records; browser evidence and actual validation are in `tools/MOTOR-RACE-QA.md`. No added dependency or external production asset.

### 2026-10-25 — Bend the star-grid chase and refine both rear identities

- Replaced the final locked pace with integrated out-of-phase driver corrections; retained the causal Z4/MINI ignition delay and continuous final join. Added one shared curved/banked 3D path for vehicles, portals, instanced rail segments and a gradually rising right-quarter camera. The third city camera is now oblique.
- The temporary road fades from 11.65 to 13.35s using its normal/depth alpha before hiding; stars appear underneath and the grid has no replacement street lamps. Deepened graphite to `#222226` and strengthened the white star field. Scenery shutter now uses the analytic earlier camera including curvature/orbit, with no frame history.
- Inspected official MINI Union Jack and BMW E85 rear photos. Added mirrored half-flag tail bars, rear badge/handle/wiper/bumper details; rebuilt E85 circular lamp chambers, trunk seam, central brake strip and recessed plate. Reference links and actual checks are in `tools/MOTOR-RACE-QA.md`.
- Extended derivative, changing-gap, path alignment, ground removal, absent-lamp, rising-camera, viewport visibility and out-of-order determinism checks. Updated design context; no new package or external production asset.

### 2026-10-25 — Five graphite line-art shots with classic lanterns

- Retained the front MINI lead, made the second camera a solo MINI rear view, changed the third to overhead and joined the 4.6s exhaust shot continuously into a new line-art Grid Tunnel. Total playback remains 17.7s. All active setups use sampled graphite `#3d3d41`, pale contours and amber light; removed the old colored/space rendering branches from the active race module.
- Lowered bodywork/cabins/trim by 6% around the axle while preserving round, thick tires. MINI responds 0.45s after Z4 boost, with a delayed tracking camera and bounded lead. Added a procedural classic lantern kit, depth-masked amber pass and shared rigid flight anchors so posts/glass/frames scatter together with buildings.
- Added recycled roadway, portals and lamp rows using Scenario analytic phase helpers. The far-first grid reveal shares camera, travel, scenery flight and vehicle state through the final join. Added timing/derivative, screen-space formation, join continuity, road coverage, rigid lamp flight/reset and deterministic reveal checks. Design/browser evidence is recorded in `tools/MOTOR-RACE-QA.md`.
- Required checks: motor, home lifecycle/state, photo/game entrances, site validation and strict dist design audit, accompanied by native homepage interactions and desktop/narrow browser review. No new dependency or external production asset.

### 2026-10-25 — Round and refine the F56 / E85 models from vehicle references

- Rebuilt the body profiles and swept end caps with continuous curvature, gentler wing transitions and E85 flank concavity. Rounded glass/trim panels and projected door/bonnet seams replace sharp polygons or floating lines. Lowered the shell and moved wheel centers inward while preserving physical tire thickness and detailed wheel construction.
- MINI gains the wider rounded grille, restrained inset oval lamps, round fogs, smoother scoop and hatch details. The standard E85 gains wider rounded kidneys, swept projector lenses, round fogs and one broad lower inlet; removed the exaggerated side slots. Fine MINI honeycomb is retained as a single lattice in the colored pass and omitted from abstract contours to prevent noise.
- Referenced period MINI/BMW launch pages and inspected front-quarter photographs; links, browser evidence and limitations are recorded in `tools/MOTOR-RACE-QA.md`. Extended model bounds/feature/fillet tests. The seven-shot edit, 17.7s timing, acceleration and native homepage controller remain.

### 2026-10-25 — Add two seconds to the exhaust shot

- Extended exhaust from 2.6 to 4.6 seconds (8.5–13.1s); tracking shifts to 13.1–15.3s and the finale to 15.3–17.7s. The seven-shot order, cameras, brief backfire windows and slow architectural drift remain.
- Extended the circuit's same Gothic/Renaissance kit to 44 block slots / 80 frontages, with road, kerbs and cobbles through z=280, so the longer integrated boost stays within the built environment. Lane architecture remains unchanged. Added roadway/frontage coverage regression across the entire boost segment.
- Reject outside-frame contour echo samples to avoid a clamped border smear exposed by the new narrow-screen tail. Motor/home/state, entrance regressions, site validation, strict audit and actual tail/cut browser checks pass; evidence is in `tools/MOTOR-RACE-QA.md`.

### 2026-10-25 — Confirmed seven-shot line-art edit and slower architectural drift

- Followed the user's confirmed shot map: removed cosmic arc and Warp Stars, retained Grid Tunnel, and shortened playback from 21s to 15.7s without stretching retained shots. The opening now looks back at the leading MINI and following Z4; the second rear camera and remaining established street angles are preserved.
- Applied the approved unfilled contour / solid ink / starry-sky finish to all six street setups, including the high circuit and final two shots. Scoped phone reframing to the front opening and exhaust so the new style does not overwrite other cameras.
- Slowed architectural lift, lateral acceleration and rotation, added a gentle launch, extended the wave's early reach and widened depth-wise scatter. At local 2.55s, mean upward speed drops from 19.38 to 7.67 model units/s, while depth displacement spread grows from 8.99 to 37.53 units. All 6,041 pieces have begun moving by local 1.2s. Vehicle acceleration and deterministic restoration remain.
- Updated timeline, shot-order, front-leader, style-scope and motion-bound regressions. Actual browser review and evidence are in `tools/MOTOR-RACE-QA.md`.

### 2026-10-25 — Starlit following opening and architectural boost shock wave

- Replaced the solo opening with two naturally spaced following cars, using the exhaust shot's unfilled contour / solid ground / starry-sky finish. Added a higher rear phone crop so both vehicles remain visible. Native homepage wording, geometry, preview controls and skew are unchanged.
- Increased early Z4 acceleration from 8 to 18m/s², with a shorter acceleration window and 16.2m/s extra terminal speed. Retained integrated position/velocity continuity into the following camera; offset the shared segment to keep travel inside the built road. Peripheral line echoes grow with the boost.
- After ignition, all 6,041 lane architectural instances, including walls, arches, spires, domes and overhead passage, lift and spin out towards both sides of the sky. Seeded analytic transforms preserve instancing, avoid a physics loop and restore exactly on restart/cut. Extended motion/restoration tests; actual browser evidence and checks are in `tools/MOTOR-RACE-QA.md`.

### 2026-10-25 — Gothic and Renaissance architecture across every street

- Replaced the shared timber-house kit in both narrow-lane and city-circuit layouts with Gothic cathedrals/chapels/halls and Renaissance palazzi/domed churches. All six street shots inherit the replacement. Each layout has 54 facades with six twin-tower cathedrals and recurring ecclesiastical landmarks on both sides.
- Added cached, instanced pointed/round arch mouldings, rose tracery, buttresses/spires, rustication, classical columns, pediments, balustrades and ribbed dome assemblies. Preserved road width, bridge clearance, circuit furniture, camera cuts, car models/physics, palettes, shutter, line-art sky and space shots. Native identity buttons now inherit the existing text contour for readability against bright facades.
- Extended the motor regression to check style/landmark coverage on both sides, non-overlapping frontage plots, actual geometry motifs, and the driving corridor against every architectural instance's bounds. Browser review and limitations are in `tools/MOTOR-RACE-QA.md`.

### 2026-10-25 — Brighter Grid tails and stars above the line-drawn street

- Raised the four Grid strokes' brightness and eased their taper; history grows from 0.14s to 0.19s (about 3.4m), retaining thin geometry and camera-safe placement.
- Added stable directional stars and a few glints to the empty sky of the line-drawn exhaust shot. Depth/vehicle masks protect the drawing and flat surface interiors. Cameras, car motion, flame timing and all other setups retain their previous behavior. Browser evidence and actual checks are recorded in `tools/MOTOR-RACE-QA.md`.

### 2026-10-25 — Restrained Grid traces and a single line-drawn exhaust shot

- Limited visible changes to the two user-selected setups. Grid gains four short tapered rear strokes. The exhaust/acceleration shot becomes pale contour drawing over one solid dark background, with normal/depth occlusion and no material fills; its phone crop pulls back enough to show the flare. Desktop composition, vehicle progress/backfire and all shot boundaries are preserved.
- `home-motor-line.mjs` owns the scoped contour finish. Normal-pass visibility, fog, override material, layers and shadow-update state restore before other shots render. Added tests for exact style scope and short, attached, camera-safe Grid traces. Design/browser evidence and a pixel-identical unchanged-shot comparison live in `tools/MOTOR-RACE-QA.md`.

### 2026-10-25 — Integrate cosmic flight and causal acceleration

- Replaced the green abstract plate with a dual-car curved starfield flight inspired by the user's supplied Entergalactic stills. Added banked rear-attached cyan/magenta ribbons, sparks, a procedural galactic disc, common lighting/depth and a shared glow finish. Rebuilt Grid Tunnel as a curved chase and Warp Stars as a frontal sprint within the same 3D space, retaining the Scenario deterministic motion helpers.
- Added a low tracking cut after the exhaust shot; the 21-second nine-cut film retains the established city camera compositions. Backfire now begins a smooth Z4 acceleration with integrated displacement continuous through the camera cut. Parallel/following formations have differing instantaneous speeds. The city shutter follows the faster tracking camera correctly.
- Replaced red/ochre/green accents with cool blue/teal streets, preserved three street inks, and refined E85 swept lamp recesses/projectors, kidney details, lower intakes/splitter, deck lip and cockpit instruments. Native heading, hover/focus/pinning, skew, preferences and other entrances remain.
- Actual browser evidence, test coverage and limits are recorded in `tools/MOTOR-RACE-QA.md`. Run site, motor/home/state, photo/game entrance checks and the strict dist audit before committing. No additional dependency or external image/model asset.

### 2026-10-25 — Add racing speed, selective shutter and vehicles in hyperspace

- Preserved the eight compositions/cut timings and native 2D hover sentence. Increased street travel from 9m/s to a 30m/s average, with a small within-shot acceleration, faster wheel rotation, 72 peripheral speed streaks and a faster diagonal pass.
- Added a depth-reprojected, seventeen-sample centered shutter for scenery, with a separate sharp vehicle/depth composition. The blur mixes the existing three inks and has no prior-frame history. Reduced motion/final idle remove shutter displacement and moving streaks; the foreground vehicle canvas is only presented during its crossing shot.
- Grid Tunnel now contains a rear chase and Warp Stars a frontal two-car sprint. Grid flow is faster; 192 star streaks retain deterministic twelve-second closure and stop before crossing the camera. Buildings and roads remain absent from these two abstract shots.
- Refined the bodies with flatter decks/shoulders, smaller real-width rolling tires, non-bulging window frames, lower MINI roof and lower E85 windshield/roll hoops. Existing detailed rims, brakes, open cockpit, palettes, traditional city, natural formations and backfire remain.
- Validation and real-browser evidence/limits are recorded in `tools/MOTOR-RACE-QA.md`. Run site, motor/home/state, photo/game entrance checks and scoped strict design audit before committing. No changes to the Gallery/Projects entrance or portrait assets.

### 2026-10-25 — Restore the native 2D heading and recut the three-ink rally

- Restored Car Enthusiast hover/focus, its original skew and unchanged native sentence geometry. Removed the immersive modal, inert/hidden homepage behavior, 3D sentence module, glyph JSON and FontTools generator. Vehicle foreground pixels can cross the 2D heading without capturing input.
- Replaced rainbow facades with traditional half-timber/gabled European lanes and a separate urban circuit. Eight independent hard cuts use at most three inks each; pure Grid Tunnel and Warp Stars omit all cars, roads and buildings. Solo, following, parallel, diagonal and short exhaust-backfire setups replace forced alternating passes.
- Refined MINI cabin/headlights/grille and retained volumetric wheels and the detailed open E85. Three-ink rendering and cutout composition share one renderer. Scene performance limits are 1.5 DPR / 2.6M pixels and a 1024px shadow map.
- Run `node tools/test-motor-race.mjs`, `node tools/test-home.mjs`, `node tools/test-home-state.mjs`, `node tools/test-photo-transition.mjs`, `node tools/test-game-transition.mjs` and `node tools/validate-site.mjs`. Updated browser evidence, Scenario loop checks and limitations are in `tools/MOTOR-RACE-QA.md`; published-directory audit in `tools/motor-race-premium-audit.json`.

### 2026-10-24 — Build the full-screen pop-art European city chase

- Replaced the split canvas/HUD with a full-viewport Three.js scene using the existing local library, four saturated print palettes and eight hard cuts. Added 61 European facades, balconies, mansard roofs, cafe awnings, lamps, trees and a fountain/clock square.
- Rebuilt the black MINI and silver open Z4 as detailed original models with curved arch/body geometry, recognizable trim, open interior and volumetric tires/rims/brakes. The exact homepage sentence is extruded from the existing Instrument Serif font and becomes physical underpass and drive-over street typography.
- The immersive entrance is deliberate click/tap/keyboard activation, with Close/Escape, focus restoration, static reduced motion, forced-color/native fallback and graphics-failure recovery. Original homepage/other entrance behavior is preserved; the bottom telemetry area is removed.
- `tools/render-motor-type.py` regenerates the checked-in glyph JSON when fonts change (FontTools required only for that authoring command). Run the existing site, homepage/state, motorsport and both entrance regressions. Geometry, browser evidence and limitations are recorded in `tools/MOTOR-RACE-QA.md`.

### 2026-10-24 — Recut the race from reference photographs

- Rebuilt Car Enthusiast as six hard-cut camera setups following the supplied low, wheel-level, inclined overhead, curbside and straightaway references. Added a built circuit, rounded black MINI / silver open Z4 models, color linework and a chequered gantry.
- Applied the requested Scenario Motion Loops skill to the actual Grid Tunnel and Warp Stars functions. Both passed its renderer's determinism and twelve-second seam checks. The edited homepage race plays once for twelve seconds and freezes.
- Extended the motorsport regression for exact cuts, shot coverage, both motifs, preferences and responsive projection. Source and browser evidence are recorded in `tools/MOTOR-RACE-QA.md`; homepage controls and other entrances are preserved.

### 2026-10-24 — Draw the Car Enthusiast racing entrance

- Replaced the oversized wheel montage with authored white-line MINI Cooper S F56 and open-top BMW Z4 E85 geometry on one circuit. The 8.8-second race exchanges the lead three times and moves through front-quarter, side, overhead and chase views, with a linked tachometer, circuit markers and a chequered finish flag.
- Preserved homepage typography, identity controls, measured text exclusion, neutral black background and the 380ms exit. Reduced motion shows the frozen finish; forced colors and hidden documents do not animate; the completed race releases its animation loop.
- Run `node tools/test-motor-race.mjs`, `node tools/test-home.mjs`, `node tools/test-home-state.mjs`, `node tools/test-photo-transition.mjs`, `node tools/test-game-transition.mjs` and `node tools/validate-site.mjs`. The new race regression also runs in Pages CI. Browser evidence and scope are recorded in `tools/MOTOR-RACE-QA.md`.

### 2026-10-21 — Disable the Cathedral background effects

- Restored the shared white Gallery background and header at the user's request. Removed all route-only light/glass markup, styles, scroll controller and generator dependencies; photographs and article content remain unchanged.
- Removed the now-unused effect implementation and its dedicated test/CI command. Git history retains the experiment. Use the existing Gallery route, document and layout checks plus site validation for this article. This supersedes the light/glass entries below.

### 2026-10-21 — Glass edges around Cathedral light beams

- Added generated SVG glass bevels aligned with every CSS-defined beam boundary, sharing the existing palettes and clipped wall/header backgrounds.
- `tools/cathedral-glass.mjs` owns the geometry; `node tools/render-gallery.mjs` synchronizes the page. `node tools/test-cathedral-light.mjs` now also checks complete rim coverage, finite geometry, SVG references and contrast with edge shading. Browser evidence and audit limits are in `tools/GALLERY-QA.md`.

### 2026-10-21 — Three coordinated Cathedral light palettes

- Reduced the route background to three CSS-owned color systems, added reversible native-scroll color transitions and a slight clipped background blur.
- `node tools/render-gallery.mjs` synchronizes the route markup/assets. Run `node tools/test-cathedral-light.mjs` for palette interpolation, contrast, scroll easing, preference fallbacks and lifecycle checks; this regression also runs in Pages CI. Browser evidence and audit limits are recorded in `tools/GALLERY-QA.md`.

### 2026-10-20 — Redraw the Multiverse illustrative fighters

- Replaced abstract character polygons with detailed, curved SVG ink illustrations, clearer anatomy/equipment and opaque front-to-back layering. The generator owns all four appearances; scroll drawing and existing battle choreography are preserved.
- Updated the design/source notes and versioned process assets. Original archive media, PDF and source copy remain unchanged.
- Verified renderer/source integrity, site validation, module syntax, desktop/phone browser regression and the scoped strict audit. See `tools/MASB-QA.md` for results and the unchanged repository-wide audit limitations.

### 2026-10-20 — Draw the Multiverse example with lines

- Corrected the opening directory to follow the actual experience, archive, guide and technical-document order.
- Replaced all game artwork in the scroll sequence with authored inline SVG characters and progressive stroke drawing. Original game media remain in the archive, while all existing exchanges and accessibility controls are retained.
- Run `node tools/render-masb.mjs`, `node tools/test-masb.mjs`, `node tools/validate-site.mjs` and the existing `tools/test-masb-browser.cjs` regression. Current verification evidence is recorded in `tools/MASB-QA.md`.

### 2026-10-20 — Expand the Multiverse encounter and connect the archive

- Expanded the character prompt and process explanations; added six narrated, selectable battle exchanges with scroll-controlled dash, guard, aerial, clash, damage and victory effects.
- Reorganized the original media into character creation, attributes/comic/result screens and exhibition use, leading into the preserved user guide and full technical document. Kept the original introduction in a native disclosure and all nineteen source media unchanged.
- Retained red/white/black, native scrolling, keyboard controls, reduced-motion/forced-color manual selection and no-JavaScript reading. Verification evidence and limitations are recorded in `tools/MASB-QA.md`; publication status is reported in the completing chat.

### 2026-10-20 — Illustrate the Multiverse game process

- Retained Multiverse's red/white/black identity while shortening its opening and adding a leading Describe/Generate/Battle/Result scroll sequence using existing character artwork. Sample input, stats, turn states and outcome are identified as illustrative.
- Added the supplied two-page user guide as a local original PDF with checksum/source archive and an explicit current-unavailability notice. Preserved the complete introduction, technical document, nineteen original assets and shared Projects navigation.
- `node tools/render-masb.mjs` generates the page and process data; `node tools/test-masb.mjs` verifies parity, the original guide and archive. Run `tools/test-masb-browser.cjs` for wheel/manual/keyboard progression, responsive scenes, guide access and image-viewer behavior. Detailed results are in `tools/MASB-QA.md`.

### 2026-10-20 — Make familiar routes musical

- Reframed World Sensing Music Station as a loop station and musical instrument whose repeatable routes become a place’s theme song. Added the user-selected prototype photograph and a reversible photo/model/room scroll transition.
- Rebuilt the room with a consistent projection, increased type and control sizes, and separated route, sound, layer and recording controls. The browser interpretation uses stable spatial notes, beat-aligned soft audio, eight-beat layer recording and route replay; original firmware remains unchanged.
- Rendered every page of the 13-page process PDF, with four-sheet desktop browsing and a keyboard/touch-accessible zoom viewer. Original files and new-image provenance remain local.
- Run `node tools/render-music-process.mjs`, `node tools/test-music-station.mjs`, `node tools/test-music-firmware.mjs` and `node tools/validate-site.mjs`; browser checks use `tools/test-music-browser.mjs` and `tools/test-music-sidebar.mjs`. Detailed results and limits are recorded in `tools/MUSIC-STATION-QA.md`.

### 2026-10-19 — Unify Projects navigation

- The directory and all four project landing pages share right-aligned VegShark.com, Projects and The Gallery links, reusing the Gallery's original Möbius wordmark asset.
- Follow-up: contain the complete logo vertically, measure equal gaps from its visible edge, and give Polaroid's navigation white artwork with soft shadows around its text and logo. The rejected rectangular backing is removed. Desktop, phone and landscape checks are recorded in `tools/PROJECT-HEADER-QA.md`.
- `tools/project-header.mjs` and `dist/project-header.css` own the shared component. After navigation changes run `node tools/render-project-headers.mjs`, `node tools/render-vr.mjs` and `node tools/render-masb.mjs`; keep all generated landing pages synchronized.
- Site validation checks the published link order and destinations across the directory's project routes. Browser and publication results are reported by the completing chat.

### 2026-10-19 — Expand meaningful VR interaction studies

- Removed the purposeless hero geometry; kept the compact title and assignment directory. Moved each interaction study before its project description and video.
- Replaced the small symbols with large explanatory SVG drawings: continuous jack/wrench/star-pattern/lift/rack actions, and a three-stage garage/store/garage loop with purchases, storage and tool reuse. Increased stage reading distance and eased diagram response without changing native scrolling.
- Verified desktop/phone wheel input, reverse progression, complete rack/storage states, long-lived keyboard selection, five responsive widths, reduced-motion/forced-color/no-JavaScript modes, original PDF responses and actual video playback. Source/render, site and route audit results are recorded in `tools/VR-QA.md`.

### 2026-10-19 — Tighten VR opening and connect studies to scrolling

- Reduced the VR cover to a compact two-line heading and smaller animated geometric mark, retaining its directory and bringing the first assignment into the opening viewport.
- Paired authored procedural/environment paragraphs with sticky SVG diagrams. Native scrolling selects and reverses states, fills progress and moves the spatial marker along its path; manual, keyboard, reduced-motion and no-JavaScript access remain available.
- Verified real wheel progression/reversal on desktop and phone, sticky placement, manual override, five viewport layouts, original PDF responses and actual playback of both videos. Source/render integrity, site validation and route strict audit pass; baseline ignored-archive audit findings remain documented in `tools/VR-QA.md`.

### 2026-10-19 — Add VR for Skill Learning collection

- Added the fourth Projects entry and a single modernist editorial parent page for Wheel Removal Training and Garage Ready, with two YouTube demonstrations and the original public PDF design documents.
- Archived the supplied brief, extracted source text and document checksums; concise modular assignment data and a deterministic renderer own the new route. Added small keyboard-operable procedure and spatial navigation diagrams, no-JavaScript notes, responsive media and motion/contrast fallbacks.
- Run `node tools/render-vr.mjs`, `node tools/test-vr.mjs` and `node tools/validate-site.mjs` for this route. The new source/asset integrity check also runs in Pages CI. Browser coverage and external playback limits are recorded in `tools/VR-QA.md`; commit/push/publication results are reported by the completing chat.

### 2026-10-15 — Fix Gallery media sizing and sync Rhythms

- Bound compact Photography images to their reserved frames without cropping; initialized Film embeds eagerly and retained their referrer policy and direct viewing links.
- Synced eleven current Rhythms of Chaos photographs and their latest Notion order, adding two local 1024px image renditions. Source snapshots, native asset mappings and generated pages are synchronized.
- Verified actual YouTube playback, desktop rail bounds and new-photo viewer navigation; Gallery regressions, site validation and the deployed-source strict audit pass. Browser coverage and source-resolution limitations are recorded in `tools/GALLERY-QA.md`.

### 2026-10-15 — Preserve original Darkroom carousels

- Restored Lightroom's four-photo comparison and Enlarger's two-photo comparison as carousels, matching their original Google Sites groups. Ordinary photo grids remain in their authored arrangements.
- Reused the Film carousel's buttons, keyboard access, native scrolling and original-image viewer; shared its CSS with photography routes. The chapter directory and sixteen Darkroom photographs remain intact.

### 2026-10-15 — Add chapter navigation and correct Film compositions

- Added a CMS-driven chapter directory and return links to Intro to Darkroom, sharing Deliberate Practice's behavior while retaining the original photograph sizing and order.
- Compared all five Film details with the live originals; restored their authored opening compositions, player dimensions, credit alignment and backstage carousel arrangement. Poster covers remain on project cards.
- Verified source-content preservation, directory targets, photograph order, carousel controls and desktop/mobile previews; added the layout regression check to Pages CI.

### 2026-10-15 — Recover missing Gallery carousel photographs

- Restored 13 Google Sites CSS carousel photographs to their original positions in Darkroom, Gorilla in the Studio and Rorschach’s Mask. Uploaded them as native Notion files and verified page readback before rebuilding the website.
- Preserved original JPEGs, optimized WebPs, source order, hashes and native asset identities; added an explicit carousel extraction tool and regression verification. All active Gallery projects now have their original photograph references resolved.
- Verified Gallery document/rendering tests, carousel recovery integrity and the site validator. Publication status is reported in the completing chat.

### 2026-10-14 — Remove The Life of a Poser (Skater)

- Confirmed the corresponding Notion page (`3f8abc37-a86f-81ee-b75f-f0687af09fbb`) is already deleted, then removed it from the active content snapshot and article layout configuration.
- Regenerated the Gallery index, article routes and related-project links: twelve CMS projects remain, with seven photography series and five films; the separate Stills exhibition brings the homepage total to thirteen.
- Kept original source/media archives for recovery. Gallery checks now follow active CMS routes and verify removed projects leave no public article or homepage entry.

### 2026-10-14 — Smooth the Gallery arrival

- Keep the finished Gallery preview visible through native page navigation, restore its real masthead and allow a final paint before the browser captures it.
- Share a short cross-document handoff between the homepage and Gallery index. Preserve the three-second architectural animation, native links/history, reduced-motion and forced-color fallbacks.
- Cover final-frame preservation, interrupted arrivals, a bounded paint watchdog and Back restoration in the existing transition suite. Publication status is reported after pushing.

### 2026-10-14 — Sync updated Rhythms of Chaos images and text

- Refreshed the live Notion content to nine photographs and “Street Photography with a 28mm Leica Q”; retained the number-only Index layout and the user's independent cover selection.
- Imported five new 2048px Notion image exports, retaining their native source identities and checksums. Existing source files remain archived.
- Validated current CMS image order, local assets and article text; removed the Index route's obsolete dependency on its original five-photo archive fixture.

### 2026-10-14 — Numbered Rhythms of Chaos image index

- Applied the Polaroid Index grid to the series' five photographs, preserving their order and full proportions, with number-only captions and viewer labels.
- Kept the project introduction, byline, original links and shared viewer. Added a route-specific stylesheet and generator variant; Notion source content and other pages remain intact.
- Passed site, Gallery and document checks, strict design audit, desktop/phone layout review and viewer navigation/focus checks.

### 2026-10-14 — Replace the Gallery header cornice

- Removed the rejected header cornice and its horizontal rules; added a small vaulted doorway beside the existing wordmark, echoing the approved footer drawing.
- Preserved the footer and project content, regenerated all fourteen Gallery pages and refreshed the stylesheet revision. The doorway is decorative and hidden below 1024px.
- Passed site, Gallery, Möbius and transition checks, strict design audit and responsive browser checks at 320px, 1024px and 1440px.

### 2026-10-14 — Quiet architectural frame for The Gallery

- Extended the museum entry's aesthetic with a fine header cornice and a small static exhibition-room drawing at the footer, shared across the Gallery homepage and articles.
- Regenerated the fourteen pages and local SVG; preserved the wordmark geometry, authored project content and natural photographs. Simplified the header accent on phones and hid decorative linework in forced colors.
- Passed site, Gallery content, Möbius and entry-transition checks, strict design audit, and desktop/390px/320px browser layout review.

### 2026-10-14 — Richer museum entry and restored photographic development

- Restored Photographer hover's original darkroom development timing and stagger; removed the two wall photographs from the clicked transition.
- Replaced the spare room with a spatial museum drawing: coffered dome and oculus, fluted colonnades, moulded arches, balconies and balustrades, glazed entrance, portal layers and inlaid floor. A forward camera movement adds pan, upward gaze, banking and depth-dependent parallax while retaining the three-second wordmark handoff.
- Updated geometry/lifecycle checks and recorded the user's simpler publish policy in AGENTS.md: publish, briefly confirm the live feature, then finish without extended deployment polling.

### 2026-10-14 — Architectural Photographer to Gallery transition

- Added a three-second entry sequence: Photographer viewfinder corners open into a line-drawn exhibition with an oculus, real photography prints and the existing Möbius outline, then dock the title and mark into the Gallery's measured masthead.
- Refined Photographer hover/focus with original-tone photographs, quiet corner marks and a Gallery label. Preserved native links and direct-navigation fallbacks, keyboard/touch entry, reduced motion, forced colors and Back restoration.
- Added deterministic geometry/lifecycle and homepage state checks. Browser verification, static audit, commit, synchronization and publication results are recorded in `tools/PHOTO-TRANSITION-QA.md` and the task completion report.

### 2026-10-14 — Restore original Film index covers

- Restored the original title-bearing covers for Cursed Stage 戏怨, Gorilla in the Studio, The Common Things and Rorschach’s Mask. Morning Unwoken already matches the original Film index and retains its forest cover.
- Reused archived original/WebP assets and their existing native Notion uploads. Updated Notion Cover image, legacy Cover and page banner; read back selections and confirmed all affected page bodies remain unchanged before exporting.
- Regenerated the Gallery homepage, article covers and related-project cards. Verification and publication status are recorded in the task completion report.

### 2026-10-14 — Compact Gallery index and outline wordmark

- Reduced the four right-hand Photography entries to fit a desktop viewport while retaining the left-hand composition and uncropped image ratios.
- Replaced the active WebGL wordmark with a static, unfilled SVG contour drawing. Kept the earlier filled asset and model modules archived; Gallery no longer imports the 3D runtime.
- Updated shared Gallery navigation/footer branding to VegShark.com and ordered category navigation Photography / Stills / Film.
- Verified Gallery/document/outline tests, site integrity, syntax, desktop/phone browser layouts and strict design audit. Commit, remote synchronization and Pages status are reported after publication.

### 2026-10-14 — Gallery reading, portrait scale and solid wordmark

- Replaced the former header arrow and thin projected band with a rounded, thick WebGL Möbius solid, using shared geometry for its static fallback. Retained the native home link and existing Gallery art direction.
- Preserved the completed Notion-driven Chinese/English reading switch for Analog & Digital. Increased that article's portrait prints and Deliberate Practice's cover/portrait sections while retaining original ratios and authored groups.
- Removed Deliberate Practice chapter parentheses and linked every heading back to its contents. Updated Morning Unwoken to its third photograph in Notion and the generated homepage; synchronized private layout notes and verified exports.
- Verified Gallery/source-content tests, solid geometry, site integrity, JavaScript syntax, strict design audit, and real desktop/mobile browser behavior. Deployment status is recorded in the task completion report.

### 2026-10-12 — Correct Stills image classification

- Applied the user's clarification: every current Stills image is a game screenshot; concept photography will be supplied separately.
- Corrected all twenty media labels, the current page introduction, metadata, original-image wording and the project-room Stills caption. The renderer now derives its category description from the actual collection.
- Preserved image files, order, dimensions and viewing modes. Verified generated labels, original links and existing site/project integrity checks.

### 2026-10-12 — Apply the SSENSE photography guide to Stills

- Applied the user-selected `style/ssense-photography-style-guide.md`: pure white, neutral ink, Helvetica navigation/headlines, an editorial serif introduction and readable 12–13px captions.
- Replaced decorative print borders, shadows, fading and hover motion with original-tone photographs. The catalog now uses uncropped 3:4 contain slots, four/three/two responsive columns and shared image/title links.
- Retained the explicitly specified 3D spiral while removing roll, angular drift and camera inertia; shortened the continuous mode change to 240ms and simplified focused viewing.
- Verified responsive columns, caption geometry, keyboard/modal behavior, reduced motion, stationary hover, touch targets, simulated 200% zoom, forced colors and image fallbacks, plus existing site/project validation. See `tools/STILLS-QA.md`.
- Prepared locally for review; no remote publication was requested.

### 2026-10-12 — Stills photographic exhibition

- Replaced the Stills placeholders with twenty images from the local Polaroid archive, using uncropped optimized display copies and direct full-resolution originals.
- Added a genuine CSS 3D vertical helix, native scroll camera movement, continuous rearrangement into an asymmetric gallery, and a shared accessible focused viewer.
- Added an editable collection manifest, deterministic page/asset preparation tools, responsive and reduced-motion behavior, offline/no-JavaScript fallbacks, and image-load recovery.
- Verified spatial geometry and original ratios across seven viewport shapes; Chrome desktop/mobile/landscape interaction and visual checks; source/document validation; original room checksum; strict design audit. Details are in `tools/STILLS-QA.md`.
- Prepared locally for review; no remote publication was requested.

### 2026-10-09 — Preserve the 404 hero when clearing

- Removed the detached arrow from Back to Home.
- Clear now preserves the original 404 sign's current position and orientation, removing only other props with a quick procedural cloud puff and fade.
- Added bounded cloud/resource cleanup, safe repeated Clear/Add, hidden/fallback cleanup and immediate removal under reduced motion.
- Verified Chrome desktop/mobile Clear, exact hero-pose retention, cloud lifecycle, rapid actions and the existing interaction suite. Prepared locally for review.

### 2026-10-09 — Lively 404 motion and orange roadblocks

- Added spring dragging, release inertia, mass-dependent collision impulses, glancing rotation and small wall rebounds over the existing transactional contact solver. Damping settles motion without jitter; Clear restores the lone hero too.
- Made all cones, striped barriers and warning posts orange, removing the yellow-cone variant. Retained folding-sign finishes, all model geometry, room, lighting and camera.
- Replaced Move/Shuffle and the movement toolbar with a native Add button; preserved Clear, Home and keyboard movement/rotation.
- Verified mouse/touch gestures, release glide and exact rest, chain momentum, dense contact stability, reduced motion, responsive targets and navigation/fallbacks. See `design-qa.md` and `tools/404-source/fluid-preservation.json`.
- Prepared locally for review; no remote publication was requested.

### 2026-10-09 — Preserve-model 404 interaction refinement

- Followed the latest archived brief: preserved every existing prop builder/material, floor, walls, trim, lighting and camera; removed the sink and updated only sign copy.
- Refined UI alone with Archivo and square paper/ink footer actions; removed the global Add control and used prop click/tap to spawn exactly one object. Kept accessible keyboard equivalents and an explicitly opened movement toolbar.
- Added smooth mouse-wheel rotation during dragging, click/drag/cancellation discrimination, and transactional contact pushing with stable chain displacement and wall/boundary rollback.
- Verified exact model/room preservation, Chrome mouse/touch/keyboard interactions, real prop-to-prop displacement, dense placement/Shuffle/Clear, responsive controls and error/navigation fallbacks. Spatial tests include 350 dense pushes and pinned-chain cases. See `design-qa.md`.
- Prepared locally for review; no remote publication was requested.

### 2026-10-09 — Interactive maintenance 404

- Implemented the supplied photographic 3D maintenance brief with a tiled room, worn folding 404 sign and multiple draggable prop types.
- Added floor raycasts, collision-aware placement/dragging, Shuffle/Clear, touch/keyboard controls and no-JavaScript/WebGL fallbacks.
- Archived the user's brief/photo, generated material originals and prompts; vendored Three.js and Anton with their licenses. Runtime material textures total 763,372 bytes.
- Verified real Chrome desktop/mobile states, touch events, dense layouts, shuffle collision sampling, navigation, reduced motion and fallbacks. Source/packaging validation and 1,000 randomized collision drags pass. See `design-qa.md`.
- This update is prepared locally; no remote publication was performed.

### 2026-10-05 — Multiverse All-Star Battlefront

- Added the project to Projects with a Swiss poster layout based on the supplied typography, color and grid references.
- Archived the original Google Sites page, embedded technical document, all six characters, ten exhibition photographs and three system diagrams. The complete source copy and individual contributions are rendered inline.
- Added native image previews, responsive reading navigation, lossless display copies, repeatable import/render tooling and source-integrity checks in Pages CI.
- Verified source order, image hashes and decoded display pixels, desktop and two phone widths, dialog keyboard/focus behavior, project navigation, existing site/project checks and the strict static audit. See `tools/MASB-QA.md` for evidence and tooling limitations. This update is prepared locally.

### 2026-10-01 — Move the music station through space

- Hid loose power leads and increased the model's cardboard thickness, translucent strip height, perspective and shadows.
- Connected the scrolling hero to a smaller draggable station in a schematic isometric room. A wall-distance ray and outgoing/returning ultrasound make sensing visible; drag, cursor following, touch, arrow keys and the slider share one projection.
- Added direct live audition using source-mode pitches and a waveform sampled from actual audio output. Sound defaults on, resumes on ordinary interaction when autoplay is blocked, and uses a speaker icon for persistent mute.
- Verified real non-silent audio under strict browser autoplay restrictions, note changes with distance, mute behavior, desktop/mobile interaction, reduced motion, source rules, original files and existing portfolio checks.

### 2026-10-01 — Compact music station and firmware alignment

- Condensed the project page into one interactive instrument, optional technical disclosure, two photographs, four original sketch sheets and essential downloads. At 1440×900, default page height fell from 15,932 to 3,998 pixels and visible main copy from 708 to 207 words.
- Archived the supplied Control.ino and Display.ino unchanged with source hashes. Ported actual sensing, empty-loop startup, recording controls, mode preservation, clock, audio frequencies, swing, 30-LED allocation and matrix font/command behavior.
- Compared 1,085 cases against extracted original C++ functions. Verified desktop and four responsive layouts, reduced-motion idle/record timing, original files, downloads, video loading and existing portfolio routes.

### 2026-10-01 — World Sensing Music Station

- Added the portfolio project route and Projects entrance, preserving the existing home and Polaroid surfaces.
- Built a source-grounded SVG instrument reconstruction with pointer/touch sensing, three deterministic eight-step loops, replace-one-layer recording, musical modes, optional sound and reduced-motion behavior.
- Archived the five original photographs and all supplied project files. Added original PDF sketch sheets, an editorial prototype sequence, a click-to-load demonstration video and real downloads.
- Added source hashes, reconstruction/asset tools, engine regression tests, browser verification and `tools/MUSIC-STATION-QA.md`. Pages CI now validates the new music engine before deployment.
- Verified existing site, home and project-room checks, original-source integrity, desktop/phone browser states and the strict design audit.

### 2026-09-22

- Added the operations standard for 存档, summary, validation, commit, upload, and deployment confirmation.
- Added automated GitHub Pages deployment from `dist/` on pushes to `master`.
- Published the complete current repository state, including existing site, source, assets, and tooling.
