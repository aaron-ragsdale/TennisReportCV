# TrackNet model hosting

The app checks `models/tracknet.onnx` before falling back to the upstream WhiteMasky/TrackNet model. Do not redistribute the upstream weights until permission or an applicable license covering the weights is verified. The original repository does not display a license. A compatible model with verified redistribution rights can be placed here as `tracknet.onnx`. The current adapter expects float32 NCHW [1,9,360,640] input and a 256-class 640×360 heatmap. Validate preprocessing and output against the chosen weights before deployment. Users may also select a local ONNX file in the app.

Source: https://github.com/WhiteMasky/TrackNet
