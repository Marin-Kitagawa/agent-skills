import 'dart:math' as math;
import 'dart:typed_data';
import 'dart:ui';

import '../easing.dart';
import '../svg.dart';
import 'layered_colors.dart';
import 'layered_data.dart';

/// How far the shadow spreads and falls, and how soft and deep the light along a top edge is.
const double _shadowBlur = 2, _shadowDrop = 2, _lightBlur = 0.35, _lightDepth = 0.7;

/// More than the drawing and its shadow cover.
const Rect _box = Rect.fromLTRB(-12, -12, 43, 43);

final Path _boxPath = Path()..addRect(_box.inflate(24));

/// Up to this many pixels to a unit, the light along the edges is stacked from sharp copies, which
/// looks the same as blurring it and costs the GPU far less.
const double _stackedUpTo = 5;

/// Where the copies go and how much each adds: points round a circle that spread as far as the
/// blur does, turned so that no two are at the same height.
final List<Offset> _lightCopies = [
  for (var i = 0; i < 6; i++) Offset.fromDirection(math.pi * (i / 3 + 1 / 12), _lightBlur * math.sqrt2) + const Offset(0, _lightDepth),
];
final double _lightShare = 1 - math.pow(0.5, 1 / _lightCopies.length).toDouble();

/// More than the drawing and its shadow cover.
const Rect layeredBox = Rect.fromLTRB(-6, -9, 37, 37);

/// Draws [pose] on the icon's 31-unit canvas, where a unit is [scale] pixels.
void paintLayered(Canvas canvas, LayeredPose pose, LayeredColors colors, {required double scale}) =>
    _Layered(canvas, pose.drawing, pose.values, colors, stacked: scale <= _stackedUpTo)._draw();

/// A shape's outline and the box its gradient runs over.
typedef _Outline = ({Path path, Rect bounds, bool simple});

class _Layered {
  _Layered(this.canvas, this.drawing, this.values, this.colors, {required this.stacked});

  final Canvas canvas;
  final LayeredDrawing drawing;
  final List<double> values;
  final LayeredColors colors;
  final bool stacked;

  void _draw() => drawing.nodes.forEach(_node);

  double _number(String? s, double or) => s == null ? or : SvgReader(s, values).number();

  void _node(LayeredNode n) {
    final opacity = clamp01(_number(n.opacity, 1));
    if (opacity == 0) return;
    canvas.save();
    if (n.transform case final t?) canvas.transform(svgTransform(t, values));
    if (n.clips case final clips?) canvas.clipPath(_joined(clips));
    if (n.outside) _cut(_outline(n.shape!), n.shape!.evenOdd);
    for (final x in n.cuts ?? const <LayeredShape>[]) {
      _cut(_outline(x), x.evenOdd, x.transform);
    }
    // One paint fades by itself, and anything more as a whole.
    final alone = n.shape != null && (n.fill == null || n.stroke == null);
    final layer = n.fade != null || (opacity < 1 && !alone);
    if (layer) canvas.saveLayer(_box, Paint()..color = Color.fromRGBO(0, 0, 0, alone ? 1 : opacity));
    if (n.shadow) _shadow(n);
    if (n.light) {
      _light(n);
    } else {
      _content(n, alone ? opacity : 1);
    }
    if (n.fade case final fade?) {
      final v = SvgReader(fade, values).numbers();
      canvas.drawRect(
        _box,
        Paint()
          ..blendMode = BlendMode.dstIn
          ..shader = Gradient.linear(
            Offset(0, v[0]),
            Offset(0, v[1]),
            [for (var i = 3; i < v.length; i += 2) Color.fromRGBO(0, 0, 0, v[i])],
            [for (var i = 2; i < v.length; i += 2) v[i]],
          ),
      );
    }
    if (layer) canvas.restore();
    canvas.restore();
  }

  void _content(LayeredNode n, double opacity) {
    if (n.children case final children?) {
      children.forEach(_node);
      return;
    }
    final shape = n.shape!, o = _outline(shape);
    if (n.fill case final fill?) {
      canvas.drawPath(o.path, _paint(fill, o.bounds, opacity * _number(n.fillOpacity, 1)));
    }
    final width = n.stroke == null ? 0.0 : _number(n.strokeWidth, 1);
    if (width <= 0) return;
    var path = o.path;
    if (n.dash case final dash?) {
      final unit = n.units == null ? 1.0 : pathLength(path) / n.units!;
      path = dashPath(path, [for (final d in SvgReader(dash, values).numbers()) d * unit], _number(n.dashOffset, 0) * unit);
    }
    canvas.drawPath(
      path,
      _paint(n.stroke!, o.bounds, opacity * _number(n.strokeOpacity, 1))
        ..style = PaintingStyle.stroke
        ..strokeWidth = width
        ..strokeCap = n.roundCap ? StrokeCap.round : StrokeCap.butt
        ..strokeJoin = n.roundJoin ? StrokeJoin.round : StrokeJoin.miter,
    );
  }

  // ---------- Shapes ----------

  _Outline _outline(LayeredShape s) {
    if (s.still) return (s.cache ??= _measure(s)) as _Outline;
    return _measure(s);
  }

  _Outline _measure(LayeredShape s) {
    if (s.kind == ShapeKind.path) {
      final path = parsePath(s.numbers, values);
      if (s.evenOdd) path.fillType = PathFillType.evenOdd;
      return (path: path, bounds: pathBounds(s.numbers, values), simple: s.numbers.lastIndexOf(RegExp('[Mm]')) == 0);
    }
    final v = SvgReader(s.numbers, values).numbers();
    final Rect r;
    final path = Path();
    if (s.kind == ShapeKind.rect) {
      r = Rect.fromLTWH(v[0], v[1], v[2] < 0 ? 0 : v[2], v[3] < 0 ? 0 : v[3]);
      if (v[4] > 0) {
        path.addRRect(RRect.fromRectXY(r, v[4].clamp(0, r.width / 2), v[4].clamp(0, r.height / 2)));
      } else {
        path.addRect(r);
      }
    } else {
      r = Rect.fromCenter(center: Offset(v[0], v[1]), width: 2 * v[2], height: 2 * v.last);
      path.addOval(r);
    }
    return (path: path, bounds: r, simple: true);
  }

  Path _joined(List<LayeredShape> shapes) {
    if (shapes.length == 1 && shapes.first.transform == null) return _outline(shapes.first).path;
    final all = Path();
    for (final s in shapes) {
      if (s.evenOdd) all.fillType = PathFillType.evenOdd;
      all.addPath(_outline(s).path, Offset.zero, matrix4: s.transform == null ? null : svgTransform(s.transform!, values));
    }
    return all;
  }

  /// Leaves [o] out of what is drawn next.
  void _cut(_Outline o, bool evenOdd, [String? transform]) {
    final path = transform == null ? o.path : o.path.transform(svgTransform(transform, values));
    canvas.clipPath(_inverse(path, o.simple || evenOdd));
  }

  /// All of the canvas but [path]. One subpath, or a path filled by the even-odd rule, needs no
  /// more than another subpath round it.
  Path _inverse(Path path, bool simple) => simple
      ? (Path()
          ..fillType = PathFillType.evenOdd
          ..addPath(_boxPath, Offset.zero)
          ..addPath(path, Offset.zero))
      : Path.combine(PathOperation.difference, _boxPath, path);

  // ---------- Paint ----------

  Paint _paint(String token, Rect bounds, double opacity, {Color Function(Color)? change, Float64List? matrix}) {
    final paint = Paint();
    Color made(String t) {
      final c = change == null ? colors[t] : change(colors[t]);
      return opacity < 1 ? c.withValues(alpha: c.a * opacity) : c;
    }

    if (token[0] != '@') return paint..color = made(token);
    final stops = drawing.gradients[int.parse(token.substring(1))], at = <double>[];
    for (final s in stops) {
      final v = clamp01(_number(s.offset, 0));
      at.add(at.isEmpty || v > at.last ? v : at.last);
    }
    return paint
      ..shader = Gradient.linear(bounds.topLeft, bounds.bottomLeft, [for (final s in stops) made(s.color)], at, TileMode.clamp, matrix);
  }

  // ---------- Shadow and light ----------

  /// The one filled shape that [n] draws, if that is all it does.
  LayeredNode? _single(LayeredNode n) {
    if (n.shape != null) return n.fill != null && n.stroke == null && n.fillOpacity == null ? n : null;
    if (n.children case [final one]) {
      if (one.plain) return one;
      final bare = one.transform == null && one.opacity == null && one.cuts == null && one.clips == null && one.fade == null;
      if (one.children != null && one.light && bare && !one.shadow) return _single(one);
    }
    return null;
  }

  /// What a shape inside [n] is moved by, or null when it is [n] itself, which the canvas has moved.
  Float64List? _within(LayeredNode n, LayeredNode shape) =>
      identical(n, shape) || shape.transform == null ? null : svgTransform(shape.transform!, values);

  void _shadow(LayeredNode n) {
    canvas.save();
    canvas.translate(0, _shadowDrop);
    if (_single(n) case final one?) {
      final m = _within(n, one), path = _outline(one.shape!).path;
      canvas.drawPath(
        m == null ? path : path.transform(m),
        Paint()
          ..color = colors.shadow
          ..maskFilter = const MaskFilter.blur(BlurStyle.normal, _shadowBlur),
      );
    } else {
      canvas.saveLayer(
        _box,
        Paint()
          ..imageFilter = ImageFilter.blur(sigmaX: _shadowBlur, sigmaY: _shadowBlur, tileMode: TileMode.decal)
          ..colorFilter = ColorFilter.mode(colors.shadow, BlendMode.srcIn),
      );
      _content(n, 1);
      canvas.restore();
    }
    canvas.restore();
  }

  /// White over [c] in the overlay blend mode.
  static Color _lit(Color c) => Color.from(alpha: 1, red: clamp01(c.r * 2), green: clamp01(c.g * 2), blue: clamp01(c.b * 2));

  /// Draws [n] with light along its top edge: what a copy of it, lower down and blurred, leaves
  /// uncovered is overlaid with white at half strength.
  void _light(LayeredNode n) {
    if (_single(n) case final one?) {
      final m = _within(n, one), o = _outline(one.shape!), path = m == null ? o.path : o.path.transform(m);
      canvas.drawPath(path, _paint(one.fill!, o.bounds, 1, matrix: m));
      canvas.save();
      canvas.clipPath(path);
      final around = _inverse(path, o.simple || one.shape!.evenOdd);
      if (stacked) {
        final lit = _paint(one.fill!, o.bounds, _lightShare, change: _lit, matrix: m);
        for (final by in _lightCopies) {
          canvas.save();
          canvas.translate(by.dx, by.dy);
          canvas.drawPath(around, lit);
          canvas.restore();
        }
      } else {
        canvas.drawPath(
          around.shift(const Offset(0, _lightDepth)),
          _paint(one.fill!, o.bounds, 0.5, change: _lit, matrix: m)..maskFilter = const MaskFilter.blur(BlurStyle.normal, _lightBlur),
        );
      }
      canvas.restore();
      return;
    }
    canvas.saveLayer(_box, Paint());
    _content(n, 1);
    canvas.saveLayer(
      _box,
      Paint()
        ..blendMode = BlendMode.overlay
        ..color = const Color.fromRGBO(0, 0, 0, 0.5),
    );
    canvas.saveLayer(_box, Paint()..colorFilter = const ColorFilter.mode(Color(0xFFFFFFFF), BlendMode.srcIn));
    _content(n, 1);
    canvas.restore();
    canvas.translate(0, _lightDepth);
    canvas.saveLayer(
      _box,
      Paint()
        ..blendMode = BlendMode.dstOut
        ..imageFilter = ImageFilter.blur(sigmaX: _lightBlur, sigmaY: _lightBlur, tileMode: TileMode.decal),
    );
    _content(n, 1);
    canvas.restore();
    canvas.translate(0, -_lightDepth);
    canvas.restore();
    canvas.restore();
  }
}
