import 'dart:ui';

import '../easing.dart';
import '../svg.dart';
import 'line_motion.dart';
import 'line_scene.dart';

/// The colours of a line icon.
typedef LineInks = ({Color dark, Color light, Color area, Color? badge});

const Rect _box = Rect.fromLTRB(-6, -6, 30, 30);

/// Draws [scene] on the 24-unit grid, its parts moved by [poses].
void paintLine(Canvas canvas, LineScene scene, Map<String, LinePose> poses, LineInks inks) {
  final all = poses['all'];
  canvas.save();
  var layered = false;
  if (all != null) {
    final a = clamp01(all.a ?? 1);
    if (a == 0) {
      canvas.restore();
      return;
    }
    canvas.transform(all.matrix);
    if (all.window case final w?) canvas.clipRect(w);
    if (a < 1) {
      canvas.saveLayer(_box, Paint()..color = Color.fromRGBO(0, 0, 0, a));
      layered = true;
    }
  }
  for (final item in scene.items) {
    if (item.masks.isEmpty) {
      _paint(canvas, scene, item.op, poses, inks, all, BlendMode.srcOver);
      continue;
    }
    if (_opacity(item.op, poses) == 0) continue;
    canvas.saveLayer(_box, Paint());
    _paint(canvas, scene, item.op, poses, inks, all, BlendMode.srcOver);
    for (final mask in item.masks) {
      // Shapes that only hide are cut straight out of the layer. One that shows again what others
      // hid needs the mask put together first.
      if (mask.every((op) => op.ink == LineInk.cut)) {
        for (final op in mask) {
          _paint(canvas, scene, op, poses, inks, null, BlendMode.dstOut);
        }
      } else {
        canvas.saveLayer(_box, Paint()..blendMode = BlendMode.dstIn);
        canvas.drawRect(_box, Paint());
        for (final op in mask) {
          _paint(canvas, scene, op, poses, inks, null, op.ink == LineInk.cut ? BlendMode.dstOut : BlendMode.srcOver);
        }
        canvas.restore();
      }
    }
    canvas.restore();
  }
  if (layered) canvas.restore();
  canvas.restore();
}

double _opacity(LineOp op, Map<String, LinePose> poses) => clamp01(poses[op.key]?.a ?? (op.ghost ? 0 : 1));

/// Draws one shape. [all] is the pose of the whole drawing, for a shape that is part of it.
void _paint(Canvas canvas, LineScene scene, LineOp op, Map<String, LinePose> poses, LineInks inks, LinePose? all, BlendMode blend) {
  final opacity = _opacity(op, poses);
  if (opacity == 0) return;
  final pose = poses[op.key];
  // A dash and a bend come from the part's own motion, or else from the whole drawing's.
  final drawn = scene.fill ? null : pose?.w ?? all?.w;
  final strokes = op.width > 0 && (drawn ?? 1) >= 0.01;
  if (!op.filled && !strokes) return;
  final bend = pose?.bend ?? all?.bend;
  final path = bend == null ? op.path : op.path.transform(bend);
  final color = switch (op.ink) {
    LineInk.cut || LineInk.keep => const Color(0xFF000000),
    _ when op.badge && inks.badge != null => inks.badge!,
    LineInk.dark => inks.dark,
    LineInk.light => inks.light,
    LineInk.area => inks.area,
  };
  // Fill and stroke fade as one.
  final together = opacity < 1 && op.filled && strokes;
  canvas.save();
  if (pose != null) {
    canvas.transform(pose.matrix);
    if (pose.window case final w?) canvas.clipRect(w);
  }
  if (op.matrix case final m?) canvas.transform(m);
  if (together) {
    canvas.saveLayer(
      null,
      Paint()
        ..blendMode = blend
        ..color = Color.fromRGBO(0, 0, 0, opacity),
    );
  }
  final paint = Paint()
    ..color = together ? color : color.withValues(alpha: color.a * opacity)
    ..blendMode = together ? BlendMode.srcOver : blend;
  if (op.filled) canvas.drawPath(op.evenOdd ? (Path.from(path)..fillType = PathFillType.evenOdd) : path, paint);
  if (strokes) {
    paint
      ..style = PaintingStyle.stroke
      ..strokeWidth = op.width
      ..strokeCap = op.butt || op.filled ? StrokeCap.butt : StrokeCap.round
      ..strokeJoin = op.miter ? StrokeJoin.miter : StrokeJoin.round;
    final on = drawn == null ? 1.0 : clamp01(drawn);
    if (on >= 1 && op.normalized) {
      canvas.drawPath(path, paint);
    } else {
      final unit = op.normalized ? (bend == null && op.source != null ? op.source!.length : pathLength(path)) : 1.0;
      canvas.drawPath(drawn == null ? path : dashPath(path, [on * unit, 2 * unit], 0), paint);
    }
  }
  if (together) canvas.restore();
  canvas.restore();
}
