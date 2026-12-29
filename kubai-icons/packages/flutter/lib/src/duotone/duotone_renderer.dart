import 'dart:ui';

import '../easing.dart';
import '../svg.dart';
import 'duotone_data.dart';
import 'duotone_motion.dart';

/// The colours of a two-tone icon.
typedef DuoInks = ({Color dark, Color light, Color badge});

const Rect _box = Rect.fromLTRB(-2, -2, 18, 18);

/// Draws [icon] on its 16-unit grid, its layers moved by [poses].
void paintDuotone(Canvas canvas, DuoIcon icon, DuoPoses poses, DuoInks inks) {
  canvas.save();
  if (icon.fit != 1) canvas.transform(poseMatrix(0, 0, 0, icon.fit, icon.fit, 8, 8));
  final all = _move(canvas, icon, poses, 'all');
  if (all > 0) {
    if (all < 1) canvas.saveLayer(null, Paint()..color = Color.fromRGBO(0, 0, 0, all));
    for (final (i, layer) in icon.layers.indexed) {
      final gaps = [
        for (final above in icon.layers.skip(i + 1))
          if (above.gap > 0 && above.part != layer.part) above,
      ];
      final cut = gaps.isNotEmpty || layer.cuts.isNotEmpty;
      if (cut) canvas.saveLayer(_box, Paint());
      canvas.save();
      final opacity = _move(canvas, icon, poses, layer.name);
      if (opacity > 0) {
        final ink = layer.light
            ? inks.light
            : layer.part == 'badge'
            ? inks.badge
            : inks.dark;
        if (layer.clip case final clip?) canvas.clipPath(clip.path);
        _shape(canvas, icon, layer, poses, Paint()..color = ink.withValues(alpha: ink.a * opacity));
        for (final c in layer.cuts) {
          final paint = Paint()..blendMode = BlendMode.dstOut;
          if (c.stroke case final w?) _stroke(paint, w / icon.fit);
          canvas.drawPath(c.shape.path, paint);
        }
      }
      canvas.restore();
      // The gaps the layers above cut round themselves, each where its layer is now.
      for (final above in gaps) {
        canvas.save();
        final opacity = _move(canvas, icon, poses, above.name);
        if (opacity > 0) {
          final paint = Paint()..blendMode = BlendMode.dstOut;
          if (opacity < 1) {
            canvas.saveLayer(null, paint..color = Color.fromRGBO(0, 0, 0, opacity));
            _shape(canvas, icon, above, poses, Paint(), extra: above.gap * 2);
            canvas.restore();
          } else {
            _shape(canvas, icon, above, poses, paint, extra: above.gap * 2);
          }
        }
        canvas.restore();
      }
      if (cut) canvas.restore();
    }
    if (all < 1) canvas.restore();
  }
  canvas.restore();
}

/// Moves the canvas as the part [name] is moved, and returns the part's opacity.
double _move(Canvas canvas, DuoIcon icon, DuoPoses poses, String name) {
  final move = icon.moves[name], v = poses[name];
  if (move == null || v == null) return 1;
  final (ox, oy) = move.origin;
  canvas.transform(poseMatrix(v['x']!, v['y']!, v['r']!, v['s']! * v['sx']!, v['s']! * v['sy']!, ox, oy));
  return clamp01(v['a']!);
}

void _stroke(Paint paint, double width) => paint
  ..style = PaintingStyle.stroke
  ..strokeWidth = width
  ..strokeCap = StrokeCap.round
  ..strokeJoin = StrokeJoin.round;

/// Draws a layer's shape, [extra] wider for a gap.
void _shape(Canvas canvas, DuoIcon icon, DuoLayer layer, DuoPoses poses, Paint paint, {double extra = 0}) {
  final path = layer.shape.path, width = layer.stroke;
  final drawn = (icon.moves[layer.name]?.targets.containsKey('w') ?? false) ? poses[layer.name]!['w']! : null;
  if (width == null) canvas.drawPath(path, paint);
  if (width == null && extra == 0) return;
  // A stroke not yet drawn is left out: its round ends would show as a dot.
  if (drawn != null && drawn < 0.01) return;
  _stroke(paint, round3(((width ?? 0) + extra) / icon.fit));
  if (width == null) paint.strokeCap = StrokeCap.butt;
  if (drawn == null || drawn >= 1) {
    canvas.drawPath(path, paint);
  } else {
    // Dashes count in shares of a stroke's length, and in units round a filled shape, as on the web.
    final unit = width == null ? 1.0 : layer.shape.length;
    canvas.drawPath(dashPath(path, [clamp01(drawn) * unit, 2 * unit], 0), paint);
  }
}
