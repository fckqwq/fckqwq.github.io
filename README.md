# Chengkuan Feng

Personal academic homepage: https://fckqwq.github.io/

This is a static website built with HTML, CSS, and JavaScript. GitHub Pages publishes the root of the `codex/homepage` branch.

The page opens with a round avatar beside the name, an italic role line, the profile links and the research interests; on mobile the same block stacks and centres. There is no top navigation bar.

Sections are single column, separated by hairline rules and introduced by a lowercase 36 px title. Body text is 18 px in Times (`Times, "Times New Roman", serif`). Light mode is white with near-black text, dark mode is near-black with light text, and Klein blue (`#002fa7`) is the only accent colour.

Contact and the footer form a dark closing band with two buttons (email, CV download). The sun/moon button in the top-right corner switches between light and dark themes; the first visit follows the system preference and manual choices are saved locally in the browser.

Motion is limited to hover feedback, a staggered entrance on load, scroll reveal, a smooth `<details>` disclosure and a circular theme transition. All of it is disabled under `prefers-reduced-motion` and in print.

To update the page, edit `index.html`, `profile.css`, `main.js`, or the files in `assets/`, then push to `codex/homepage`.

The CV is provided in Chinese. The avatar and research figures are supplied by the site owner.

Profile platform icons and solid utility glyphs include assets from Simple Icons and Font Awesome Free. See [icon credits and licenses](assets/licenses/README.md).
