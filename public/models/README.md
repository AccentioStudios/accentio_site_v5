# 3D models (public)

GLB/GLTF assets served at `/models/<file>`.

- **`accentio_rocket.glb`** — the rocket (first asset). Drop the file here.
  Loaded by `src/app/_three/rocket-model.tsx` from `/models/accentio_rocket.glb`.
  Until the file exists, the debug page (`/debug/rocket`) shows a placeholder rocket.

Note: rendered **flat** (model's own materials) for now — toon shading is deferred.
