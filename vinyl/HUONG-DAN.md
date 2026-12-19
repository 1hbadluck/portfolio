# Personal portfolio on vinyl

Open [index.html](../index.html) in Chrome, Edge, Firefox or Safari. The 3D scene runs locally using bundled [Three.js](./vendor/THREE-LICENSE.txt). There is no build step, CDN, account or hosted service. If WebGL or JavaScript is unavailable, the CV remains readable as HTML.

## Explore

- Select the wooden crate. Swipe or scroll the sleeves; tap one to lift it. Pull the exposed vinyl straight along the opening, or tap it to take it out. The LP stays aligned until its trailing edge clears the jacket. Everything stays in one scene.
- Drag the **label** to move the LP. Drag the **rim** to spin and tilt it; tap the rim to turn to the other face. Drag the center hole to the spindle and release. On touch screens, tapping the platter while holding a record also places it.
- Drag the headshell onto the grooves, or select **Lower needle**. The camera reframes the spinning turntable to the left of the CV (above the CV on a phone). Lifting the needle pauses without taking the text away. Drag a held LP to the opening of its raised sleeve (or tap that sleeve) to slide it back in and stay at the crate. **Back to turntable** or **Escape** shelves a held LP and returns to the main view. **Change record** returns the current LP to its sleeve.
- Drag the volume knob upward/rightward to increase the volume. Click it to mute or unmute; its tooltip shows the level. The same setting is applied to subsequent tracks.
- Keyboard: Tab to the stage, Enter to interact, arrows to browse or turn a held record, F to flip, Escape to return to the main view. On the volume knob, use arrows, Home/End or M. The **Read CV** link bypasses the scene. The corner theme switch overrides the system preference.

## Content, theme and records

The **#cv** section of [index.html](../index.html) supplies both the reading view and the scene. Each article.release is an LP, with a unique data-record, an h2 sleeve title and up to two section.side elements. The h3 names each face; .side-copy holds its CV content. Duplicate, remove or reorder articles to change the crate. Interface labels are English; keep real CV information in its original language, with lang="vi" on Vietnamese text.

Select a print motif with data-art="dunes", "steps" or "arches". Change the palette with data-palette. The optional data-cover attribute points to your own cover image relative to the entry page; use a local web server for custom WebGL image files if your browser disallows file-origin image access.

[theme.css](theme.css) sets colors, wood tones, type and print palettes. [models.js](models.js) defines the original meshes; [scene.js](scene.js) contains the camera framing for home, crate, handling and reading. No photograph is used as the turntable or as the background.

## Audio, timeline and PDF

Set data-audio="vinyl/your-track.mp3" on each face after adding the track. An empty path runs a **silent preview** (60 seconds, or data-duration in seconds). Each .timeline li may specify data-cue in seconds; without explicit cues the milestones are distributed evenly. Readers can always jump to a milestone. Copy details.track to add another project.

Replace bracketed draft entries with real information and remove their data-draft attributes, including any on parent elements. Set data-edition="public" on the html element to hide unfinished entries. For the PDF, put the real file in the project, set href="vinyl/cv.pdf" on the data-pdf download link, remove hidden and the pending-PDF note.

Before publication, use the real domain for the Open Graph image, og:url and canonical URL. Publish just the entry page and its vinyl folder, not the neighboring course documents or backups.

## Rollback

[Open the unchanged original portfolio](../portfolio-backups/mat-b-v1-20261210-070439/index.html). To restore that edition at the main address, set the current index.html and vinyl folder aside, then copy the index.html and vinyl folder from that backup into their place.
