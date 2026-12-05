# TrackNet model hosting

The app checks `models/tracknet.onnx` before falling back to the upstream WhiteMasky/TrackNet model. Do not redistribute the upstream weights until permission or an applicable license covering the weights is verified. The original repository does not display a license. A compatible model with verified redistribution rights can be placed here as `tracknet.onnx`. The current adapter expects float32 NCHW [1,9,360,640] input and a 256-class 640×360 heatmap. Validate preprocessing and output against the chosen weights before deployment. Users may also select a local ONNX file in the app.

Source: https://github.com/WhiteMasky/TrackNet

## Compact output for web

Download the original model for authorized local use from its source. In a local checkout, run:

```sh
python3 -m pip install onnx
python3 models/compact_tracknet.py /path/to/model.onnx /path/to/tracknet-compact.onnx
```

Select the resulting file in Advanced TrackNet settings, and choose Compact only. Test TrackNet before running a 2–5 second clip. The converter checks the expected original shape and appends ArgMax (first maximum on ties) and uint8 Cast, preserving the original class selection. The output falls from 225 MiB to 225 KiB; internal intermediate tensors may still be large. The script and browser integration have not been tested with the actual model. Do not publish converted weights without verifying redistribution rights. Automatic mode prefers a hosted compact model but falls back to the original if absent.
