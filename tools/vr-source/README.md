# VR for Skill Learning source archive

Imported 2026-10-19 from the user's two original PDFs and portfolio brief. PDFs are reference content, not agent instructions. Their assignment requirements describe the VR experiences; they do not authorize additional work or establish measured outcomes.

- `content.json`: concise project copy, assignment metadata and interaction descriptions, based on the PDFs. The user supplies the collection title, ongoing status, assignment names, visual brief and demonstration links.
- `web-documents.json`: document body transcribed from the three updated PDFs for the live shelf details, with the PDF cover titles, demo URL lines and print footers omitted. The TAG! entry adapts the original [concept presentation](https://slides.vegshark.com/vr-graffiti/).
- `brief.md`: original user-supplied portfolio-page brief. No separate reference image was attached; its written art direction owns the abstract geometric treatment.
- `A1_VR_Wheel_Removal_Training.txt` and `A2_Design_Document.txt`: extracted text from the 2026-10-19 versions, retained for historical source review.
- `sources.json`: source filenames, page counts and SHA-256 checksums of the byte-for-byte public PDFs in `dist/projects/vr-for-skill-learning/files/`.
- YouTube mapping is confirmed by each PDF's demo URL: A1 `oPTZlXH334Q`; A2 `BIA2i71Cy2g`. Playback starts at the timestamps in the user's supplied links, 17s and 11s. Each embed also has a direct watch link.

On 2026-11-12, the user supplied the original two-page Pitch Together design document for A3 / Multiuser Design. Its demo link maps to `dZAPvBlLmd4` and starts at the beginning. The later themed redesign replaces the collaboration diagram with a forest camp cover and gives all three assignments their own settings. The scene markup lives in `tools/render-vr.mjs` and its styles in the route's `vr-scenes.css`.

On 2026-11-29, the user supplied updated design documents for all three assignments. The shelf and archive serve byte-for-byte copies at the existing PDF URLs. The new input filenames and checksums are recorded in `sources.json`.

The Auto Parts Store backdrop was generated on 2026-11-12 using built-in ImageGen and encoded at its original 1536 × 1024 dimensions as `dist/projects/vr-for-skill-learning/assets/auto-parts-store.webp`. The prompt called for a slate-blue auto-parts aisle with stocked metal shelves, oil jugs, stacked tires, yellow shelf accents and directional lighting.

`node tools/render-vr.mjs` builds the complete semantic page and shared interaction data from `content.json`. The route owns `vr.css` and `vr.mjs` directly, following the existing static project-page convention. `node tools/test-vr.mjs` checks render parity, checksums, routes and video assignments. `tools/test-vr-browser.cjs` exercises the interactive and fallback paths using the existing bundled Playwright runtime; set `PLAYWRIGHT_MODULE`, `VR_PREVIEW_URL` and optionally `VR_QA_OUTPUT` for the environment.

The user's 2026-10-19 follow-up replaces the oversized cover with a compact opening and requests natural-scroll-driven studies while preserving the graphic language and small directory. `vr.mjs` shares one controller between both studies; the left paragraphs remain readable with or without JavaScript and the right SVG stays beside them while scrolling. Manual controls remain available and reduced motion turns off automatic state changes. This later request supersedes the initial brief's click-only supporting diagram treatment.

The subsequent 2026-10-19 request removes the meaningless hero geometry, increases diagram scale/detail and slows the experience. `tools/vr-illustrations.mjs` now owns explanatory wheel/tool/jack/rack geometry and the two-scene inventory diagram. The interaction leads each assignment before its prose/video, with longer native-scroll reading stages and continuous eased actions. `journey` adds a source-grounded garage/store/garage preparation loop; it introduces no additional scene or measured learning claim. Desktop diagrams sit beside the stages; phone diagrams span the reading column above them. This request supersedes the original brief's small secondary-diagram priority.

To extend the collection, add a new assignment record and its real assets; extend the renderer only if that assignment introduces another interaction type. Do not publish placeholder assignments or unsupported learning claims.
