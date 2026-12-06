# Compact TrackNet for short web demos

The web app now defaults to compact TrackNet. It never automatically loads the original 256-channel model. Model weights are not bundled: the upstream WhiteMasky/TrackNet repository does not display a license, so verify permission before redistributing any weights, including converted weights.

## One-time setup (Mac)

Download the original ONNX model for authorized local use from https://github.com/WhiteMasky/TrackNet/blob/main/model.onnx (use Download raw file). Save it as model.onnx in Downloads.

In your local TennisReportCV checkout:

```sh
git pull
python3 -m venv .venv
source .venv/bin/activate
python -m pip install onnx
python models/compact_tracknet.py ~/Downloads/model.onnx ~/Downloads/tracknet-compact.onnx
```

On the web app, select the converted file under Compact TrackNet ONNX. Click Test TrackNet once before processing. Test only checks synthetic inference, not tracking accuracy. The model file remains local and is not uploaded.

## Recommended 10-second demo

- Player sampling: 5–10 fps.
- TrackNet sampling: 10 fps (5 fps for a slower computer).
- Source video frame rate: match the original footage (24, 30 or 60 fps).
- Enable player and ball tracking. Leave pose, racket and automatic strokes off initially.
- Start with 2–3 seconds to establish speed and coverage before a 10-second clip.

Sparse sampling uses three adjacent source-time frames for each inference when the selected output sampling rate is lower than source cadence. This avoids unnecessarily increasing the time between the model's three input frames. The app estimates processing cost from the first five samples and stops if the average exceeds 1.5 seconds, retaining partial results. This is a heuristic, not a hard memory or runtime guarantee.

## Model contract and limits

The converter expects float32 [1,256,360,640] output and appends ArgMax over classes and a uint8 cast. Output becomes [1,360,640], 225 KiB rather than 225 MiB. This preserves the original class selection but does not remove all large intermediate tensors or make the model itself 1024 times faster. Validate preprocessing and detection accuracy on actual footage. Use the original model only for local conversion, not as a browser inference model.

A hosted compatible compact file may be placed at models/tracknet-compact.onnx only if redistribution is authorized. Otherwise select the converted model locally each session.
