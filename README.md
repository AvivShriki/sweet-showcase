# SWEET — product showcase

A cinematic single-page showcase for one device. Visual prototype only: it
sells nothing, takes no details, and carries no product specification.

## What it is

| | |
|---|---|
| Hero | The device rebuilt in 3D — its outline traced from the photograph and extruded — turning a full circle as the page scrolls |
| Two Sides | The lit display on one face, the woven panel on the other |
| Stack | One HTML file, plain CSS, ES modules. Three.js from a CDN is the only dependency |

The cinematic component is the one written for an earlier project, reused
here with the product swapped in rather than rebuilt.

## The photographs

Eight phone photographs taken on an office desk. Each one was cut from its
background, straightened by the silhouette's own axis, and had the brass
mouthpiece neutralised to black. `assets/img` holds the results; the camera
originals stay out of this repository.

## Still open

The product name is a placeholder taken from the logo on the device. There
are no colour variants yet — the section is written and waiting on
photographs, and appears as soon as `colors` in `assets/js/product.js` has
entries in it.

## Running it

```bash
python3 -m http.server 8120
```
