# prateekkapoor.dev — Site Vision & Style Guide

Standing design and product decisions. Exact copy lives in the source files.

## Who this site is for

Prateek Kapoor, a full-stack software engineer (backend preferred) whose
concentration is applied AI in production: RAG pipelines, LLM document processing,
computer vision. Present applied AI as a focus within software engineering; the
title stays "software engineer, applied AI".

Distributed/scalable systems is a curiosity and a goal for a future role. Never
present it as current expertise.

## Design philosophy

- Simple and scannable, with one clear visual hierarchy per page or section.
- Every element must earn its place. If removing it loses nothing, remove it,
  including ornament around text.
- Avoid whatever is currently a default of AI-generated or tech-company sites. A
  swap from one trendy cliché to another doesn't count.
- Flat surfaces. No effects added only to look impressive.
- Don't box or decorate content by default, or give everything the same treatment.
  Build hierarchy with spacing and type.
- No illustrations, photos of the person, or mascots.
- Ship a working version first; polish in later passes.

## Color

- Background `#06070a`: just short of black, to avoid glare around bright text.
- Text: `#f5f7fb` headings, `#b8c0d4` body, `#7c8aa8` muted and inactive states.
- Dusty rose accent: `#a8646f` base and active, `#8a4f58` pressed states and large
  non-text elements, `#d9a3ac` text hover and rare highlights.

Don't add colors without a deliberate reason.

## Typography

- Avoid overly popular or framework-default fonts. Prefer light, rounded, airy
  type with slightly open letter spacing.
- Current: Urbanist (headings), Readex Pro (body), Red Hat Mono (small utility UI
  only).
- Use few sizes and weights. Keep text comfortably readable on a phone, with body
  text at least 16px.
- A qualifier reads as part of its phrase (comma, accent color), not as a
  separate tag or label.

## Layout

- Left-aligned single column, about 60–65 characters per line.
- Space on a consistent scale (multiples of 4/8). Related things sit closer than
  unrelated ones, with clearly different gaps.
- Content never touches the viewport edge.
- Decorative visuals sit to one side and never compete with or crowd the text.
- Nested rounded shapes are concentric: inner radius = outer radius − gap.

## Interaction and accessibility

- Text contrast at least 4.5:1 in every state.
- Hover and focus make an element more visible, never less. Keyboard focus is
  always visible.
- Controls are easy to tap on touch screens (about 44px).
- Interface transitions are short (100–300ms) and calm, without bounce.
- Respect the reduced-motion setting. Content never advances on its own.

## Node network motif

The signature visual: an irregular, open network of small dots and thin lines,
evoking embedding spaces and knowledge graphs. It's a resizable component
(`NodeNetwork.tsx`) meant for reuse.

- Flat: no glow, gradient or blur.
- At rest: gray-blue lines and faint off-white dots. Accent when active.
- Ambient motion only (slow drift, occasional pulse), reacting gently to the cursor.

## Content voice

- Write visible copy in lowercase, keeping capitals for acronyms and emphasis.
  Type it that way; don't force it with CSS.
- Write the way a person talks. No marketing language or stock AI phrasing.
- Person first, not resume first: don't lead with company names or metrics.
- Show, don't tell: use specific details. Ask for them; never invent them.
- Let curiosity show through specifics rather than labels.
- Drafted copy is a starting point. Don't publish content the user hasn't reviewed.

## Site scope

Built: the home page (intro, then a projects timeline) and a page per project.
The timeline is only for projects. Filtered-out projects are blurred and dimmed
on purpose, an exception to the blur and contrast rules.

Ideas, not committed: blog, photography page, interview chat bot,
calendar booking, and a wireframe human figure in the node/line style.

## Implementation

- Vite, React, TypeScript, Tailwind. One component per concept in
  `src/components/`, composed in `src/App.tsx`.
- Color, font, weight and tracking tokens are in `src/index.css`; `font-medium`
  and `font-bold` are deliberately remapped lighter.
- Routing is React Router, set up in `src/App.tsx`. No state library until the
  site needs one.
- Each project is a Markdown file in `src/content/projects/`; copy `_template.md`.
- `npm run dev` for development; `docker compose up -d --build` for the production
  build.
- Code comments are concise, two lines at most.
