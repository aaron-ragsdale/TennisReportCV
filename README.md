# TennisReportCV

Local-first multimodal tennis film analysis: empirical extraction, a coding studio, and scouting dashboards.

## Desktop prototype (macOS, Windows, Linux)

Install Node.js 22 LTS or newer and Git. From a terminal:

```sh
git clone https://github.com/aaron-ragsdale/TennisReportCV.git
cd TennisReportCV
npm install
npm start
```

If you already have a clone, run `git pull`, then `npm install` and `npm start`.

Use the desktop window like the web application. Start with short clips (2–5 s for TrackNet), check model readiness, process, then transfer to the coding studio. Save the session and open scouting. The desktop build currently runs models sequentially and limits a batch to 300 seconds, or 120 seconds when TrackNet is selected. These are experimental limits, not a performance guarantee.

## Local models and offline operation

Runtime JavaScript and WASM are installed by npm. The model weights themselves are not included in this repository. First-run model downloads may require internet access. For offline operation, use **TennisReportCV → Open local models folder** and install authorized compatible weights:

| Location within local models folder | Contents |
| --- | --- |
| tracknet-compact.onnx | Compact TrackNet output (recommended) |
| tracknet.onnx | Original compatible TrackNet model |
| coco/model.json | COCO-SSD mobilenet_v2 TensorFlow.js graph model, plus every shard referenced by its weightsManifest in the same relative paths |
| movenet/model.json | MoveNet SinglePose Lightning TensorFlow.js graph model, plus every referenced shard |
| eng.traineddata.gz | Tesseract English OCR language data |

The app falls back to its existing online model sources when a local model is not found. The TrackNet local file selector is still supported. See [TrackNet conversion and licensing notes](models/README.md). Do not redistribute model weights without checking applicable permissions. YouTube and remote URLs require connectivity; use local MP4 footage for the most dependable offline demo. Verify each selected model with the network disconnected before relying on offline use.

Desktop uses a fixed loopback origin at port 43187, an isolated renderer with Node integration disabled, and persistent IndexedDB in a dedicated Electron session. Web and desktop browser storage are separate: use JSON export/import and reattach the original video to migrate a project. Local video and results may be stored in IndexedDB; export important work.

## Build an installer locally

```sh
npm run dist        # unpacked app
npm run dist:mac    # macOS DMG (on Mac)
npm run dist:win    # Windows NSIS (on Windows)
```

Builds are unsigned development builds unless signing is configured. No installer is published by this initial change.

## Current scope

This is a desktop adaptation of the current web app, not yet a native inference/FFmpeg rewrite. Browser GPU/WASM inference remains in use; model execution is sequential for memory safety. The coding and scouting workflows are preserved. Model accuracy, offline weights, installation and full video processing need device-level validation. Native decoding, long-match chunking/checkpoints and native ONNX acceleration are future improvements.
