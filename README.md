# Perfboard for the web

The home screen and all thirteen tools of the iOS app Perfboard. Nothing is deployed.

## Running it

Needs Node 22 or later, and nothing to install.

    node serve.js        # then open http://localhost:8123/
    node --test          # the tests

To try it on a phone on the same network, run `HOST=0.0.0.0 node serve.js` and open the Mac's address on port 8123.

## Stack

Plain HTML, CSS and JavaScript modules, without a framework, build step or dependencies. The app is a set of small, independent calculators, so there is little for a framework to do, and a static site like this can be hosted anywhere and will still run unchanged years from now.

| File | What it is |
| --- | --- |
| `js/numbers.js` | Parsing, formatting and E3/E6/E12 values, from `PBAppDelegate.m`. Every tool needs it. |
| `js/ohms-law-model.js` | Ohm's Law math and state, without user interface |
| `js/ohms-law.js`, `js/slide-rule.js` | Its user interface, and the slide rule |
| `js/widgets.js`, `js/units.js` | Labels, pictures, number fields, E12 buttons and unit choices, placed by their xib frames |
| `js/number-keys.js`, `js/number-text.js` | The K, M, mA and ± buttons for touch screens |
| `js/led-info.js`, `js/led-voltage-drop.js`, `js/led-resistor.js` | The L.E.D. tools, with the math in `led-resistor-model.js` |
| `js/capacitor-codes.js`, `js/capacitor-tolerance.js` | The capacitor tools, with the math in `capacitor-code.js` |
| `js/voltage-divider.js` | Voltage Divider, with the math in `voltage-divider-model.js` |
| `js/combine-tool.js` | All four series and parallel tools, with the math in `combine.js` |
| `js/color-code-tool.js` | Resistor Color Code and its color picker, with the math in `color-code.js` |
| `js/ascii-chart.js` | ASCII Chart |
| `js/sections.js`, `js/app.js` | The list of tools, and the home and tool screens |
| `sw.js`, `manifest.webmanifest` | The offline copy, and what it takes to be installed like an app, see below |
| `css/style.css` | 1rem is 10 iOS points, so xib frames carry over directly |
| `fonts/` | Caveat Brush and its license, see below |
| `make-art.sh` | Copies artwork from the iOS project, which it expects in `../Perfboard`. The results are in `art/`. |

## Compared with the iOS app

- **Numbers:** the math was run against the Objective-C originals on about 120,000 inputs. Apart from iOS showing "-0" where this shows "0", the only differences are intended ones, listed below.
- **Layout:** every tool was compared with simulator screenshots of 2.1.0.

Kept as on iOS, though perhaps surprising: Resistor Color Code and the resistor lists stop at 1 MΩ, so 2.2M becomes 1M. Changing units in the capacitor lists keeps the numbers as they are instead of converting them.

Deliberate differences:

- Dragging one slide rule leaves the other value alone. On iOS it also moves the other value to the nearest point on its own rule.
- Tapping into a field and out again changes nothing. iOS reads the rounded text back, so 12.5 V, shown as "12", becomes 12.
- Numbers are parsed at full precision. On iOS "2.2M" becomes 2200000.048.
- Slide rules stop at their ends instead of bouncing. They also take the arrow keys and sideways scrolling.
- On a large window the sheet lies on a piece of perfboard.
- Small capacitances keep their digits. The iOS series and parallel tools show 0.047 µF as "0.05" and 0.001 µF as "0".
- Band colors are right for small resistances. iOS shows 0.12 Ω as 0.11, 1.13 Ω with five bands as 1.12, and five bands below 1 Ω do not work.
- A capacitance that rounds up to the next power of ten gets a proper code: 997 pF is 102. iOS makes a four-digit code.
- Voltage Divider ignores an output voltage that is impossible. iOS shows a negative resistor.
- The × in a list removes its row at once.
- "vise-versa" is spelled "vice versa".
- There is no Info button, as that screen is about the in-app purchase and everything is free here.

## Offline

After one visit the whole site, about 1.4 MB, is kept in the browser and works without a connection. It can also be added to the home screen, where it opens full screen. On an iPhone that has storage of its own, so it has to be opened from there once while online.

**After any change to the site, run `node make-offline.js`** before publishing. Otherwise visitors keep the old copy. `node --test` fails if this was forgotten. A new version is downloaded in the background during a visit, and used from the next one.

This needs https, which any host provides, and also works on the computer itself. `http://localhost:8123/` always shows the latest files and uses the copy only when the server is off. `http://127.0.0.1:8123/` behaves like the published site. It does not work on a phone using the Mac's address.

## Publishing

Only these go on the server: `index.html`, `manifest.webmanifest`, `sw.js`, and the folders `art`, `css`, `fonts` and `js`. Everything else is for development. All paths are relative, so a subfolder is fine. Do not have the server cache `sw.js` for long, it is how browsers find out about a new version.

## Font

Marker Felt is used where it exists, which is on Apple devices. It may not be put on a website without a license, so other devices get [Caveat Brush](https://fonts.google.com/specimen/Caveat+Brush), under the SIL Open Font License. Keep `fonts/caveat-brush-OFL.txt` next to the font file, the license asks for that. `css/style.css` enlarges and shifts the font to take up the same space as Marker Felt. The offline copy includes it on every device. It has no Ω, which comes from the device's own font.

To see it on a Mac, remove the two Marker Felt names from `--font` and `--equation-font` in `css/style.css`. Check layout changes that way too.

## Decided

- **Everything is free on the web**, including the five tools that are paid on iOS. A static site could not really lock them. The iOS app is unchanged.
- **Caveat Brush** stands in for Marker Felt, see above.
- **Phones get the numeric keyboard.** What it lacks is on small buttons above the field being edited: K and M for resistances, ± where a value may be negative, and mA for the current in Ohm's Law. Pressing a K, M or mA that is already there takes it away. With a mouse and keyboard the buttons do not appear.
- **It works offline**, see above.

## Still to decide

1. **Hosting.** Any static host will do, such as GitHub Pages, Cloudflare Pages or your own site. What matters is the address you want.
2. **Desktop layout.** One phone-sized sheet for now. Several tools side by side is possible, but would be a new design.

## Not tested

Tried in the Chromium-based browser of the Claude app, at phone, tablet and desktop sizes. In Safari, only a few tools, the number buttons, offline use and adding to the home screen were tried, in the iPhone 17 simulator. When opened from the home screen there, iOS slightly blurs the top of the title bar, next to the status bar. Not tried on a real phone, in Firefox, or on Windows or Android. The CSS uses `round()` and `color-mix()`, which need a browser from about mid-2024 or later.
