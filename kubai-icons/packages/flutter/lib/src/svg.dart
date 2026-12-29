import 'dart:math' as math;
import 'dart:typed_data';
import 'dart:ui';

/// Reads the numbers and commands of an SVG attribute. A number is written out, or as `$i`, which
/// stands for number i of the values given.
class SvgReader {
  /// A reader of [text], with [values] for the numbers it leaves open.
  SvgReader(this.text, [this.values = const []]);

  /// The attribute's text.
  final String text;

  /// The values of `$0`, `$1` and so on.
  final List<double> values;
  int _i = 0;

  static bool _digit(int c) => c >= 48 && c <= 57;

  void _skip() {
    while (_i < text.length) {
      final c = text.codeUnitAt(_i);
      if (c != 32 && c != 44 && c != 10 && c != 13 && c != 9) return;
      _i++;
    }
  }

  /// Whether all of the text is read.
  bool get done {
    _skip();
    return _i >= text.length;
  }

  /// The letter that comes next, or 0 when it is something else.
  int command() {
    _skip();
    if (_i >= text.length) return 0;
    final c = text.codeUnitAt(_i), l = c | 32;
    if (l < 97 || l > 122) return 0;
    _i++;
    return c;
  }

  /// The number that comes next.
  double number() {
    _skip();
    final start = _i;
    if (_i < text.length && text.codeUnitAt(_i) == 36) {
      _i++;
      var n = 0;
      while (_i < text.length && _digit(text.codeUnitAt(_i))) {
        n = n * 10 + text.codeUnitAt(_i++) - 48;
      }
      return values[n];
    }
    if (_i < text.length && (text.codeUnitAt(_i) == 45 || text.codeUnitAt(_i) == 43)) _i++;
    while (_i < text.length && _digit(text.codeUnitAt(_i))) {
      _i++;
    }
    if (_i < text.length && text.codeUnitAt(_i) == 46) {
      _i++;
      while (_i < text.length && _digit(text.codeUnitAt(_i))) {
        _i++;
      }
    }
    if (_i < text.length && text.codeUnitAt(_i) | 32 == 101) {
      _i++;
      if (_i < text.length && (text.codeUnitAt(_i) == 45 || text.codeUnitAt(_i) == 43)) _i++;
      while (_i < text.length && _digit(text.codeUnitAt(_i))) {
        _i++;
      }
    }
    return double.parse(text.substring(start, _i));
  }

  /// An arc's flag, a single 0 or 1 that needs no separator after it.
  bool flag() {
    _skip();
    return text.codeUnitAt(_i++) == 49;
  }

  /// Every number left.
  List<double> numbers() => [for (; !done;) number()];
}

/// A transform list (translate, scale, rotate, skewX, matrix), the first outermost, as a canvas
/// matrix.
Float64List svgTransform(String text, [List<double> values = const []]) {
  var m = const [1.0, 0.0, 0.0, 1.0, 0.0, 0.0];
  for (final part in text.split(')')) {
    final open = part.indexOf('(');
    if (open < 0) continue;
    final v = SvgReader(part.substring(open + 1), values).numbers();
    switch (part.substring(0, open).trim().replaceAll(',', '')) {
      case 'translate':
        m = _multiply(m, [1, 0, 0, 1, v[0], v.length > 1 ? v[1] : 0]);
      case 'scale':
        m = _multiply(m, [v[0], 0, 0, v.length > 1 ? v[1] : v[0], 0, 0]);
      case 'rotate':
        final r = v[0] * math.pi / 180, c = math.cos(r), s = math.sin(r);
        final x = v.length > 1 ? v[1] : 0.0, y = v.length > 2 ? v[2] : 0.0;
        m = _multiply(m, [c, s, -s, c, x - c * x + s * y, y - s * x - c * y]);
      case 'skewX':
        m = _multiply(m, [1, 0, math.tan(v[0] * math.pi / 180), 1, 0, 0]);
      case 'matrix':
        m = _multiply(m, v);
      case final name:
        throw FormatException('Unknown transform $name');
    }
  }
  return affine(m[0], m[1], m[2], m[3], m[4], m[5]);
}

List<double> _multiply(List<double> m, List<double> n) => [
  m[0] * n[0] + m[2] * n[1],
  m[1] * n[0] + m[3] * n[1],
  m[0] * n[2] + m[2] * n[3],
  m[1] * n[2] + m[3] * n[3],
  m[0] * n[4] + m[2] * n[5] + m[4],
  m[1] * n[4] + m[3] * n[5] + m[5],
];

/// The canvas matrix of an SVG matrix(a, b, c, d, e, f).
Float64List affine(double a, double b, double c, double d, double e, double f) => Float64List(16)
  ..[0] = a
  ..[1] = b
  ..[4] = c
  ..[5] = d
  ..[10] = 1
  ..[12] = e
  ..[13] = f
  ..[15] = 1;

/// translate([x] + [ox], [y] + [oy]) rotate([degrees]) scale([sx], [sy]) translate(-[ox], -[oy]).
Float64List poseMatrix(double x, double y, double degrees, double sx, double sy, double ox, double oy) {
  final r = degrees * math.pi / 180, c = math.cos(r), s = math.sin(r);
  final a = c * sx, b = s * sx, cc = -s * sy, d = c * sy;
  return affine(a, b, cc, d, x + ox - a * ox - cc * oy, y + oy - b * ox - d * oy);
}

/// [v] to three decimals, as the web writes numbers.
double round3(double v) => (v * 1000).roundToDouble() / 1000;

/// SVG path data as a [Path], with what the motion needs to know of it.
class SvgPath {
  /// The path of [d].
  SvgPath(this.d);

  /// The path data.
  final String d;

  /// The path to draw.
  late final Path path = parsePath(d);

  /// Its length, every subpath added up.
  late final double length = pathLength(path);

  /// The smallest box round the path's outline, as getBBox() gives it.
  late final Rect bounds = pathBounds(d);

  /// The middle of the points the path data names, an arc's end point only.
  late final Offset pointsCentre = _pointsCentre();

  Offset _pointsCentre() {
    var x0 = double.infinity, y0 = double.infinity, x1 = -double.infinity, y1 = -double.infinity;
    _read(
      SvgReader(d),
      _Points((x, y) {
        x0 = math.min(x0, x);
        x1 = math.max(x1, x);
        y0 = math.min(y0, y);
        y1 = math.max(y1, y);
      }),
    );
    return x0 <= x1 ? Offset(round3((x0 + x1) / 2), round3((y0 + y1) / 2)) : const Offset(12, 12);
  }
}

/// The length of [path], every subpath added up.
double pathLength(Path path) => path.computeMetrics().fold(0, (sum, m) => sum + m.length);

/// The smallest box round the outline of the path data [d], whose open numbers are [values].
Rect pathBounds(String d, [List<double> values = const []]) {
  var x0 = double.infinity, y0 = double.infinity, x1 = -double.infinity, y1 = -double.infinity;
  _read(
    SvgReader(d, values),
    _Extent((x, y) {
      x0 = math.min(x0, x);
      x1 = math.max(x1, x);
      y0 = math.min(y0, y);
      y1 = math.max(y1, y);
    }),
  );
  return x0 <= x1 ? Rect.fromLTRB(x0, y0, x1, y1) : Rect.zero;
}

/// The path of the path data [d], whose open numbers are [values].
Path parsePath(String d, [List<double> values = const []]) {
  final path = Path();
  _read(SvgReader(d, values), _Draw(path));
  return path;
}

/// What a path's commands are sent to, with every point absolute.
abstract class _Sink {
  void move(double x, double y);
  void line(double x0, double y0, double x, double y);
  void quad(double x0, double y0, double x1, double y1, double x, double y);
  void cubic(double x0, double y0, double x1, double y1, double x2, double y2, double x, double y);
  void arc(double x0, double y0, double rx, double ry, double turn, bool large, bool sweep, double x, double y);
  void close();
}

void _read(SvgReader r, _Sink to) {
  var x = 0.0, y = 0.0, sx = 0.0, sy = 0.0, cx = 0.0, cy = 0.0, cmd = 0, before = 0;
  while (!r.done) {
    final next = r.command();
    if (next != 0) cmd = next;
    final rel = cmd >= 97, op = cmd | 32, dx = rel ? x : 0.0, dy = rel ? y : 0.0;
    final x0 = x, y0 = y;
    switch (op) {
      case 109: // m
        sx = x = r.number() + dx;
        sy = y = r.number() + dy;
        to.move(x, y);
        cmd = rel ? 108 : 76;
      case 108: // l
        x = r.number() + dx;
        y = r.number() + dy;
        to.line(x0, y0, x, y);
      case 104: // h
        x = r.number() + dx;
        to.line(x0, y0, x, y);
      case 118: // v
        y = r.number() + dy;
        to.line(x0, y0, x, y);
      case 99 || 115: // c, s
        double x1, y1;
        if (op == 99) {
          x1 = r.number() + dx;
          y1 = r.number() + dy;
        } else {
          final smooth = before == 99 || before == 115;
          x1 = smooth ? 2 * x - cx : x;
          y1 = smooth ? 2 * y - cy : y;
        }
        cx = r.number() + dx;
        cy = r.number() + dy;
        x = r.number() + dx;
        y = r.number() + dy;
        to.cubic(x0, y0, x1, y1, cx, cy, x, y);
      case 113 || 116: // q, t
        if (op == 113) {
          cx = r.number() + dx;
          cy = r.number() + dy;
        } else {
          final smooth = before == 113 || before == 116;
          cx = smooth ? 2 * x - cx : x;
          cy = smooth ? 2 * y - cy : y;
        }
        x = r.number() + dx;
        y = r.number() + dy;
        to.quad(x0, y0, cx, cy, x, y);
      case 97: // a
        final rx = r.number().abs(), ry = r.number().abs(), turn = r.number(), large = r.flag(), sweep = r.flag();
        x = r.number() + dx;
        y = r.number() + dy;
        if (rx == 0 || ry == 0) {
          to.line(x0, y0, x, y);
        } else {
          to.arc(x0, y0, rx, ry, turn, large, sweep, x, y);
        }
      case 122: // z
        x = sx;
        y = sy;
        to.close();
      default:
        throw FormatException('Unexpected path data', r.text);
    }
    before = op;
  }
}

class _Draw implements _Sink {
  _Draw(this.path);
  final Path path;
  @override
  void move(double x, double y) => path.moveTo(x, y);
  @override
  void line(double x0, double y0, double x, double y) => path.lineTo(x, y);
  @override
  void quad(double x0, double y0, double x1, double y1, double x, double y) => path.quadraticBezierTo(x1, y1, x, y);
  @override
  void cubic(double x0, double y0, double x1, double y1, double x2, double y2, double x, double y) => path.cubicTo(x1, y1, x2, y2, x, y);
  @override
  void arc(double x0, double y0, double rx, double ry, double turn, bool large, bool sweep, double x, double y) =>
      path.arcToPoint(Offset(x, y), radius: Radius.elliptical(rx, ry), rotation: turn, largeArc: large, clockwise: sweep);
  @override
  void close() => path.close();
}

/// The points a path names.
class _Points implements _Sink {
  _Points(this.add);
  final void Function(double x, double y) add;
  @override
  void move(double x, double y) => add(x, y);
  @override
  void line(double x0, double y0, double x, double y) => add(x, y);
  @override
  void quad(double x0, double y0, double x1, double y1, double x, double y) {
    add(x1, y1);
    add(x, y);
  }

  @override
  void cubic(double x0, double y0, double x1, double y1, double x2, double y2, double x, double y) {
    add(x1, y1);
    add(x2, y2);
    add(x, y);
  }

  @override
  void arc(double x0, double y0, double rx, double ry, double turn, bool large, bool sweep, double x, double y) => add(x, y);
  @override
  void close() {}
}

/// The furthest points of a path's outline.
class _Extent extends _Points {
  _Extent(super.add);

  @override
  void quad(double x0, double y0, double x1, double y1, double x, double y) =>
      cubic(x0, y0, x0 + (x1 - x0) * 2 / 3, y0 + (y1 - y0) * 2 / 3, x + (x1 - x) * 2 / 3, y + (y1 - y) * 2 / 3, x, y);

  @override
  void cubic(double x0, double y0, double x1, double y1, double x2, double y2, double x, double y) {
    double at(double a, double b, double c, double d, double t) {
      final u = 1 - t;
      return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d;
    }

    void turns(double p0, double p1, double p2, double p3) {
      final a = -p0 + 3 * p1 - 3 * p2 + p3, b = 2 * (p0 - 2 * p1 + p2), c = p1 - p0;
      final disc = b * b - 4 * a * c;
      for (final t
          in a.abs() < 1e-9
              ? [if (b.abs() > 1e-9) -c / b]
              : [
                  if (disc >= 0) ...[(-b + math.sqrt(disc)) / (2 * a), (-b - math.sqrt(disc)) / (2 * a)],
                ]) {
        if (t > 0 && t < 1) add(at(x0, x1, x2, x, t), at(y0, y1, y2, y, t));
      }
    }

    turns(x0, x1, x2, x);
    turns(y0, y1, y2, y);
    add(x, y);
  }

  @override
  void arc(double x0, double y0, double rx, double ry, double turn, bool large, bool sweep, double x, double y) {
    // The arc's ellipse, as the SVG specification finds it (implementation notes, F.6.5).
    final phi = turn * math.pi / 180, c = math.cos(phi), s = math.sin(phi);
    final dx = (x0 - x) / 2, dy = (y0 - y) / 2, px = c * dx + s * dy, py = c * dy - s * dx;
    final over = px * px / (rx * rx) + py * py / (ry * ry), k = over > 1 ? math.sqrt(over) : 1.0;
    final a = rx * k, b = ry * k, q = a * a * py * py + b * b * px * px;
    if (q == 0) return;
    final root = (large == sweep ? -1 : 1) * math.sqrt(math.max(0, (a * a * b * b - q) / q));
    final ux = root * a * py / b, uy = -root * b * px / a;
    final cx = c * ux - s * uy + (x0 + x) / 2, cy = s * ux + c * uy + (y0 + y) / 2;
    final from = math.atan2((py - uy) / b, (px - ux) / a);
    var span = math.atan2((-py - uy) / b, (-px - ux) / a) - from;
    if (sweep && span < 0) span += 2 * math.pi;
    if (!sweep && span > 0) span -= 2 * math.pi;
    // The ends of its axes across and down the canvas that lie on the arc.
    for (final top in [math.atan2(-b * s, a * c), math.atan2(b * c, a * s)]) {
      for (final at in [top, top + math.pi]) {
        final past = (sweep ? at - from : from - at) % (2 * math.pi);
        if (past <= span.abs()) {
          add(cx + a * c * math.cos(at) - b * s * math.sin(at), cy + a * s * math.cos(at) + b * c * math.sin(at));
        }
      }
    }
    add(x, y);
  }
}

/// The dashes of [path]: [pattern] on and off in turn along each subpath, from [offset] in.
Path dashPath(Path path, List<double> pattern, double offset) {
  final dashes = pattern.length.isOdd ? [...pattern, ...pattern] : pattern;
  final out = Path(), cycle = dashes.fold(0.0, (a, b) => a + b);
  if (cycle <= 0) return path;
  for (final m in path.computeMetrics()) {
    var at = -(offset % cycle), i = 0;
    while (at < m.length) {
      final end = at + dashes[i % dashes.length];
      if (i.isEven && end > 0) {
        if (at <= 0 && end >= m.length) {
          out.addPath(m.extractPath(0, m.length), Offset.zero);
          if (m.isClosed) out.close();
        } else {
          out.addPath(m.extractPath(math.max(0, at), math.min(end, m.length)), Offset.zero);
        }
      }
      at = end;
      i++;
    }
  }
  return out;
}
