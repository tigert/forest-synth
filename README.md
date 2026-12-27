# Forest synth

A self-playing ambient synth that blends into a forest. Drag the sun: left is calm, right is focus, up is synths, down is forest. It has a 25 minute focus timer and a 5 minute breathing guide.

Draw a path on the picture and Käpy, a pine cone on stick legs, walks it slowly while the sound follows. Käpy also makes small changes of its own, which you can switch off. The melody slides between bamboo wind chimes and a Finnish kantele. The path tools and the presets are behind the small path icon on the right edge: hover over it, or tap it. Settings can be saved as presets with their own accent colour; they are stored in the browser of each device.

The forest can follow the real weather and time of day where you are: night, wind, rain and snow change the picture, the forest and, a little, the melody. This is off until you switch it on behind the path icon. The browser then asks for your location. The app rounds it to about 10 km, keeps it in the browser, and sends it only to [Open-Meteo](https://open-meteo.com/), which supplies the weather data (CC BY 4.0). Switch it off and the stored location is removed.

Phones and tablets get a lighter reverb, a lower sample rate and fewer picture frames, to save battery.

Everything is generated live with the Web Audio API. There are no recordings, no libraries and no build step. It installs as an app and works offline after the first visit, except for new weather data.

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
