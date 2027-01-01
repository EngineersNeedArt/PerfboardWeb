#!/bin/sh
# Copies the artwork the web version uses out of the iOS project. Needs ImageMagick.
# Only for when the artwork changes, the results are checked in. Expects the iOS project in ../Perfboard, or else:
#     ./make-art.sh /path/to/Perfboard
set -e
here="$(cd "$(dirname "$0")" && pwd)"
out="$here/art"
cd "${1:-$here/../Perfboard}"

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
		HomeView/Art/MiscellaneousAdorn \
		Art/EquationDivider1 ResistorView/Art/AddAdornment ResistorView/Art/CloseAdornment \
		LEDView/Art/LEDSide LEDView/Art/LEDSideColor LEDView/Art/LEDTop LEDView/Art/LEDTopColor LEDView/Art/LEDSymbol \
		LEDView/Art/LEDSmall LEDView/Art/LEDSmallColor CapacitorView/Art/Capacitor CapacitorView/Art/CapSeriesEquation \
		ResistorView/Art/ResParallelEquation ResistorView/Art/VoltageDivider \
		ResistorView/Art/Resistor1Band ResistorView/Art/Resistor3Band ResistorView/Art/Resistor4Band \
		ResistorView/Art/Resistor5Band ResistorView/Art/ResistorColor \
		ResistorView/Art/ResistorSeriesHeader ResistorView/Art/ResistorSeriesFooter \
		ResistorView/Art/ResistorSymbolVertical ResistorView/Art/ResistorSymbolVerticalShort \
		CapacitorView/Art/CapacitorSeriesHeader CapacitorView/Art/CapacitorSeriesFooter \
		CapacitorView/Art/CapacitorSymbolVertical CapacitorView/Art/CapacitorSymbolVerticalShort \
		ResistorView/Art/ParallelResistorTop ResistorView/Art/ParallelResistorMiddle ResistorView/Art/ParallelResistorOddMiddle \
		ResistorView/Art/ParallelResistorEvenMiddle ResistorView/Art/ParallelResistorBottom ResistorView/Art/ParallelResistorPairBottom \
		CapacitorView/Art/ParallelCapacitorTop CapacitorView/Art/ParallelCapacitorMiddle CapacitorView/Art/ParallelCapacitorOddMiddle \
		CapacitorView/Art/ParallelCapacitorEvenMiddle CapacitorView/Art/ParallelCapacitorBottom CapacitorView/Art/ParallelCapacitorPairBottom; do
	cp "$name@2x.png" "$out/$(basename "$name").png"
done

# These only exist at 1x.
for name in CapacitorView/Art/CapacitorColor ResistorView/Art/GoldBand ResistorView/Art/SilverBand \
		ResistorView/Art/GoldSwatch ResistorView/Art/SilverSwatch; do
	cp "$name.png" "$out/"
done
icon=Perfboard/Images.xcassets/AppIcon.appiconset/Icon-1024.png
magick "$icon" -resize 180x180 -define png:exclude-chunks=date,time "$out/icon.png"
for size in 192 512; do
	magick "$icon" -resize ${size}x$size -define png:exclude-chunks=date,time "$out/icon-$size.png"
done
