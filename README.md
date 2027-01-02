# MeshPilot · OBJ Preflight

Simplify a static GLB while keeping materials, textures and UVs. Open **OBJ, STL, GLB or glTF** in your browser, check triangle budgets, simplify geometry and compress textures. Your files stay on your device.

[**Drag the live before-and-after slider →**](https://maisamakife1-ai.github.io/obj-preflight/glb-optimizer.html) · [Try the sample robot](https://maisamakife1-ai.github.io/obj-preflight/) · [Guided examples](https://maisamakife1-ai.github.io/obj-preflight/guide.html) · [Download for offline use](https://github.com/maisamakife1-ai/obj-preflight/releases/latest) · [Blender add-on](meshpilot_blender.py) · [First contributions](#contribute)

[![Orbit before and after a manual reduction from 5,760 to 1,626 triangles](orbit.svg)](https://maisamakife1-ai.github.io/obj-preflight/index.html#orbit)

## New in 0.6.0

- **One click**. [Open Orbit](https://maisamakife1-ai.github.io/obj-preflight/index.html#orbit), select a game profile and choose **Optimize automatically**. Inspect the result before saving. The target is at most 75% of the input, lowered to fit your budget in 5% steps with a 5% minimum. Tiny models under 20 triangles keep their target at 100%. Topology can limit the actual reduction.
- **Live Texture mode**. Rotate both models with base color and UVs. This is an approximate RGB preview with repeat wrapping, no alpha compositing, normal mapping or full PBR. Check final shading in your engine. Preview limits are 100,000 triangles, 512 primitive instances, 16 maps, 1,024 px per edge and four megapixels total. The full export is independent of display resolution.
- **Smaller GLBs**. Automatic optimization tries resizing dedicated base-color PNGs and re-encoding JPEGs at 84% browser quality. JPEG is lossy. It keeps each original if the replacement is larger. Shared data maps stay unchanged. Use manual Preview to preserve image bytes.
- **Batch GLBs**. Drop supported scenes together. Choose Batch ZIP → Optimize GLB / glTF. Up to 12 scenes and 48 MiB output. A manifest records actual results. No partial ZIP is saved on failure.
- **STL**. Open binary or ASCII STL and export a binary copy. Check units and watertightness in a slicer. The budget fit score is 100 times budget divided by actual triangles or image edge, rounded down and capped at 100. It cannot predict performance.
- **Offline and themes**. Toggle light controls with the sun button. Supported browsers can install the HTTPS workbench through their app menu. The offline cache stores published files only. The standalone ZIP works without installation.

[![MeshPilot compares Pip at 15,120 triangles with a 3,851-triangle preview in the same pose](meshpilot-comparison.jpg)](https://maisamakife1-ai.github.io/obj-preflight/)

**Reproduce this result** · Choose **Mobile** under Preset, click **Preview**, then **Compare side by side**. Drag the right view to rotate both. Pip dropped from 15,120 to 3,851 triangles in this run. Inspect the antenna and edges to see what changed.

Free under the [MIT license](LICENSE). No sign-in, API keys or uploads. Simplify a textured GLB or export geometry-only OBJ copies. Keep your originals.

## Pick a tool

[GLB optimizer](https://maisamakife1-ai.github.io/obj-preflight/glb-optimizer.html) · [OBJ polygon reducer](https://maisamakife1-ai.github.io/obj-preflight/obj-polygon-reducer.html) · [glTF to GLB](https://maisamakife1-ai.github.io/obj-preflight/gltf-to-glb.html) · [Roblox mesh optimizer](https://maisamakife1-ai.github.io/obj-preflight/roblox-mesh-optimizer.html) · [Blender mesh checker](https://maisamakife1-ai.github.io/obj-preflight/blender-mesh-checker.html) · [Mesh repair](https://maisamakife1-ai.github.io/obj-preflight/mesh-repair.html)

**Orbit, a textured GLB** · [Open the same knot](https://maisamakife1-ai.github.io/obj-preflight/index.html#orbit) and click **Preview**. A 25% target produced 1,626 triangles from 5,760 in our test. Both GLBs reopened in Blender with the striped texture, material and UV layer. The interactive demo shades this built-in sample. Choose Texture in the workbench for base color. File sizes can vary by PNG encoder.

Tried a real asset? [Share the format, engine and outcome](https://github.com/maisamakife1-ai/obj-preflight/issues/new) if you like. Issues are public. Leave out private models, paths, keys and identifying details.

## Simplify a GLB without stripping materials

**Try without your own files** — Open [MeshPilot](https://maisamakife1-ai.github.io/obj-preflight/), choose **Examples → GLB lab**, keep the default 50% and click **Preview**. The sample goes from 512 to 256 triangles. Choose **Save preview GLB → Save GLB**. In Blender Material Preview, look for a mint checkerboard with an orange center.

1. Choose **Import files** and select the static `.gltf`, its `.bin` and matching PNG or JPEG files together. Use plain filenames in one directory. You can also start with a self-contained GLB.
2. Pick the model card. Leave **Keep materials & textures** enabled, set the target and click **Preview**. The viewer compares geometry from the actual export. Choose Texture to inspect the base-color map. Inspect the silhouette and triangle count.
3. Choose **Save preview GLB** to save that exact preview. After changing the slider, run Preview again to update it. Choose **Pack source GLB** instead for the original triangles with their textures.
4. Check the file size. Open it in Blender using **File → Import → glTF 2.0** and switch to Material Preview. Check the UV seams before distributing it. The GLB size comparison includes referenced local companion files once each.

The reducer works within each material primitive, fixing borders and protecting UV orientation. Retained vertices keep their original attributes. Triangle targets are approximate. Small parts, open borders, seams or non-indexed triangles can prevent reduction. Check for distorted textures, shading changes and intersections before replacing the original. Preview supports up to 100,000 triangles. The OBJ batch options, LOD packs and Auto repair omit materials.

Use one static scene with all nodes and meshes in use, triangle primitives, core glTF 2 materials and embedded or local PNG/JPEG textures. No extensions, morph targets, animation, skins or cameras. The packed file must fit 12 MiB. Custom extras are removed. Names and image metadata can remain.

## Which tool should I use?

| Goal | Try this | Check before shipping |
| --- | --- | --- |
| Reduce several props | Import them together, choose a keep percentage, then **Batch ZIP → Optimize originals**. | Open the ZIP manifest for actual counts and sizes. Outputs are geometry-only OBJ files. |
| Reduce texture size | Open **Examples → Texture lab**, choose **Compare WebP** and move the comparison slider. | Inspect grid labels at the new resolution. Compare WebP bytes with estimated decoded GPU memory. |
| Meet a game budget | Pick an engine profile, enter your own limit and read **Next step**. | A smaller file need not use less GPU memory. Profile the result in your engine. |

### Engine checks

- **Roblox Studio** — Try one OBJ prop with the Roblox profile. Import a copy into Studio and compare its scale and silhouette with the original. Keep your source for materials.
- **Unity** — Use the Unity profile, preview several percentages and export an LOD pack. Import copies, assign each mesh to an LOD Group and move the camera through each transition.
- **Unreal** — Preview against the Unreal budget and inspect thin edges in Wireframe. Check the imported copy in the Static Mesh Editor for scale, normals and collision before replacing a prop.
- **Blender** — Reopen the packed GLB and inspect the material in the Shader Editor. For LOD work on the original scene, see the [optional add-on](#blender-add-on).


## Try it in your browser

1. Orbit **Pip**, the sample robot. Switch to Wireframe or Normals. Set a smaller triangle budget to see how far the model is over target.
2. Choose **Preview** to compare the estimated and actual triangle count. **Reset** restores the source. **LOD pack** exports geometry at full detail and roughly 50% and 25%, with a manifest showing actual counts.
3. Under **Examples**, open the repair lab to inspect invalid and duplicate faces. Try **Auto repair** to weld identical positions and remove unused positions. The viewer already skips unusable faces.
4. Drop in local OBJ, GLB or glTF files, PNGs, JPEGs or WebPs. Use **Report** for the asset list and findings or **Batch ZIP** to collect mesh previews. Select an image to check dimensions and save a resized PNG. Images are checked separately from meshes.

### Compare a lighter copy

Pick **Mobile** (25%), **Balanced** (50%), **Detail** (80%) or **Fit budget** and click **Preview**. Choose **Compare side by side** and drag the right view to rotate both. The left view shows the source after invalid faces were filtered. Fit budget rounds down to a 5% step with a 5% minimum. Check the actual count before shipping.

- **GLB and glTF 2.0** · Import static triangle scenes with float positions. Choose a matching local .bin alongside a .gltf, or use embedded data. No network requests for missing files. Use plain uncompressed files without required extensions, sparse data, morph targets, skins or animations. The viewport starts in geometry mode. Save preview GLB keeps the simplified scene’s materials. Pack source GLB uses the original scene. The Python CLI remains OBJ-only.
- **Auto repair** · Exact welding can join seams. Reversed duplicate faces may be intentional. Check the preview before saving. Repair and simplification each start from the source. To simplify a welded mesh, export and reopen it first.
- **Textures** · Use **Compress WebP** to export a resized copy at the chosen quality in supported browsers. Compare the actual file sizes. For lossless encoding use PNG.
- **Report** · Save a readable text summary or JSON for all open assets. Size estimates describe geometry buffers and decoded pixels, without measuring FPS. Reports contain filenames.

Prefer to work offline? Get the MeshPilot ZIP from [Releases](https://github.com/maisamakife1-ai/obj-preflight/releases/latest). Extract it and open `docs/index.html` in a modern desktop browser. Keep the files together. With a local file URL, processing runs on the main thread, so large reductions may briefly pause the interface.

| Target profile | Starting triangle budget | Longest image side |
| --- | ---: | ---: |
| Roblox | 20,000 | 1,024 px |
| Mobile | 8,000 | 1,024 px |
| Unity | 40,000 | 2,048 px |
| Unreal | 80,000 | 4,096 px |
| Godot | 30,000 | 2,048 px |

These are editable project examples, not engine limits. Buffer estimates use 32 bytes per vertex and 12 per triangle. Image estimates assume 4 bytes per pixel before compression and mipmaps. Measure actual memory and frame time in your engine.

### Export limits

**Keep your original assets.** OBJ exports include positions and triangle indices only. They omit materials, UVs, supplied normals, vertex colors and groups. Reversed duplicate faces are also skipped. The repair tool removes invalid geometry without guessing how to fill holes. Vertex clustering can distort shapes, open seams or leave small parts unchanged. Check each result before replacing anything.

A browser session holds up to 24 assets, each at most 12 MiB. Each selection is limited to 64 files and 64 MiB total, including companion files. Six independent 11 MiB OBJ files total 66 MiB, so select three at a time (33 MiB per selection). Keep each glTF file together with its required companions. One OBJ may contain up to 250,000 positions and 250,000 requested triangles, with 256 corners per polygon. The session holds up to 400,000 triangles and 500,000 positions. Triangulate exceptionally complex polygons first. Browser reduction is capped at 100,000 triangles. Static images are limited to 32 megapixels per image and 64 megapixels per session. Reports include filenames.

## Blender add-on

In Blender Preferences, under Add-ons, choose **Install from Disk** and select the extracted `meshpilot_blender.py` file. Enable MeshPilot. In Object Mode select a mesh and open the 3D Viewport sidebar with **N → MeshPilot**.

- **Check selected meshes** reports evaluated triangle counts, unused positions, zero-area triangles and oversized images referenced by top-level Image Texture nodes.
- **Create LOD copies** puts two copies with editable Decimate modifiers in a new collection. They start hidden in the viewport and render. Reveal them individually in the Outliner. They share the base mesh, so make the mesh single-user before manually editing vertices or applying a modifier.

Tested in Blender 4.3.2 in background mode. A 960-triangle test sphere yielded 480 and 240 triangles with default ratios. Actual counts depend on geometry and modifiers.

## Python CLI

Check one Wavefront OBJ or an entire export folder. The Python CLI validates source records and never rewrites assets. Its estimates include index-valid duplicate or degenerate faces. The browser shows surviving triangles after filtering, so these counts can differ on damaged input.

## First run

Unzip the source and open a terminal in the folder containing `preflight.py`. On Windows you can use `py` in place of `python`.

```sh
python preflight.py tile.obj
python test_demo.py
```

The sample tile has four vertices and two triangles. The demo shows why a different four-vertex export fails on line 6.

| Face on line 6 | Result |
| --- | --- |
| `f 1 3 5` | Vertex 5 does not exist. Only the first triangle counts. |
| `f 1 3 4` | The two triangles share a diagonal and fill the square. |

The [six-line example](https://maisamakife1-ai.github.io/obj-preflight/repair.html) shows the repair. The [demo](test_demo.py) supplies both versions. The checker leaves your assets unchanged.

## Check a folder or a single file

Replace assets/ with your export folder. Choose your own limit. The checker applies it to each mesh independently.

```sh
python preflight.py --budget 3000 assets/
python preflight.py --json --budget 3000 assets/ > report.json
python preflight.py --json --budget 1 tile.obj
```

The final command deliberately fails. Here's its report, formatted for readability.

```json
{
  "passed": false,
  "files": [
    {
      "name": "tile.obj",
      "vertices": 4,
      "estimated_triangles": 2,
      "issues": ["triangle budget exceeded by 1"]
    }
  ]
}
```

Use the process exit code in a build. **0** means clean, **1** means findings or unreadable inputs, and **2** means invalid command usage. An empty folder fails so a mistaken path cannot silently pass. Unreadable inputs have null counts.

Folder scans include nested .obj files regardless of extension case, skip nested links and use a stable name order. Explicit input paths are trusted. Use a stable local folder. The checker stores geometry for each current file in memory and buffers the full JSON report. Reports include filenames, so check them before sharing.

Run `python preflight.py --unused tile.obj` to report valid vertices that no
index-valid face references. The sample reports `0 unused vertices`. An unused
vertex count does not affect the exit status.
With `--json --unused`, each file report includes an `unused_vertices` field.
It is `null` when the file could not be read.

To see a nonzero count, save these five lines as `extra.obj` next to `preflight.py`:

```text
v 0 0 0
v 1 0 0
v 0 1 0
v 1 1 0
f 1 2 3
```

Run `python preflight.py --unused extra.obj`. The last line reads `1 unused vertex`
because the triangle uses only vertices 1, 2 and 3. Delete just the fourth vertex
line (`v 1 1 0`) and run the command again to see `0 unused vertices`.

## What gets checked

Use UTF-8 files with vertices before faces and one record per line. Positive and relative position indices work. The checker flags invalid positions, missing references, repeated corners, faces sharing identical index sets and zero-area triangles. Intentionally double-sided faces can trigger a warning.

Estimates count n−2 triangles per index-valid face, including duplicates and degenerate triangles. UVs, normals, materials, self-intersections and polygon area are unchecked. Triangulate before export for triangle area checks. Passing does not guarantee successful import.

## Contribute

[**Pick an open starter task**](https://github.com/maisamakife1-ai/obj-preflight/issues?q=is%3Aissue%20is%3Aopen%20label%3A%22good%20first%20issue%22) · [Contributor guide](CONTRIBUTING.md)

For a UI change, start with Pip and share a before-and-after screenshot. For a parser fix, include a tiny synthetic file and its expected result. Check the issue for work in progress before you start.

Run `python -m unittest -v` from the project root for CLI tests. Run `node test_geometry.cjs` and `node docs/test_formats.cjs` with a modern Node.js for the browser geometry tests.

Keep private assets, filenames and credentials out of reports.

MIT licensed. Built with AI assistance.

## Changelog and contributor roadmap

| Version | Changes |
| --- | --- |
| 0.6.0 | Automatic optimization, interactive color, GLB batching, STL, scoring, themes, browser installation and archive checks |
| 0.5.1 | Orbit comparison and six offline guides |
| 0.5.0 | Material-preserving simplification and offline ZIP |

Start with a small synthetic example and its expected result. Useful next steps include sampler wrap test fixtures, transparent material previews and checking STL units across slicers. See [beginner issues](https://github.com/maisamakife1-ai/obj-preflight/issues?q=is%3Aissue%20is%3Aopen%20label%3A%22good%20first%20issue%22) and [security reporting](SECURITY.md). Keep private models and personal information out of public threads.

Run `python test_offline.py` to build the release archive from an explicit file list. CI checks the local links, ZIP, Python and Node suites. Browser smoke tests run on owner pushes.
