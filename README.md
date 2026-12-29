# Iran Airspace Atlas

A bilingual Persian and English educational website examining reported airport damage and regional aviation disruption from 28 February to 8 April 2026.

Open `index.html` or visit the published GitHub Pages site. The application is static and requires no backend. Satellite basemap tiles and externally linked media require internet access. Dated comparison imagery is embedded in the page.

## Data and interpretation

Evidence dates, report dates and image capture dates are shown separately. Schematic flight arrows are presentation graphics. Marine symbols identify broad reported regions. The sources and uncertainty notes in the application accompany the findings.

The CSV files provide daily aviation data and selected airport, imagery, fleet and regional records. Definitions and geographical coverage differ across aviation datasets.

## Attribution

Map display uses Leaflet. Overview boundaries use Natural Earth via world-atlas. The font is Vazirmatn. Their license texts are included in `licenses/`.

Contains modified Copernicus Sentinel data (2026), rendered through Microsoft Planetary Computer. Landsat imagery courtesy of the U.S. Geological Survey. Esri World Imagery and external media retain their respective credits in the application. External links do not grant redistribution rights to their content.

## Interface design
A light editorial design with a restrained blue palette, clear typography and responsive presentation controls. The overview map is drawn from the Natural Earth boundaries already bundled with the project.

## Web loading
The web release uses separate content-addressed scripts, fonts and satellite images. Heavy sections and basemap imagery load as needed. The downloadable standalone HTML remains available separately for offline comparison imagery.
