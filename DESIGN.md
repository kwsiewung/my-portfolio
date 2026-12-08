# Portfolio design system

## Concept

The portfolio uses the chapter rhythm of a game showcase. A full-bleed crop of the Paw Heroes concept art opens the site. A desktop navigator links the eight chapters. Works is one exhibition with seven individually staged projects and a case study for each.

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

- The opening image scales and shifts gently as it leaves. The portrait settles from a mild zoom as it enters. CSS view timelines link these effects directly to scroll on supporting browsers.
- The desktop exhibition pins below the header. Native vertical scroll maps to seven consecutive project timelines. Each uses 510–680px for the animation and an additional 280px to hold the finished composition and its details action. On reversal, the same values run backwards. Only the active and incoming projects are rendered into view.
- Each timeline starts with an image entrance, then introduces its background duplicate, foreground fragments, title, category, introduction, role, highlights, available technology and the details action. The action becomes available at 75% and stays available until 95%. Incoming art blends in from 91%.
- The top progress line follows document progress. The Works meter shows the project number and total progress and offers a direct project selector. The floating chapter menu retires while Works is active to keep the composition clear. The main header remains available.
- Use the strong ease-out curve `cubic-bezier(0.23, 1, 0.32, 1)` for brief state changes. Link indicators use 170ms, timeline marks use 180ms and the dossier entrance uses 245ms. Scroll-linked transforms follow the visitor’s actual position.
- Project fragments jump to the finished composition. View details opens a native dialog, locks document scrolling and restores its original offset and focus on close. The dossier uses thumbnails, arrow keys, previous and next controls, and a zoomable image. Escape dismisses it.
- The contact scene keeps the email address visible. Copy feedback uses a reserved live region.

## Responsive behaviour

Pinning is enabled from 900px wide and 660px high when motion is allowed. Smaller viewports and reduced-motion users get naturally stacked project scenes, with each case study link immediately available. On narrow motion-enabled devices, supporting visual layers settle into place as they enter the viewport. Reduced motion disables animated transitions and scroll-linked effects. With JavaScript disabled, case descriptions and their original screenshot links remain in the document.

## Leadership filmstrip

Seven supplied photographs are resized into WebP derivatives in `images/leadership-film/`. Preserve the original files. The film is decorative and excluded from the accessibility tree. Three alternating rows rotate by nine degrees on desktop. Tablet and mobile use two rows, and phones use a shallower image area with a stronger fade to sage.

The film, reading scrim and editorial text occupy separate layers. At desktop sizes the right gutter reserves space for the chapter navigator. Background masks preserve more image detail at the outside edges and soften the area directly behind the headline and stories.

Each row uses one continuous transform animation with a duplicated sequence. On its first entrance the speed rises for 500ms, settles over 2,450ms, then holds at 21–33px/s on desktop. The velocity controller changes playback rate while retaining the playhead. Once the ramp finishes the browser runs the loop without an animation-frame callback. Leaving the viewport, switching tabs or using the global **Pause motion** control preserves the current position. Reduced-motion users see a still composition. The headline and three stories animate once and then hold.

## Chapter motion

| Chapter | Entrance and ambient layer | Transition into the chapter |
| --- | --- | --- |
| Opening | The name settles above a warm-gold typewriter with five rotating titles. Its text box reserves two lines. | The opening starts directly with the existing Paw Heroes concept art. |
| Identity | An enlarged ghost photo sits behind diagonal cuts of the original scenery and the supplied transparent portrait. Code to Life assembles concept previews and releases animated SVG animals into distinct depth lanes. | A diagonal sweep reveals the registered scenery and portrait together, then the headline enters line by line. |
| Experience | Dates, headings and details enter in reading order. A halo marks the current stop. | A diagonal edge connects the light portrait scene to the dark timeline. |
| Works | Existing scroll timelines, 280px hold and dossiers. The active project’s backdrop drifts during the completed scene and pauses behind the dossier. | An open frame picks up the experience timeline. |
| Skills | Existing categories enter in staggered order alongside a rotating technical orbit. | The pixel seam dissolves into the orbit composition. |
| Leadership | Existing photo velocity and story reveals. | A curved trace echoes the preceding orbit. |
| Education | Institution entries and verified grades appear as editorial text. Fine ledger rules drift independently. | A sage geometric wipe carries across the boundary. Leadership photography stays within its own chapter. |
| Contact | A masked heading and staggered contact details over a slow gold orbit. | A gold rule expands across the chapter boundary. |

An intersection observer marks first entrance and current visibility. CSS view timelines drive the reversible seams in supporting browsers. Ambient effects use separate targets or transform components and pause outside the viewport. **Pause motion** also stops the Leadership film and Identity world while preserving their positions. System reduced motion disables the decorative movement and entrance effects. Static seams and complete content remain available without animation. No additional animation dependencies are required.

Identity preserves both photograph files. The scenery and cutout share a 1280×853 coordinate frame. The supplied cutout has a tighter crop, so a uniform scale and translation align the face. The scenery polygon excludes the original subject so residual differences elsewhere do not cause duplicate silhouette edges.

The code assignments are allowlisted visual commands. One delta-time loop manages typing, actors and short-lived accents. A curated opening schedules a proximity-based mouse escape and an elephant landing. The mouse shows a red alert as it accelerates. The gorilla walks in the foreground, while eligible smaller animals may use the rear lane. Later choices vary by occupancy, cooldown and species. Spawn intervals normally run about five to nine seconds, with longer waits when the scene reaches six desktop or three compact actors. Existing animals keep their places. Landing emits a ground-impact event. Eligible nearby actors bounce vertically at a fixed horizontal position, then resume the previous state. Flying animals, gorillas and elephants are immune. Offscreen visits and the global motion control suspend the sequence. Reduced motion and disabled JavaScript retain the layered portrait, introduction and static code sample.
