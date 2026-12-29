import 'dart:math' as math;

/// A CSS cubic-bezier timing function, solved as the web runtime solves it.
class Bezier {
  /// The curve with control points ([x1], [y1]) and ([x2], [y2]).
  Bezier(double x1, double y1, double x2, double y2)
    : _cx = 3 * x1,
      _bx = 3 * (x2 - x1) - 3 * x1,
      _ax = 1 - 3 * x1 - (3 * (x2 - x1) - 3 * x1),
      _cy = 3 * y1,
      _by = 3 * (y2 - y1) - 3 * y1,
      _ay = 1 - 3 * y1 - (3 * (y2 - y1) - 3 * y1);

  final double _cx, _bx, _ax, _cy, _by, _ay;

  /// The progress when [x] of the time has passed.
  double call(double x) {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    var t = x;
    for (var i = 0; i < 8; i++) {
      final e = ((_ax * t + _bx) * t + _cx) * t - x;
      if (e.abs() < 1e-5) break;
      final d = (3 * _ax * t + 2 * _bx) * t + _cx;
      if (d.abs() < 1e-6) break;
      t -= e / d;
    }
    return ((_ay * t + _by) * t + _cy) * t;
  }
}

/// [v] held between 0 and 1.
double clamp01(double v) => v < 0 ? 0 : (v > 1 ? 1 : v);

/// Cubic ease in and out.
double inOut(double t) {
  final u = clamp01(t);
  return u < 0.5 ? 4 * u * u * u : 1 - math.pow(-2 * u + 2, 3) / 2;
}

/// Cubic ease out.
double easeOut(double t) => 1 - math.pow(1 - clamp01(t), 3).toDouble();

/// [from], then the keyframes of [track] spread evenly over q from 0 to 1. Keys that keep moving
/// the same way are one stretch: the motion runs through them and slows only where it turns back
/// or holds still. [first] eases the stretch that starts at [from], [last] the one that ends the
/// track, and [inOut] the others.
double keyframes(double from, List<double> track, double q, {double Function(double)? first, double Function(double)? last}) {
  final m = track.length;
  double at(int i) => i == 0 ? from : track[i - 1];
  double way(int i) => (at(i + 1) - at(i)).sign;
  final k = math.min(m - 1e-9, math.max(0, q * m)).toDouble();
  var a = k.floor(), b = a + 1;
  final d = way(a);
  if (d != 0) {
    while (a > 0 && way(a - 1) == d) {
      a--;
    }
    while (b < m && way(b) == d) {
      b++;
    }
  }
  final t = (k - a) / (b - a);
  final ease = (a == 0 ? first : null) ?? (b == m ? last : null) ?? inOut;
  return at(a) + (at(b) - at(a)) * ease(t);
}
