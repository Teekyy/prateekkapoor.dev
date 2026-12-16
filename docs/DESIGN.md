# Design philosophy

Combine the intimacy of a narrow reading pane with the sense of presence found in anime and virtual companions. The art can hold your attention for a moment. When you start reading, the words should be the easiest thing to see.

## Let the reader settle in

Start with a comfortable line length and a strong left edge. Keep things you read together close enough to take in at a glance. A date belongs near the thought it qualifies, even when there’s room to push it to the other side of the screen.

Let a wider window buy more empty space. Use the width when distance tells the reader something, as it can with time, scale or a side-by-side comparison. On a phone, preserve the relationship even if the arrangement changes.

Use spacing, alignment and type to show what belongs together. Before adding a card, divider or label, try changing the space between things. A quiet page can still be compact.

## Give the art a second look

Aim for a clear silhouette at first glance and something to discover up close. A fine mesh beneath translucent skin, a reflection in an eye or a thread pulled taut between points can suggest how something works while leaving room for imagination.

Let the artwork be luminous where it has the reader’s attention. Where it shares space with prose, soften the competing detail or let it fall away into black. Give the eye stretches of stillness between strong images. Use blur sparingly so that sharp edges, fine grain and deep shadows keep their contrast.

## Give color a job

Build the hierarchy in near-black, soft white and blue-gray first. Reserve the brightest text for the first thing to read. Let supporting details recede while staying legible.

- **Dusty rose** (`--color-accent`, `#a8646f`) is the preferred accent for emphasis that lasts. Use it for a phrase worth remembering, a selection that persists or a detail connecting the art to the interface.
- **Pale rose** (`--color-accent-pale`, `#d9a3ac`) draws the eye more strongly. Use it for brief feedback, fine underlines and details that need extra contrast.
- **Deep rose** (`--color-accent-deep`, `#8a4f58`) is available for a pressed state. Keep it off small text against dark backgrounds.

Use the same rose for the same purpose across the site. Check contrast where the text actually sits, including while scrolling over art. Aim for at least 4.5:1 for reading. If an accent gets lost over artwork, soften or darken the artwork behind it.

## Make interaction easy to recognize

Rose means “look here”. It can highlight something with no action attached. Let the underline carry the meaning of a link.

Leave text links unlined at rest. On hover, draw a fine pale rose line from left to right under the words and retract it on exit. Give keyboard focus a stronger mark and touch an immediate response. Make important actions clear from their wording and placement so nobody needs to hover to find them.

## Use motion when it explains a change

If the same things move, let the eye follow them. A reader switching views can track an item to its new position. A quick scroll can show where a section sits on the page. When someone opens a different page, take them there immediately.

Keep feedback brief, let people interrupt movement and respect reduced motion. The final state should make sense on its own. Ambient movement can suggest life, but it should be quiet enough to forget while reading.

## Sound like a person

Use Urbanist for expressive type, Readex Pro for sustained reading and Red Hat Mono sparingly for precise details. Keep the voice conversational and mostly lowercase, preserving meaningful capitalization. Prefer a short sentence to a string of labels separated by dots.

Start with the question that sparked the work. Describe the problem in concrete terms. When a reader could learn more by changing one thing and seeing what happens, give them that chance.
