// Curated 2026-10-27 from the existing site and its Git history.
// Dates identify recorded revisions, not unverified concept/creation dates.
export const studies = [
  {
    id: '001', title: 'Personal Card', kind: 'Object / Material', location: 'Homepage / Smart Chen',
    image: 'personal-card-lit.jpg', alt: 'The silver Smart Chen contact card with its real hover reflection, isolated on white.', experiment: 'personal-card',
    world: 'card', first: '2026-09-29', revised: '2026-10-14',
    description: 'A contact card designed as a physical object: aluminum, perlage finishing, engraved lettering, and a single moving studio light to reveal its surface.',
    perspective: "Identity is carried by material as well as information. The CMF choices draw inspiration from the titanium Apple Card and traditional watchmaking techniques. Cursor movement and device tilt change the card's orientation relative to a simulated light source, revealing the perlage finish through shifting reflections.",
    instruction: 'Move over the card to inspect its surface. On supported phones, touch the card to enable device tilt.',
    history: [
      ['2026-09-29', '7377c93', 'The contact card becomes part of the homepage.'],
      ['2026-10-01', '0202f44', 'Circular graining becomes part of the metal finish.'],
      ['2026-10-01', 'b1c5367', 'Device tilt joins the same material response.'],
      ['2026-10-14', '7ed8259', 'A downloadable résumé joins the contact links.'],
    ],
  },
  {
    id: '002', title: 'Game Designer', kind: 'Interaction / Motion', location: 'Homepage / (game) designer',
    image: 'game-designer-isolated.jpg', alt: 'The standalone game design physics field and its trigger on white.', experiment: 'game-designer',
    world: 'games', first: '2026-09-28', revised: '2026-09-28',
    description: 'A field of balls and platforms responds to movement, then contracts toward a point when the word is activated.',
    perspective: 'Inspired by the classic arcade game Pong.',
    instruction: 'Move to influence the field. Click “(game) designer” to play the contraction; the experiment then resets.',
    history: [['2026-09-28', '4c3f1a3', 'The interactive field and its converging entrance are recorded together.']],
  },
  {
    id: '004', hidden: true, title: 'Filmmaker', kind: 'Interaction / Hover', location: 'Homepage / filmmaker',
    image: 'filmmaker-isolated.jpg', alt: 'Four developing photographs and viewfinder corners on white.', experiment: 'filmmaker',
    world: 'photo', first: '2026-09-28', revised: '2026-10-23',
    description: 'Photographs and viewfinder corners form a temporary exhibition around the homepage introduction.',
    perspective: 'Framing connects the written identity to looking, image making, and the work collected in The Gallery.',
    instruction: 'Watch the photographs develop. Click a print or Replay development to see the process again.',
    history: [
      ['2026-09-28', '4c3f1a3', 'Photography is part of the recorded interactive homepage.'],
      ['2026-10-23', '613b029', 'The written identity changes from photographer to filmmaker.'],
    ],
  },
  {
    id: '005', title: 'Into the Gallery', kind: 'Motion / Transition', location: 'Homepage + Projects → The Gallery',
    image: 'gallery-entrance-small.jpg', alt: 'The museum entrance with a small Gallery wordmark and white clearance.', experiment: 'gallery-entrance', edition: '2026-10-27-gallery-small',
    world: 'photo', action: 'photo', first: '2026-10-14', revised: '2026-10-24',
    description: 'A wireframe animation takes viewers through a viewfinder into an imagined museum, revealing the gallery.',
    perspective: 'Entering a collection becomes a spatial journey. The viewfinder, architecture, and destination are connected through one continuous movement.',
    instruction: 'The preserved entrance plays on opening. Click the drawing or Replay to see it again.',
    history: [
      ['2026-10-14', '0f00edf', 'The architectural museum entrance is introduced.'],
      ['2026-10-14', '15ad6b7', 'The handoff into the real Gallery is refined.'],
      ['2026-10-24', 'b256173', 'The same entrance is shared with project navigation.'],
    ],
  },
  {
    id: '006', title: 'Car Enthusiast', kind: 'Motion / Film', location: 'Homepage / car enthusiast',
    image: 'car-enthusiast-night.jpg', alt: 'The MINI and Z4 approach under amber lamps, with their headlights reflected on the wet street.', experiment: 'car-enthusiast',
    world: 'cars', action: 'cars', first: '2026-10-24', revised: '2026-12-31',
    edition: '2026-12-31-car-enthusiast', editionLabel: 'Night lighting',
    earlierEditions: [
      {edition: '2026-10-27', editionLabel: 'Original line art', image: 'car-enthusiast-isolated.jpg', alt: 'The original white outlines of the MINI and Z4 on a graphite street.'},
    ],
    description: 'A MINI Cooper and a BMW Z4 chase each other down a narrow Paris street and out into the stars.',
    perspective: 'I bought the MINI Cooper S F55 after my BMW Z4 E85 was totaled in an accident. The two cars had never shared the same frame until this animation.',
    instruction: 'Click the scene or Play film to watch the full chase.',
    history: [
      ['2026-10-24', '0305c56', 'The MINI and Z4 line-art race is introduced.'],
      ['2026-10-25', '313388e', 'Hover preview and full playback become separate states.'],
      ['2026-10-25', '499dbd8', 'The street preview becomes endless; the film gains a full vertical loop.'],
      ['2026-10-27', '0f1dfac', 'A lower second-shot camera is tried.'],
      ['2026-10-27', '4054039', 'The previous second-shot height is restored.'],
      ['2026-12-31', '0a40ff3', 'The MINI gets a more upright hatch and the Z4 a longer bonnet and lower cockpit.'],
      ['2026-12-31', 'd49c0d1', 'Streetlamps light the wet road. Exhaust sparks trail the cars as the city gives way to the Milky Way.'],
    ],
  },
  {
    id: '007', title: 'Under Construction', kind: 'Interface / Playground', location: '404 / Unavailable pages',
    image: 'under-construction-isolated.jpg', alt: 'The standalone 404 construction experiment with its own controls.', experiment: 'under-construction',
    world: '404', first: '2026-10-09', revised: '2026-10-09',
    description: 'The 404 page becomes a construction site where objects can be added, moved, and rotated.',
    perspective: "Inspired by a photo I took in a bathroom at Emory University's Cox Hall. The bathroom looked almost exactly like this, so I recreated it as an interactive construction site.",
    instruction: 'Drag objects to move them. Add and clear with the page controls; the canvas also supports keyboard movement and rotation.',
    history: [
      ['2026-10-09', 'cd7e993', 'The construction-site 404 page is introduced.'],
      ['2026-10-09', '0dfe75d', 'Scroll rotation direction is refined.'],
    ],
  },
  {
    id: '008', title: 'Polaroid Camera', kind: 'Object / Cursor', location: 'Polaroid of Yesterday / Game Design Document',
    image: 'polaroid-camera-detail.jpg', alt: 'A larger, high-resolution rendering of the articulated SX-70 camera on white.', experiment: 'polaroid-camera',
    edition: '2026-10-27-sx70', world: 'camera', first: '2026-09-22', revised: '2026-09-22',
    description: 'A folding SX-70 replaces the document cursor. It opens, enters a viewfinder, photographs the page, and ejects a print.',
    perspective: "Inspired by my game *Polaroid of Yesterday*, in which the protagonist uses an SX-70 camera. The interaction brings an element of the game's world into the website.",
    instruction: 'Move the camera with the pointer. Click to open or fold; hold RMB or F to aim, then click to shoot. The controls also provide Open/Fold, Aim and Shutter.',
    history: [
      ['2026-09-22', '8efb234', 'The Polaroid cursor is introduced.'],
      ['2026-09-22', 'ac8453e', 'The camera model and interaction details are refined.'],
    ],
  },
  {
    id: '009', title: 'Adaptive Cursor', kind: 'Object / Interaction', location: 'Homepage + Shared website pointer',
    image: 'adaptive-cursor-axis-forms.jpg', alt: 'Dot, action circle and text bar on the upper row; link, magnifier and four-way drag capsules on the lower row, together on white.', experiment: 'adaptive-cursor',
    edition: '2026-10-28-cursor-axis', world: 'cursor', first: '2026-10-27', revised: '2026-10-28',
    description: 'One pointer changes shape to express what can happen next.',
    perspective: 'Inspired by the iPadOS cursor, the design uses shape and motion to communicate how users can interact with different elements before clicking.',
    instruction: 'Move across the eight specimens. Drag the object in two dimensions, adjust the horizontal range, or type with the text bar. Press the button and word, follow the link, or zoom the photo. Touch and keyboard retain access.',
    history: [
      ['2026-10-27', '7202a4f', 'The adaptive magnetic pointer is introduced on the homepage.'],
      ['2026-10-27', '423886d', 'The pointer becomes shared across the live website.'],
      ['2026-10-28', '328c30c', 'Link, zoom and drag capsules share one visual language.'],
      ['2026-10-28', '3ce2a99', 'Actions use plain circles; native range inputs gain drag feedback.'],
      ['2026-10-28', 'bb2bac9', 'The word-attraction shadow gains a softer, unclipped falloff.'],
      ['2026-10-28', '73cc7cf', 'Text and editable fields gain a lower-priority vertical bar.'],
      ['2026-10-28', '24b4a58', 'The text bar follows type size, with a 24px minimum and no upper cap.'],
      ['2026-10-28', '8c39410', 'Free objects gain four-way arrows; sliders retain directional two-way arrows.'],
    ],
  },
  {
    // Text synced from Notion Figures of Speech / Fig. 008 on 2026-11-09.
    id: '010', title: 'Artificial Dome', kind: 'Surface / Pattern', location: 'Projects / Background',
    image: 'blue-concave-sky.svg', alt: 'A shallow blue surface curves into the screen, with regular white lights receding at the center.', experiment: 'blue-starry-sky',
    edition: '2026-12-06-artificial-dome-hover', world: 'sky', first: '2026-11-09', revised: '2026-12-06',
    description: '#061B62',
    perspective: 'Inspired by Untergrundbahn, German underground metro station.',
    instruction: '将鼠标移入天幕，蓝底淡去，只留下光点。移开后，蓝底渐回。键盘聚焦也可预览。',
    history: [
      ['2026-11-09', 'b9281de', 'The blue background and regular white lights are introduced on Projects.'],
      ['2026-11-09', '995f8f0', 'The flat blue sky is preserved as an independent Figures of Speech study.'],
      ['2026-12-06', '70438c1', 'Game Designer introduces the center-out light reveal and the blue Projects handoff.'],
      ['2026-12-06', 'c56a38a', 'Artificial Dome opens with the homepage light reveal and settles on the original blue surface.'],
      ['2026-12-06', '94eb155', 'Hover reveals the points on paper. Leaving the surface restores the blue.'],
    ],
  },
  {
    id: '011', title: 'Gran Turismo: Opening Flythrough', kind: 'Motion / Cinematography', location: 'Gran Turismo / World Atlas',
    image: 'flight.jpg', editionPoster: true, alt: 'The green canopy of the World Tree rises among scattered ruins against a dark sky.',
    experiment: 'opening-flythrough', edition: '2026-12-04-gran-turismo-flight', world: 'flight', first: '2026-11-17', revised: '2026-11-29',
    description: 'One continuous virtual-camera shot through the ruins of Gran Turismo, from the World Tree to the longship.',
    perspectiveHeading: 'Cinematography',
    perspective: 'The opening works as a moving establishing shot. An ascending orbit around the World Tree uses foreground parallax to map the ruins. The camera briefly tracks the Star Stone, then leads it to the impact. It arcs around the portal, pushes in toward Tavi, and pulls away before settling at the longship. Changes in viewpoint and scale guide the eye between landmarks in a single take.',
    instruction: 'Play the full shot or drag the timeline to study the changing frame.',
    history: [
      ['2026-11-17', '8e9b45e', 'The standalone World Atlas opens with a virtual-camera flythrough.'],
      ['2026-11-20', '8481643', 'The sequence adds the Star Stone throw and the encounter with Tavi.'],
      ['2026-11-29', '6b6ce78', 'The updated Atlas supplies the preserved scene and camera path.'],
    ],
  },
// Keep source IDs stable while numbering only the visible catalogue entries.
].filter(study => !study.hidden).map((study, index) => ({ ...study, number: String(index + 1).padStart(3, '0') }));

export const preservedEdition = '2026-10-27';
export const studyEdition = study => study.edition || preservedEdition;
export const studyVersions = study => [study, ...(study.earlierEditions || []).map(version => ({...study, ...version}))];
export const experimentURL = study => `editions/${studyEdition(study)}/${study.experiment}/`;
export const studyImageURL = study => `${study.editionPoster ? experimentURL(study) : 'assets/'}${study.image}`;
