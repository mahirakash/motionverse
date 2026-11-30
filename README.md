# Motionverse

70 free, dependency-free animated canvas backgrounds — black holes, planets, a sun with flares, aurora, rain, circuit boards and more. Works in any stack, MIT licensed, with an MCP server so AI editors can add effects for you.

## Use it

**Plain HTML / Webflow / WordPress** (CDN)
```html
<script src="https://cdn.jsdelivr.net/npm/motionverse-bg/dist/motionverse.min.js"></script>
<div data-motionverse="black-hole" data-color="#5ee6a8" style="height:520px"></div>
<!-- or -->
<motionverse-bg effect="solar-flare" style="height:520px"></motionverse-bg>
```

**npm**
```js
import { blackHole } from 'motionverse';
const destroy = blackHole(document.querySelector('#hero'), { color: '#5ee6a8', speed: 1, density: 1 });
```
- React / Next.js: `import { Motionverse } from 'motionverse-bg/react'` → `<Motionverse effect="aurora" height={520} />`
- Vue: `import { Motionverse } from 'motionverse-bg/vue'` → `<Motionverse effect="aurora" :height="520" />`
- Svelte: `import { motionverse } from 'motionverse-bg/svelte'` → `<div use:motionverse={{ effect: 'aurora' }} />`
- Angular and everything else: the `<motionverse-bg>` web component (add `CUSTOM_ELEMENTS_SCHEMA` in Angular).

**No install at all:** every effect page on the site gives a single self-contained paste for HTML, React, Next.js, Vue, Svelte or a web component.

Options for every effect: `color` (default Ember #ff385c), `bg` (hex or `transparent`), `speed` (0.2–3), `density` (0.3–2), `hueSpread` (0 = one hue, 1 = full colour variation; default 0.35), `dpr`, `still`, and `text` for word-swarm. Effects pause off-screen and respect `prefers-reduced-motion`.

## MCP

```bash
claude mcp add --transport http motionverse https://motionverse.netlify.app/mcp   # hosted
npx -y motionverse-bg                                                            # local stdio
```
Tools: `list_effects` (search/filter) and `get_effect` (code for html, react, next, vue, svelte, wc, npm). Each effect is also a shadcn registry item: `npx shadcn@latest add https://motionverse.netlify.app/r/black-hole.json`.

## Develop

```
src/core.js          shared canvas stage (sizing, DPR, pointer, pause, cleanup)
src/effects/*.js     one function per effect
src/meta.cjs         names, categories, light/dark presets
src/snippets.cjs     per-framework code generator (site + MCP)
mcp/                 MCP server (handler, stdio, HTTP)
site/                gallery template
build.cjs            → dist/, public/ (site, registry), mcp/data.mjs
```
`node build.cjs` builds everything. To add an effect: add `src/effects/myEffect.js` (a `function myEffect(el, o) { return kkStage(el, o, s => ({ frame(t, dt) {…} })) }`) and one line in `src/meta.cjs`.

## Site, admin and analytics

The gallery site, MCP endpoint and admin dashboard deploy to Netlify (`netlify.toml` is included; build command `node build.cjs`, publish folder `public`).

- Set the environment variable `MOTIONVERSE_ADMIN_KEY` on Netlify, then open `/admin.html` and enter that key.
- Usage is tracked anonymously (a random visitor ID per browser, country, device type). No names, emails or IP addresses are stored. Events are kept in Netlify Blobs.

## Licence

Effect code (everything under `src/`, `dist/`, `react/`, `vue/`, `svelte/`, `mcp/`) is MIT licensed. The gallery website's design and content (`site/`) are © Mahir Abrar Akash and not covered by the MIT licence.

Made by [mahir.akash](https://mahir.design).
