# Texture sources

## Poly Haven CC0 scans (downloaded 2026-11-13 with the user's yes)

All 4K JPG, licence CC0 1.0, from https://polyhaven.com. 205 MB in total. Each folder holds
`albedo.jpg` (diff), `normal_gl.jpg` (nor_gl), `roughness.jpg` (rough) and `displacement.jpg` (disp), from
`https://dl.polyhaven.org/file/ph-assets/Textures/jpg/4k/<id>/<id>_<map>_4k.jpg`.

| Folder | Asset page | MB | Serves |
|---|---|---|---|
| `cc0/ph_wood_planks_grey` | https://polyhaven.com/a/wood_planks_grey | 11 | Gateway and hall timber (M01) |
| `cc0/ph_weathered_planks` | https://polyhaven.com/a/weathered_planks | 31 | Bridge deck, rails and trestles (M02), roof shingles (M03, tinted dark) |
| `cc0/ph_lichen_rock` | https://polyhaven.com/a/lichen_rock | 41 | Cliffs, bedrock, boulders, distant crags (M05) |
| `cc0/ph_mossy_rock` | https://polyhaven.com/a/mossy_rock | 47 | Lantern, plinths, steps, path slabs, footings (M04) |
| `cc0/ph_forest_ground_04` | https://polyhaven.com/a/forest_ground_04 | 46 | Soil mantle (M06) |
| `cc0/ph_moss_wood` | https://polyhaven.com/a/moss_wood | 28 | Moss colour on wood and stone (M07) |

The normal maps are not used: wood is mapped with swapped UV axes, so relief comes from the displacement maps (bump and true
displacement), which have no tangent-space dependency.

## From the user's package (de-lit by `prep_textures.py`)

`user/*_color.png`, `user/*_detail.png`, 1024 px, from `reference/shrine-mountain-complete/shrine-assets/materials/`.
Used at low weight: timber detail, granite colour and detail, soil colour, moss detail.

## Generated (`gen_textures.py`)

`gen/pine_needles.png`: needle-fan alpha card for the pines.
