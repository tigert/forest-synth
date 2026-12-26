# Forest synth

A self-playing ambient synth that blends into a forest. Drag the sun: left is calm, right is focus, up is synths, down is forest. It has a 25 minute focus timer and a 5 minute breathing guide.

Everything is generated live with the Web Audio API. There are no recordings, no libraries and no build step. It installs as an app and works offline after the first visit.

## Put it on GitHub Pages

1. Put these files at the root of a repository's `main` branch.
2. In the repository, open **Settings > Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, then `main` and `/ (root)`, and save.

## Run it locally

    python3 -m http.server 8000

Then open http://localhost:8000.

## Files

- `index.html`: the whole app, sound engine included
- `sw.js`, `manifest.webmanifest`, `icon-*.png`: install and offline support
- `font.woff2`: Familjen Grotesk, under the SIL Open Font License (`font-LICENSE.txt`)
- `strudel-patch.js`: the original version, to paste into https://strudel.cc

## About the focus and calm modes

These borrow ideas from published research, which the app summarises under "What the research supports". The app itself has not been tested, and it is not a medical device.
