"""Convert original TrackNet logits to uint8 class maps without retraining."""
import argparse
from pathlib import Path
import onnx
from onnx import helper, TensorProto

def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("input")
    p.add_argument("output")
    args = p.parse_args()
    if Path(args.input).resolve() == Path(args.output).resolve():
        p.error("Use a different output path.")
    m = onnx.load(args.input)
    onnx.checker.check_model(m)
    if len(m.graph.output) != 1:
        raise ValueError("Expected exactly one output")
    out = m.graph.output[0]
    dims = [d.dim_value for d in out.type.tensor_type.shape.dim]
    if dims not in ([1,256,360,640], [1,256,230400]) or out.type.tensor_type.elem_type != TensorProto.FLOAT:
        raise ValueError(f"Unsupported original output: {dims}; expected float32 [1,256,360,640] or [1,256,230400]")
    names = {v.name for v in list(m.graph.input)+list(m.graph.output)+list(m.graph.value_info)+list(m.graph.initializer)}
    names.update(n for node in m.graph.node for n in list(node.input)+list(node.output))
    for n in ("compact_class_i64","compact_class_u8","compact_flat_u8","compact_shape"):
        if n in names:
            raise ValueError("Output name collision")
    logits = out.name
    flattened = len(dims) == 3
    cast_output = "compact_flat_u8" if flattened else "compact_class_u8"
    m.graph.node.extend([
        helper.make_node("ArgMax", [logits], ["compact_class_i64"], axis=1, keepdims=0),
        helper.make_node("Cast", ["compact_class_i64"], [cast_output], to=TensorProto.UINT8),
    ])
    if flattened:
        m.graph.initializer.append(helper.make_tensor("compact_shape", TensorProto.INT64, [3], [1, 360, 640]))
        m.graph.node.append(helper.make_node("Reshape", [cast_output, "compact_shape"], ["compact_class_u8"]))
    del m.graph.output[:]
    m.graph.output.append(helper.make_tensor_value_info("compact_class_u8", TensorProto.UINT8, [1,360,640]))
    onnx.checker.check_model(m)
    onnx.save(m,args.output)
    print("Saved compact model; output 230400 bytes instead of 235929600 bytes.")
    print("Validate against original model on real footage before relying on it.")
if __name__ == "__main__":
    main()
