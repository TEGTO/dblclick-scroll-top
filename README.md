# Double-Click Top to Scroll Up/Down

A tiny [userscript](https://en.wikipedia.org/wiki/Userscript) that turns the top edge of any page into a scroll shortcut.

- **Double-click near the top** of the page to smoothly scroll to the very top.
- **Double-click again** (while you're at the top) to jump back to where you were.
- **Single-click near the top while it's still scrolling** to cancel the motion and reverse it.

It works on regular pages and on sites with their own scroll containers (it finds whichever element is actually scrolled).

## Install

1. Install a userscript manager:
   - [Tampermonkey](https://www.tampermonkey.net/) (Chrome, Edge, Firefox, Safari)
   - [Violentmonkey](https://violentmonkey.github.io/) (Chrome, Edge, Firefox)
2. Click the raw script link to install:
   **[`dblclick-scroll-top.user.js`](https://raw.githubusercontent.com/TEGTO/dblclick-scroll-top/main/dblclick-scroll-top.user.js)**
3. Your manager will show an install prompt — confirm it.

Updates are delivered automatically: the manager periodically re-checks the raw URL and offers an update whenever the `@version` increases.

## Usage

| Action                                         | What happens                                           |
| ---------------------------------------------- | ------------------------------------------------------ |
| Double-click in the top ~75px, not at top      | Scrolls smoothly to the top, remembering your position |
| Double-click in the top ~75px, at top          | Scrolls back to the remembered position                |
| Single-click in the top zone _while scrolling_ | Cancels the current scroll and reverses it             |

## Configuration

The constants at the top of the script control its behavior:

| Constant           | Default | Meaning                                                                  |
| ------------------ | ------- | ------------------------------------------------------------------------ |
| `TOP_ZONE_HEIGHT`  | `75`    | Height (px) of the clickable zone at the top of the viewport             |
| `AT_TOP_THRESHOLD` | `5`     | How close to the top (px) counts as "at the top"                         |
| `DURATION`         | `800`   | Length (ms) of each scroll animation                                     |
| `CANCEL_DEBOUNCE`  | `350`   | Ignore window (ms) after a cancel, to swallow an accidental double-click |

## How it works

The script runs a custom `requestAnimationFrame` scroll loop instead of native smooth
scrolling, which is what makes mid-flight cancellation possible. Starting a scroll is bound
to `dblclick`; cancelling is bound to a single `click`, but only fires while an animation is
actually running, so it doesn't interfere with normal clicking.

## License

[MIT](LICENSE)
