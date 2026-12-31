# Precious Ebiendele

## Preview

Extract the ZIP and open `index.html` in a browser. The site works without installing a framework or downloading any fonts.

## Edit

* Change the biography, links, research descriptions, and papers in `index.html`.
* Adjust colors and spacing at the top of `styles.css`.
* `site.js` handles the menu, color theme, map comparison, equation explanations, citation viewer, and hourly satellite sequence.
* Keep the original photos and dust figure in `assets/`. The homepage shows the cropped AGU photo first, followed by the NASA exhibit. Both photos use the original curved frame. Select either photo to open the original. When replacing a photo, update its link, dimensions, caption and alternative text in `index.html`.
* The `agu-foreground` clip in `index.html` follows the person and letters in this specific AGU photo. Remove or update the clip when replacing it. The NASA frame uses the edges of the same photo for the side margins. Its image path also appears in `styles.css`.
* When adding a paper, give its article a unique data-key that matches its citation script ID. Add the same BibTeX record to `assets/selected.bib`.

## GitHub Pages

The files are ready to use as a static site. Keep `index.html`, `styles.css`, `site.js`, `.nojekyll`, and `assets/` together at the root of the directory you choose to publish. All local URLs are relative. No build command is required.

## Credits

The California map viewer uses the supplied WRF-Chem aerosol optical depth figure in `assets/wrf-chem-california-aod550.webp`. The individual views use the original panel locations and legends. If replacing that figure, update the coordinates in `addMapSelector` and the `.map-strip` styles together.

The recognisable software logos come from Devicon and NCAR/UCAR. Their sources and the Devicon MIT license are in `assets/tools/`.

The layout was inspired by [Bedimcode’s Alexa portfolio](https://github.com/bedimcode/responsive-portfolio-website-Alexa). The bundled Poppins webfonts are licensed under the SIL Open Font License in `assets/fonts/Poppins-OFL.txt`.

The site starts in dark mode. Visitors can switch to a white background with the sun icon. The browser remembers this choice when local storage is available.

The Earth diagram in `assets/earth-system.svg` was created for this site. It uses an original AI-generated illustration with a mathematically projected grid and typeset equations. The coastlines and atmospheric features are illustrative. The self-contained SVG is included in this archive. Its center supplies the fallback illustration while the rotating Earth loads. To change the equations, update both the live MathML and the standalone figure.

The live globe uses an orthographic view of a sphere. Its map combines [Natural Earth II shaded relief and water](https://www.naturalearthdata.com/downloads/50m-raster-data/50m-natural-earth-2/) with cloud cover from [NASA’s Blue Marble (2002)](https://science.nasa.gov/earth/earth-observatory/the-blue-marble-true-color-global-imagery-at-1km-resolution/). Cloud data by Reto Stöckli, NASA Goddard Space Flight Center. The globe is an illustration with a schematic grid. It does not show current weather.

The renderer and map are bundled in `assets/globe.js`. The `period` variable sets milliseconds per rotation. The default is 120000, or two minutes. Rotation pauses when the globe is off screen, in a background tab, or behind an equation dialog. Visitors with reduced motion enabled see a still globe.

The seven atmospheric equations use a local hydrostatic formulation in height coordinates. See [Peter Lynch’s lecture notes](https://maths.ucd.ie/~plynch/LECTURE-NOTES/DYNAMIC-Met-2004/Lecture-04.pdf) and [The Spectral Dynamical Core](https://math.nyu.edu/~gerber/pages/climod/GFDL_spectral_core.pdf). The equations are written in native MathML with Latin Modern Math. The original font and its GUST Font License are in `assets/fonts/`.

The October 11, 2021 time sequence displays the original twelve panels of Figure S3 from [Ebiendele et al. (2026), Characterization and Meteorological Drivers of Dust Events Over California’s Central Valley](https://doi.org/10.1029/2026JD046348).
