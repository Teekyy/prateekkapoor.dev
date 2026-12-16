# Designing prateekkapoor.dev

This is Prateek’s personal website. He builds software, works with applied AI, loves anime and visual art, and is curious about what makes a virtual companion feel present. Let a visitor discover those interests through the art, the writing and the things they can try.

## See it before changing it

Run `npm run dev` if needed. Open the URLs below on the port Vite prints. The preview uses hash routes and lives outside the production entry point.

| Where | What to look for |
| --- | --- |
| `/` | Current homepage. Compare the weight of Prateek’s name with the eye. Read the bio at tablet width. |
| `/preview/` | Proposed full page. Scroll from the glass face through experience and projects to the hand. |
| `/preview/#/writing` | Searchable archive experiment. The entries are sample writing. |
| `/preview/#/projects/asyncio-vs-threads` | Drag time through the schedule. Notice how the project timeline’s dots and lines become an explanation. |
| `/preview/#/projects/vector-chunker` | Select a chunk, change overlap and watch which words survive. |

## How the page should feel

At first glance you see a face and a name. On a second look you catch the mesh in the cheek, the grain in the black, the movement in the hair. Aim for that same order of discovery in new work. A visitor should be able to read the page at rest.

- **Glass face.** Keep the luminous eye, translucent material and anime influence. The mesh rewards a closer look. Leave the iris monochrome. On desktop anchor the art to the right and preserve the eye and mouth on wide monitors. The preview tests a full-height hero with bottom-left links that scroll away with it. From 768 to 1099px, let the face extend behind the copy, feathering darkness and blur under the words. Keep the eye sharp. On phones give it a band above the text.
- **Experience.** A quiet left column holds the heading. On the right, set the role and its rose employer qualifier on one line where possible. Dates recede. Tell one short, concrete story per job. Stack on narrow screens. Preserve the empty space between the two artworks.
- **Projects.** Keep the timeline as the default and reserve it for projects. Small hollow arrows sit on the axis only where more is available. Keep the existing hollow project node and gap mark. Filtered-out projects stay dimmed and blurred to preserve their place on the timeline. The preview hides filters. If they return, consider a few curated subjects that help someone browse across projects.
- **Writing.** The hand pulls a rose thread out of an open network beside four selected pieces. Let the selection change without growing the homepage. “all writing” leads to a dedicated archive. On phones put the hand above the titles. Avoid a second hero between experience and projects.
- **Future companion.** An idea for later. A small glass form with an internal network could open a conversation. A change in the portrait’s reflection could acknowledge it. Keep the lower right free of competing controls. No automatic chat prompts.

## Detail and voice

Choose a favicon from something visible on the site, such as the lowercase p in the name, the portrait itself or the eventual companion. Revisit this once the other sections are ready.

Use the near-black background and blue-gray text tokens. Reserve dusty rose for a thread or active node, deep rose for pressed states and pale rose for text highlights and hover. Check contrast against the actual background, particularly over art.

Use Urbanist for names and headings, Readex Pro for prose and Red Hat Mono sparingly for dates, controls and readouts. Keep prose at least 16px with relaxed leading, a 60–65 character measure and 64px desktop insets. Check wrapping at 390px. Use whitespace and type before reaching for borders. Skip card grids, logo walls, tag pills, glowing controls and decorative section numbers.

Write in lowercase with natural exceptions for acronyms and proper names. Avoid middle dots between metadata. Write “chunk 2 of 4 includes words 12–27.” Put a color key next to the visualization if it needs one. Avoid generic claims about innovation. A specific question like “what did ‘it’ refer to?” gives someone a reason to move a slider.

## Interaction and accessibility

- Keep text contrast at least 4.5:1 in all readable states. Give hover and keyboard focus clear emphasis. Aim for 44px touch targets.
- Use a 4px or 8px spacing scale. Leave breathing room at the edges and align related elements. Keep qualifiers inline with their phrases. Use concentric radii when rounded elements nest.
- Keep transitions calm and short, usually 100–300ms. Respect reduced motion. Let the reader advance content.
- The network in `src/components/NodeNetwork.tsx` suggests embeddings and knowledge graphs. Keep it open and irregular with fine blue-gray edges, faint off-white points and gentle drift. Avoid glow and blur on the network itself.

## Making the next mockup

1. Capture the current page with fonts loaded. Check 2560×1289, 1440×900, 820×1000 and 390×844. Inspect the full scroll as well as the individual section.
2. Build the idea in preview/ with the real components, fonts and art. Reuse Hero, HandCanvas, NoiseOverlay and Projects. Keep experimental copy and routes there until approved.
3. Vary one meaningful decision at a time. For example, compare an outline alone with the same outline on a fading line. Explain which one works better in context.
4. For project pages, pose a small question and give the reader a working control. Show the consequence in the diagram or the text itself. Label simulations honestly. Let the reader start and stop movement.
5. Try keyboard navigation, touch-sized controls, reduced motion, narrow widths, long titles, empty search and both ends of a scroll. Capture the result and link the working preview.
