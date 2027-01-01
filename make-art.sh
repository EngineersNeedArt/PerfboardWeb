#!/bin/sh
# Copies the artwork the web version uses out of the iOS project. Needs ImageMagick.
# Only for when the artwork changes, the results are checked in.
set -e
cd "$(dirname "$0")/.."
out=web/art

# The paper is stretched like PBPaperView does: 200 points at the top, one row of the grid that repeats, and the rest at
# the bottom. Everything is at 2x.
for paper in Art/GraphPaperTornEdge:tool HomeView/Art/HomeBackground:home; do
	source="${paper%%:*}@2x.png"
	name="${paper##*:}"
	magick "$source" -crop 640x400+0+0 +repage -quality 90 "$out/paper-$name-top.webp"
	magick "$source" -crop 640x40+0+360 +repage -quality 90 "$out/paper-$name-row.webp"
	magick "$source" -crop 640x736+0+400 +repage -quality 90 "$out/paper-$name-bottom.webp"
done

# Bare perfboard, what the paper lies on when the window is larger.
magick "HomeView/Art/HomeBackground@2x.png" -crop 400x40+0+1096 +repage -quality 90 "$out/perfboard.webp"

for name in Art/BackButton Art/E12 Art/StretchableHighlightPink Art/StretchableHighlightYellow \
		Art/SeriesItem Art/ParallelItem Art/InfoItem ResistorView/Art/ResCodesItem ResistorView/Art/VoltageDividerItem \
		CapacitorView/Art/CapacitorCapacitanceItem CapacitorView/Art/CapacitorToleranceItem \
		LEDView/Art/LEDResistorItem LEDView/Art/LEDVoltageItem MiscView/Art/ASCIIItem EquationView/Art/OhmsItem \
		EquationView/Art/BracketLeft EquationView/Art/BracketRight EquationView/Art/Reticle EquationView/Art/ReticleNarrow \
		EquationView/Art/VoltageScale EquationView/Art/CurrentScale EquationView/Art/ResistorScale \
		EquationView/Art/VoltageScaleNarrow EquationView/Art/CurrentScaleNarrow EquationView/Art/ResistorScaleNarrow \
		HomeView/Art/RedSwatch HomeView/Art/OrangeSwatch HomeView/Art/YellowSwatch HomeView/Art/GreenSwatch HomeView/Art/BlueSwatch \
		HomeView/Art/ResistorAdorn HomeView/Art/CapacitorAdorn HomeView/Art/LEDAdorn HomeView/Art/EquationAdorn \
		HomeView/Art/MiscellaneousAdorn; do
	cp "$name@2x.png" "$out/$(basename "$name").png"
done
magick Perfboard/Images.xcassets/AppIcon.appiconset/Icon-1024.png -resize 180x180 "$out/icon.png"
