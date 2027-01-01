# Perfboard for the web: proof of concept

The home screen and a complete Ohm's Law tool. The other twelve tools are listed but not ported. Nothing is deployed.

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
| `js/sections.js`, `js/app.js` | The list of tools, and the home and tool screens |
| `css/style.css` | 1rem is 10 iOS points, so xib frames carry over directly |
| `fonts/` | Caveat Brush and its license, see below |
| `make-art.sh` | Copies artwork from the iOS project. The results are in `art/`. |

## Compared with the iOS app

- **Numbers:** the formatting, parsing and standard value functions were run against the Objective-C originals on about 40,000 inputs. The only difference was that iOS can show "-0" where this shows "0".
- **Layout:** Ohm's Law and the home screen were laid over simulator screenshots of 2.1.0, and line up.

Deliberate differences:

- Dragging one slide rule leaves the other value alone. On iOS it also moves the other value to the nearest point on its own rule.
- Tapping into a field and out again changes nothing. iOS reads the rounded text back, so 12.5 V, shown as "12", becomes 12.
- Numbers are parsed at full precision. On iOS "2.2M" becomes 2200000.048.
- Slide rules stop at their ends instead of bouncing. They also take the arrow keys and sideways scrolling.
- On a large window the sheet lies on a piece of perfboard.
- There is no Info button yet, as that screen is about the in-app purchase.

## Font

Marker Felt is used where it exists, which is on Apple devices. It may not be put on a website without a license, so other devices get [Caveat Brush](https://fonts.google.com/specimen/Caveat+Brush), under the SIL Open Font License. Keep `fonts/caveat-brush-OFL.txt` next to the font file, the license asks for that. `css/style.css` enlarges and shifts the font to take up the same space as Marker Felt. It has no Ω, which comes from the device's own font.

To see it on a Mac, remove the two Marker Felt names from `--font` and `--equation-font` in `css/style.css`. Check every newly ported tool that way.

## Porting the other tools

Effort is relative: **S** is mostly layout, **M** has some logic or interaction, **L** is comparable to Ohm's Law without the slide rules.

| Tool | Paid on iOS | Effort | What is involved |
| --- | --- | --- | --- |
| L.E.D. Info | | S | Static text and artwork. Keep "Round pad (usually)" and "Square pad (usually)". |
| L.E.D. Voltage Drop | | S | Static table |
| Capacitor Tolerance | | S | Static table |
| L.E.D. Limiting Resistor | | S | Three fields. Rounding up to E12 is already in `numbers.js`. |
| ASCII Chart | | S | Static tables that scroll, which CSS scroll snapping can do |
| Capacitor Codes | | M | Code to value and back, with a choice of units. Capacitor unit helpers have to be ported first. |
| Voltage Divider | yes | M | Four linked fields. Entering Vout solves for R2. Two E12 buttons. |
| Resistors In Series | yes | M | A list that grows and shrinks. The first of the four list tools carries the cost. |
| Resistors In Parallel | yes | S | The same list, other artwork for each row |
| Capacitors In Series | yes | S | The same list, plus units |
| Capacitors In Parallel | yes | S | The same list, plus units |
| Resistor Color Code | | L | Drawn bands, a color picker that follows the finger, 4 or 5 bands, tolerance |

Suggested order: the five free **S** tools, Capacitor Codes, Resistor Color Code, then Voltage Divider and the four lists once the question of the paid tools is settled.

## Decisions for you

1. **Paid tools.** A static site cannot really lock anything, as all of its code is sent to the browser. Options: everything free, leave the five paid tools out and point to the App Store, or add accounts and payment, which means a server to maintain. I suggest free, or leaving them out if they still sell. iOS purchases would not carry over either way.
2. **Hosting.** Any static host will do, such as GitHub Pages, Cloudflare Pages or your own site. What matters is the address you want.
3. **Offline use.** A small service worker and a manifest would let it be added to the home screen and work without a connection. Little work, best done last because caching gets in the way during development. I suggest doing it, as a pocket reference should work at the bench.
4. **Phone keyboard.** The web has no equivalent of the iOS numbers and punctuation keyboard. The numeric one lacks K, M and minus, so fields bring up the full keyboard for now. An alternative is the numeric keyboard with small K, M and ± buttons next to the field.
5. **Desktop layout.** One phone-sized sheet for now. Several tools side by side is possible, but would be a new design.

## Not tested

Only tried in the Chromium-based browser of the Claude app, at phone, tablet and desktop sizes. Not tried on a real phone, or in Safari, Firefox or on Windows or Android. The CSS uses `round()` and `color-mix()`, which need a browser from about mid-2024 or later.
