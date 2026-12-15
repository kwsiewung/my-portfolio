# Portfolio design system

## Concept

The portfolio uses the chapter rhythm of a game showcase. A full-bleed crop of the Paw Heroes concept art opens the site. A desktop navigator links the eight chapters. Works is one exhibition with eight individually staged projects and a case study for each.

## Type, colour and layout

| Element | Implementation |
| --- | --- |
| Display type | Palatino Linotype, with Book Antiqua, Palatino and Georgia fallbacks. Use the serif for the name, chapter titles and project names. |
| Reading type | Segoe UI with system fallbacks for body text, controls and supporting headings. |
| Dark surfaces | `#101c24` anchors the opening, header and contact. `#203d3e` distinguishes the experience timeline. Within Works, project palettes range from burgundy and forest green through charcoal, ocean blues and muted violet. |
| Reading surfaces | `#e7e7df` linen, `#faf9f3` ivory and `#d3dbcd` sage. `#1a2a2b` is the dark text colour. |
| Warm accents | `#dbc28f` marks primary actions, chapter selection and focus on dark surfaces. `#725324` carries emphasis on light backgrounds. |
| Grid | Content caps at 1370px, with fluid gutters and alternating asymmetrical two-column compositions. Image slots reserve space through aspect ratios. |

Use real screenshots and the supplied portrait. In Works, a masked background duplicate supplies atmosphere, a larger screenshot establishes the project, and independently positioned detail images break the frame. Paw Heroes also uses an isolated crop of the rescued cat from its existing concept board. The dossier shows the original image proportions and offers enlargement.

## Motion and interaction

- The opening uses a two-line editorial name, with Kiew above Sie Wung, an ivory italic serif, and gold flourishes. The portrait settles from a mild zoom as it enters.
- The desktop exhibition pins below the header. Native vertical scroll maps to eight consecutive project timelines. Each uses 510–680px for the animation and an additional 280px to hold the finished composition and its details action. On reversal, the same values run backwards. Only the active and incoming projects are rendered into view.
- Each timeline starts with an image entrance, then introduces its background duplicate, foreground fragments, title, category, introduction, role, highlights, available technology and the details action. The action becomes available at 75% and stays available until 95%. Incoming art blends in from 91%.
- The top progress line follows document progress. The Works meter shows the project number and total progress and offers a direct project selector. The floating chapter menu retires while Works is active to keep the composition clear. The main header remains available.
- Use the strong ease-out curve `cubic-bezier(0.23, 1, 0.32, 1)` for brief state changes. Link indicators use 170ms and timeline marks use 180ms. Scroll-linked transforms follow the visitor’s actual position.
- Project fragments jump to the finished composition. View details opens a native dialog, locks document scrolling and restores its original offset and focus on close. The dossier uses thumbnails, arrow keys, previous and next controls, and a zoomable image. Escape dismisses it.
- The contact scene keeps the email address visible. Copy feedback uses a reserved live region.

## Responsive behaviour

Pinning is enabled from 900px wide and 660px high when motion is allowed. Smaller viewports and reduced-motion users get naturally stacked project scenes, with each case study link immediately available. On narrow motion-enabled devices, supporting visual layers settle into place as they enter the viewport. Reduced motion disables animated transitions and scroll-linked effects. With JavaScript disabled, case descriptions and their original screenshot links remain in the document.

## Editorial project case studies

EcoSort follows Sarawak Crafts and Paw Heroes and uses three portrait Android screens in its exhibition and eight original captures in its gallery.

One native dialog serves all eight projects. The header stays in view, with a reading line driven by the dialog scroll position. Existing case-study paragraphs supply the overview, contribution, features and development chapters where available. Technologies and role come from the project data. The footer switches to adjacent projects within the same dialog.

The desktop hero pairs editorial project information with an angled exhibition plate. Heritage craft, living storybook, cultural archive, underwater discovery, marine education, a workshop and a creative studio each have their own palette. The gallery keeps the actual image proportions, uses one secondary preview on larger screens and supports arrows, thumbnails, zoom and touch swipes. Mobile stacks the title, main screenshot and role information, with a horizontal chapter rail.

The dialog unfolds in 520ms, gallery transitions run for 490ms, and close motion takes 190ms. The modal control mirrors the global motion preference. Reduced motion removes the decorative and transition animations. Closing restores the original page position and trigger focus.

## Cinematic opening

Paw Heroes, Sarawak Crafts, EcoSort and Deep Sea Cleaner alternate on two image layers. EcoSort places its Android dashboard between History and the Waste Guide. The picture sits behind a navy-green scrim and warm lighting. On mobile, the art leads and fades into a vertically stacked heading, role, icons and work link. The corner branches and drifting ginkgo leaves reuse the living-world illustrations, while the flourishes and five discipline icons are inline SVG.

The heading reveal begins at 240ms, the second name line follows at 380ms, the gold flourishes draw at 650ms, and the final supporting links finish at about 1.6 seconds. The existing visibility-scoped clock advances the role text and the 8.5-second slideshow. Role changes highlight their corresponding discipline and reserve space for the longest title. Fine pointers offset the image and foliage independently. The global motion setting pauses the opening and reduced motion presents a steady role and image.

## From Worlds to Workshop

The final project holds its readable composition until the existing exhibition releases it into a scroll-driven passage. The transition runs across 300svh on desktop, 200svh on tablet and 150svh on mobile. A clipped rabbit sprite crosses the screenshot edge and grows into the foreground. A bird takes a separate flight path. Both shrink as they recede through separately moving landscape, tree and grass layers.

`BUILD.` introduces four decorative commands that type in sync with scroll progress. The bird circles above the landscape during typing, then descends to the laptop. Each build command triggers construction lines and an entrance for its real station. On stacked layouts, lower stations are revealed in sequence in the same document flow. On desktop, the rabbit takes a shallow diagonal approach to the live garden anchor before returning control.

`JOURNEY` in `workshop-journey.js` sets scroll distance, foreground sprite scale, foliage wipe thresholds, parallax, typing windows, construction timing and the handoff window. The endpoint uses the live garden and laptop anchor positions. When the garden is farther down a stacked layout, the rabbit exits towards it and the playable animal awaits in the garden. The transition owns one rabbit and bird until the handoff. Focusing a workshop control returns ownership immediately. Pausing motion and reduced motion collapse the decorative passage.

## The Creative Lab

Chapter 05 uses a single illustrated wood workbench on wide screens and stacks its three demonstrations with their matching skill panels on narrow screens. The screens and controls remain HTML. The workshop uses the shared bird, rabbit and cat sprite renderer, existing plants and terrain, and a Skills-specific WebP wood texture.

Run assembles a predefined interface with three colour themes. The rabbit uses a bounded movement and jump loop with keyboard input scoped to its arena and corresponding touch buttons. The sample terminal stores its records only in memory. Visibility and the global motion setting suspend ambient motion, with manual actions available under reduced motion.

## Leadership filmstrip

Seven supplied photographs are resized into WebP derivatives in `images/leadership-film/`. Preserve the original files. The film is decorative and excluded from the accessibility tree. Three alternating rows rotate by nine degrees on desktop. Tablet and mobile use two rows, and phones use a shallower image area with a stronger fade to sage.

The film, reading scrim and editorial text occupy separate layers. At desktop sizes the right gutter reserves space for the chapter navigator. Background masks preserve more image detail at the outside edges and soften the area directly behind the headline and stories.

Each row uses one continuous transform animation with a duplicated sequence. On its first entrance the speed rises for 500ms, settles over 2,450ms, then holds at 21–33px/s on desktop. The velocity controller changes playback rate while retaining the playhead. Once the ramp finishes the browser runs the loop without an animation-frame callback. Leaving the viewport, switching tabs or using the global **Pause motion** control preserves the current position. Reduced-motion users see a still composition. The headline and three stories animate once and then hold.

## Chapter motion

### Four Seasons WORK portal

The illustrated panorama runs through a warm paper sky and one continuous foreground. A softer distant landscape separates the sharp seasonal paintings inside each WORK glyph from the scenery. The displaced cream edge has a shallow paper backing and a soft contact shadow. Branches, vegetation and snow touch selected edges while foreground details partially occlude animals. At 760px and below, the mobile landscape is a content-height journey with staggered W, O, R and K letters and overlapping seasonal paintings.

The landscape fades up first, followed by the masked heading, an 820ms letter entrance with a 135ms desktop stagger, then vegetation and weather. Mobile letters animate as their seasons enter the viewport. The portal gently scales from O on desktop or from K on mobile while the full illustration crossfades onto the real Sarawak Crafts stage. One scroll progress value controls the transition in both directions. The handoff uses transforms and opacity, caches its travel distance outside the scroll loop, and suspends the ambient scene while blending. Reduced motion uses a regular handoff and preserves a static seasonal composition. Without JavaScript, WORK and all project articles remain in reading order.

On mobile, Sarawak Crafts stays below the header for the duration of the crossfade and then rejoins the page flow. The storefront preview keeps its original aspect ratio, with the secondary screenshots accessible in the project gallery.

One visibility-scoped clock schedules brief summer rain and occasional illustrated animals. The entrance animal starts moving as soon as its seasonal ground is visible, with later opportunities every 12–25 seconds. Each season has room for one animal, with a total cap of three on desktop and two on compact screens. Selected Work has its own atlas widths and uses the shared ground-anchor renderer. Birds can land, rest and take off. CSS runs independent petal, cloud, soft light, water ripple, foliage, snow and mist loops. Hover near the illustrated details or tap them on a touch screen to trigger a brief local reaction. Leaving the viewport, pausing motion, hiding the tab or opening the details dialog suspends the portal clock.

### Chapter transitions

| Chapter | Entrance and ambient layer | Transition into the chapter |
| --- | --- | --- |
| Opening | Two staggered name lines, drawing flourishes, six gold role titles and a gently lit project slideshow. | Next chapter leads to Identity and Explore my work leads to Selected Work. |
| Identity | An enlarged ghost photo sits behind diagonal cuts of the original scenery and the supplied transparent portrait. Code to Life assembles concept previews and releases hand-painted sprite animals into a reserved area beside or below the terminal. | A diagonal sweep reveals the registered scenery and portrait together, then the headline enters line by line. |
| Experience | Dates, headings and details enter in reading order. A halo marks the current stop. | A diagonal edge connects the light portrait scene to the dark timeline. |
| Works | Four organic seasons cross the strokes of WORK, with secondary weather and occasional animals. The eight existing scroll timelines retain their 280px hold and dossiers. | The O opens into Sarawak Crafts on natural scroll and closes on reverse travel. |
| Skills | The Creative Lab stages a code preview, a rabbit garden and a sample records terminal on one illustrated bench. | The parchment scene leads into the Leadership filmstrip. |
| Leadership | Existing photo velocity and story reveals. | A curved trace echoes the preceding orbit. |
| Education | One viewport-triggered cinematic stage presents two photographic scenes with opposing full-height diagonal highlights. | The institutional wipe runs on time. Visitors continue into Contact through natural scrolling. |
| Contact | A masked heading and staggered contact details over a slow gold orbit. | A gold rule expands across the chapter boundary. |

An intersection observer marks first entrance and current visibility. CSS view timelines drive the reversible seams in supporting browsers. Ambient effects use separate targets or transform components and pause outside the viewport. **Pause motion** also stops the Leadership film and Identity world while preserving their positions. System reduced motion disables the decorative movement and entrance effects. Static seams and complete content remain available without animation. No additional animation dependencies are required.

Identity preserves both photograph files. The scenery and cutout share a 1280×853 coordinate frame. The supplied cutout has a tighter crop, so a uniform scale and translation align the face. The scenery polygon excludes the original subject so residual differences elsewhere do not cause duplicate silhouette edges.

The Code to Life commands are allowlisted visual examples with a keyboard-accessible Enter button. One delta-time loop handles typing, actors and accents. The `ANIMAL_CONFIG` object at the top of `identity.js` sets the 4 to 8 second automatic interval, population limits, spawn durations, mobile drop height, ground padding and speed multiplier. Typing fits into the countdown. The terminal and the activity area share a row on desktop. On narrow screens the activity area sits directly below the terminal, with a gravity-style drop onto the shared ground line. When a mouse detects a cat, it runs away and shows a red illustrated exclamation mark. A walking cat slows briefly into its look-around animation, then resumes in the same direction. An elephant landing triggers a local bounce in nearby ground actors. The reaction is conveyed by sprite movement. Birds and elephants are impact-immune.

The shared native sprite renderer uses the relevant frame width, height, grid, anchor and tempo from the asset library. The runtime metadata in `animal-clips.js` is a projection of each animal's `animation.json`. It keeps the page functional when opened from a local file. Update the projection alongside changes to the selected source clips. The browser uses optimized WebP derivatives recorded in the manifest. The original PNGs and source JSON remain in the asset library.

## Education and contact

Education presents Politeknik and UNIMAS in one unpinned stage. An IntersectionObserver starts the time-based sequence at 55% visibility and suspends it below 38%. The dark and bright layers start aligned. The dark layer trims 8% from each edge and scales to .978 while the highlight settles at 1.028. On desktop it spans the stage. Below 900px the highlight and both outlines end midway between the institution name and the programme. Desktop devotes 3.5s to the first reveal, 4.2s to reading, and 1.2s to the institutional wipe. The mobile timings are 2.7s, 3.5s and .95s. The two scenes alternate automatically. Each school button restarts its own entrance and continues the loop. The original logo and chapter label share a row, followed by the two-line institution name, an italic programme line and compact study and achievement details. A feathered diagonal light sweeps behind each original-colour logo with its entrance, then settles at the angle of the photographic reveal. A fine ivory shadow follows the transparent mark. Title masks release fully after entrance to preserve descenders. Pause Motion and reduced motion show a settled scene with both institutions available through the controls. Without JavaScript, both articles are readable in document order. Photo positioning lives in education.css and timing lives in education.js.

Contact pairs its display headline with a deep ocean panel. Availability, location, email and actions enter in reading order. The gold resume action opens the local PDF in a new tab. Outlined actions give access to the clipboard and profiles. The email remains directly usable through its mail link, and the reserved live region reports clipboard results. Two rings rotate at different speeds behind the panel. The global motion preference and viewport visibility govern the ambient layers in both chapters.
