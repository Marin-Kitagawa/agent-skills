// The line style's motion, after packages/core/src/line-motion.js: damped springs. Each icon names
// one or more effects and the layers they move. Every effect returns to rest.
import 'dart:math' as math;
import 'dart:typed_data';
import 'dart:ui';

import '../easing.dart';
import '../svg.dart';
import 'line_data.dart';
import 'line_scene.dart';

const double _tau = math.pi * 2;

/// A kick that peaks at 1 and dies away with one small swing back.
double _impulse(double t, double hz, double z) {
  if (t <= 0) return 0;
  final w = _tau * hz, wd = w * math.sqrt(1 - z * z), tp = math.atan(wd / (z * w)) / wd;
  return math.exp(-z * w * t) * math.sin(wd * t) / (math.exp(-z * w * tp) * math.sin(wd * tp));
}

/// From 1 to 0 with a little overshoot.
double _settle(double t, [double hz = 2.2, double z = 0.55]) {
  if (t <= 0) return 1;
  final w = _tau * hz, wd = w * math.sqrt(1 - z * z);
  return math.exp(-z * w * t) * (math.cos(wd * t) + z * w / wd * math.sin(wd * t));
}

/// How a part is moved: [x] and [y] from its place, turned [r] degrees, scaled by [s], [sx] and
/// [sy], its path reshaped by [gx] and [gy], shown at opacity [a], [w] of its stroke drawn, and
/// clipped to what lies left of [clip] and above [clipY]. Null where an effect sets nothing.
class LinePose {
  /// A pose of the values given.
  const LinePose({this.x, this.y, this.r, this.s, this.sx, this.sy, this.gx, this.gy, this.a, this.w, this.clip, this.clipY, this.o});

  /// The pose of [v], by name.
  LinePose.of(Map<String, double> v)
    : this(x: v['x'], y: v['y'], r: v['r'], s: v['s'], sx: v['sx'], sy: v['sy'], gx: v['gx'], gy: v['gy'], a: v['a'], w: v['w']);

  // ignore: public_member_api_docs
  final double? x, y, r, s, sx, sy, gx, gy, a, w, clip, clipY;

  /// The point it turns and scales about.
  final Offset? o;

  /// This pose about [o].
  LinePose about(Offset? o) => LinePose(x: x, y: y, r: r, s: s, sx: sx, sy: sy, gx: gx, gy: gy, a: a, w: w, clip: clip, clipY: clipY, o: o);

  /// Two effects on one part.
  LinePose and(LinePose b) {
    double? both(double? p, double? q, double Function(double, double) f) => p == null
        ? q
        : q == null
        ? p
        : f(p, q);
    double add(double p, double q) => p + q;
    double times(double p, double q) => p * q;
    return LinePose(
      x: both(x, b.x, add),
      y: both(y, b.y, add),
      r: both(r, b.r, add),
      s: both(s, b.s, times),
      sx: both(sx, b.sx, times),
      sy: both(sy, b.sy, times),
      gx: both(gx, b.gx, times),
      gy: both(gy, b.gy, times),
      a: both(a, b.a, times),
      w: both(w, b.w, math.min),
      clip: both(clip, b.clip, math.min),
      clipY: both(clipY, b.clipY, math.min),
      o: b.o ?? o,
    );
  }

  /// The pose's move, turn and scale.
  Float64List get matrix {
    final k = s ?? 1;
    return poseMatrix(x ?? 0, y ?? 0, r ?? 0, k * (sx ?? 1), k * (sy ?? 1), o?.dx ?? 12, o?.dy ?? 12);
  }

  /// The reshaping of the path, or null for none.
  Float64List? get bend {
    final kx = gx ?? 1, ky = gy ?? 1;
    if ((kx - 1).abs() <= 1e-6 && (ky - 1).abs() <= 1e-6) return null;
    return poseMatrix(0, 0, 0, kx, ky, o?.dx ?? 12, o?.dy ?? 12);
  }

  /// The part of the canvas the pose shows, or null for all of it.
  Rect? get window => clip == null && clipY == null
      ? null
      : Rect.fromLTWH(-6, -6, clip == null ? 36 : math.max(0, clip! + 6), clipY == null ? 36 : math.max(0, clipY! + 6));
}

/// An effect's settings.
extension type _Spec(Map<String, Object?> json) {
  double? get(String k) => (json[k] as num?)?.toDouble();
  double num_(String k, double or) => get(k) ?? or;
  bool flag(String k) => json[k] != null && json[k] != false && json[k] != 0;

  /// One value or a list of them.
  List<double>? list(String k) => switch (json[k]) {
    final num v => [v.toDouble()],
    final List<Object?> v => [for (final n in v) (n! as num).toDouble()],
    _ => null,
  };

  /// How long group [i] waits before it starts, when groups go one by one.
  double wait(int i, double stagger) => flag('by') ? i * num_('stagger', stagger) : 0;
}

/// How long an effect runs with n groups, and its pose t ms in for group i of n.
typedef _Effect = ({double Function(_Spec p, int n) length, LinePose Function(_Spec p, double t, int i, int n) pose});

const List<String> _moves = ['x', 'y', 'r', 's', 'sx', 'sy', 'gx', 'gy'];
double _rest(String key) => key == 'x' || key == 'y' || key == 'r' ? 0 : 1;
const double _home = 0.42; // seconds, for the spring home
double _keysRun(_Spec p) {
  if (p.get('ms') case final ms? when ms != 0) return ms;
  final k = [..._moves, 'a'].map((key) => p.list(key)?.length ?? 1).reduce(math.max);
  return 190 + (k - 1) * 150;
}

const Set<String> _loops = {'variable', 'turn'};
const Set<String> _oneByOne = {'draw', 'variable', 'turn', 'leaf', 'scan'};

final Map<String, _Effect> _effects = {
  'bounce': (
    length: (p, n) => 720 + p.wait(n - 1, 90),
    pose: (p, t, i, n) {
      final u = (t - p.wait(i, 90)) / 1000, amp = p.num_('amp', 1.6);
      final lift = _impulse(u - 0.07, 1.9, 0.45), pre = u > 0 && u < 0.07 ? math.sin(math.pi * u / 0.07) : 0.0;
      final land = _impulse(u - 0.07, 3.8, 0.5);
      return LinePose(
        y: p.json['dir'] == 'down' ? amp * lift : -amp * math.max(lift, -0.35),
        sx: 1 + 0.04 * pre,
        sy: 1 - 0.07 * pre + 0.03 * math.max(land, -0.6),
      );
    },
  ),
  'beat': (
    length: (p, n) => 760,
    pose: (p, t, i, n) {
      double beat(double at) => math.pow(math.sin(math.pi * clamp01((t - at) / 200)), 2).toDouble();
      final amp = p.num_('amp', 0.12), tail = _impulse((t - 420) / 1000, 3, 0.5);
      return LinePose(s: 1 + amp * beat(0) + amp * 0.7 * beat(240) + 0.015 * math.max(0, tail));
    },
  ),
  'wiggle': (
    length: (p, n) => 1000 + p.num_('delay', 0),
    pose: (p, t, i, n) {
      final u = (t - p.num_('delay', 0)) / 1000;
      if (u <= 0) return const LinePose();
      return LinePose(r: p.num_('deg', 10) * math.exp(-u * 3.6) * clamp01(u / 0.05) * math.sin(_tau * p.num_('hz', 3) * u));
    },
  ),
  'shake': (
    length: (p, n) => p.num_('ms', 520),
    pose: (p, t, i, n) {
      final u = t / p.num_('ms', 520);
      return LinePose(x: p.num_('x', 0.7) * math.sin(_tau * 7 * u) * math.sin(math.pi * clamp01(u)));
    },
  ),
  'rotate': (
    length: (p, n) => p.num_('deg', 360).abs() >= 180 ? 1050 : 820,
    pose: (p, t, i, n) {
      final deg = p.num_('deg', 360), big = deg.abs() >= 180, dip = p.num_('dip', 0);
      return LinePose(
        r: deg * (1 - _settle(t / 1000, big ? 1.25 : 1.9, big ? 0.62 : 0.5)),
        // It shrinks a little while it turns, for a part that reaches into a corner.
        s: dip == 0 ? null : 1 - dip * clamp01(t / 50) * clamp01(((big ? 1050 : 820) - t) / 260),
      );
    },
  ),
  'flip': (
    length: (p, n) => 820 * p.num_('turns', 1),
    pose: (p, t, i, n) => LinePose(sx: math.cos(_tau * p.num_('turns', 1) * inOut(t / (820 * p.num_('turns', 1))))),
  ),
  'orbit': (
    length: (p, n) => 700 * p.num_('turns', 1),
    pose: (p, t, i, n) {
      final q = _tau * p.num_('turns', 1) * inOut(t / (700 * p.num_('turns', 1))), r = p.num_('R', 0.9);
      return LinePose(x: r * math.sin(q), y: r * (math.cos(q) - 1) * 0.9);
    },
  ),
  'draw': (
    length: (p, n) => 380 + (n - 1) * p.num_('stagger', 150) + 40,
    pose: (p, t, i, n) => LinePose(w: easeOut((t - i * p.num_('stagger', 150)) / 380)),
  ),
  'variable': (
    length: (p, n) => 120 + n * p.num_('step', 160) + 460,
    pose: (p, t, i, n) {
      const dim = 0.25;
      final step = p.num_('step', 160), cycle = 120 + n * step + 460, q = t % cycle;
      double fade(double v) => clamp01(v / 120);
      if (q < 120) return LinePose(a: 1 - (1 - dim) * fade(q));
      final on = q - 120 - i * step;
      if (p.json['mode'] != 'iterative') return LinePose(a: on < 0 ? dim : dim + (1 - dim) * fade(on));
      // Each part lights and dims in turn; at the end of the cycle all come back.
      final lit = on < 0
          ? 0.0
          : on < step * 1.5
          ? fade(on)
          : 1 - fade(on - step * 1.5);
      return LinePose(a: dim + (1 - dim) * math.max(lit, fade(q - (cycle - 140))));
    },
  ),
  'from': (
    length: (p, n) => 760 + p.num_('delay', 0) + p.wait(n - 1, 80),
    pose: (p, t, i, n) {
      final u = (t - p.num_('delay', 0) - p.wait(i, 80)) / 1000, k = _settle(u, p.num_('hz', 2.2), p.num_('z', 0.55));
      return LinePose.of({
        for (final key in _moves)
          if (p.get(key) case final v?) key: _rest(key) + (v - _rest(key)) * k,
        if (p.get('a') case final a?) 'a': a + (1 - a) * easeOut(u / 0.18),
      });
    },
  ),
  'keys': (
    length: (p, n) => _keysRun(p) + _home * 1000 + (p.num_('ms', 0) == 0 && p.flag('by') ? 70 : 0),
    pose: (p, t0, i, n) {
      final t = t0 - p.wait(i, 70), run = _keysRun(p), out = <String, double>{};
      for (final key in [..._moves, 'a']) {
        final track = p.list(key);
        if (track == null) continue;
        final fades = key == 'a', rest = fades && p.flag('ghost') ? 0.0 : _rest(key), last = track.last;
        out[key] = t <= 0
            ? rest
            : t < run
            ? keyframes(rest, track, t / run, first: easeOut)
            : fades
            ? last + (rest - last) * easeOut((t - run) / (_home * 600))
            : rest + (last - rest) * _settle((t - run) / 1000);
      }
      return LinePose.of(out);
    },
  ),
  // Meridians round a sphere seen from the front, each at its longitude, turning by step a cycle.
  'turn': (
    length: (p, n) => p.num_('ms', 1100),
    pose: (p, t, i, n) {
      final ms = p.num_('ms', 1100), at = p.list('at')![i], q = at + p.num_('step', 0) * (t % ms / ms);
      final edge = p.list('edge') ?? const [70, 90], off = (((q + 540) % 360) - 180).abs();
      return LinePose(
        gx: math.sin(q * math.pi / 180) / math.sin(at * math.pi / 180),
        a: 1 - clamp01((off - edge[0]) / (edge[1] - edge[0])),
      );
    },
  ),
  // Pages turning over the spine, one after another.
  'leaf': (
    length: (p, n) => p.num_('ms', 560) + (n - 1) * p.num_('stagger', 200),
    pose: (p, t, i, n) {
      final u = (t - i * p.num_('stagger', 200)) / p.num_('ms', 560);
      if (u <= 0 || u >= 1) return const LinePose(a: 0);
      final width = math.cos(math.pi * inOut(u));
      return p.json['axis'] == 'y' ? LinePose(gy: width, a: 1) : LinePose(gx: width, a: 1);
    },
  ),
  // A bar, the first group, sweeps in front of a picture, wiping it away and drawing it again.
  'scan': (
    length: (p, n) => 2 * p.num_('ms', 460) + p.num_('hold', 200) + 120,
    pose: (p, t, i, n) {
      final run = p.num_('ms', 460), hold = p.num_('hold', 200), down = p.json['axis'] == 'y';
      final p0 = p.num_(down ? 'y0' : 'x0', 3), p1 = p.num_(down ? 'y1' : 'x1', 21), back = t - run - hold;
      final at = t < run
          ? p1 + (p0 - p1) * inOut(t / run)
          : back >= 0
          ? p0 + (p1 - p0) * inOut(back / run)
          : p0;
      if (i > 0) return down ? LinePose(clipY: at) : LinePose(clip: at);
      final a = back >= 0 ? clamp01(back / 90) * (1 - clamp01((back - run) / 120)) : clamp01(t / 60) * (1 - clamp01((t - run + 90) / 90));
      return down ? LinePose(y: at - 12, a: a) : LinePose(x: at - 12, a: a);
    },
  ),
};

/// The motion of a line icon, set up for one scene.
class LineMotion {
  /// The motion of [icon] as [scene] draws it.
  LineMotion(LineIcon icon, LineScene scene) : _fill = scene.fill {
    for (final given in icon.fx) {
      // `fill` holds settings that differ in the fill variant.
      final spec = _Spec({...given, if (scene.fill) ...?given['fill'] as Map<String, Object?>?});
      final kind = spec.json['t']! as String, on = spec.json['on'];
      final targets = on is List<Object?>
          ? [
              for (final g in on) g is List<Object?> ? [for (final n in g) '$n'] : ['$g'],
            ]
          : const [
              ['all'],
            ];
      final groups = spec.flag('by') || _oneByOne.contains(kind) ? targets : [targets.expand((g) => g).toList()];
      final o = spec.list('o'), effect = _effects[kind]!;
      _parts.add((
        spec: spec,
        effect: effect,
        groups: groups,
        o: spec.flag('oBadge')
            ? scene.centre(groups[0][0])
            : o == null
            ? null
            : Offset(o[0], o[1]),
      ));
      length = math.max(length, effect.length(spec, groups.length));
      loops |= _loops.contains(kind);
    }
  }

  final bool _fill;
  final List<({_Spec spec, _Effect effect, List<List<String>> groups, Offset? o})> _parts = [];

  /// How long it runs in ms, or for a motion that loops, its cycle.
  double length = 0;

  /// Whether it repeats for as long as it is asked to play.
  bool loops = false;

  /// The pose of every part it moves, [t] ms in; without a time, at rest.
  Map<String, LinePose> poses(double? t) {
    final out = <String, LinePose>{};
    for (final p in _parts) {
      for (final (i, group) in p.groups.indexed) {
        var q = t == null ? const LinePose() : p.effect.pose(p.spec, t, i, p.groups.length);
        // Parts fade and grow in the fill variant instead of being drawn.
        if (q.w case final w? when _fill) q = LinePose(a: w, s: 0.7 + 0.3 * w);
        q = q.about(p.o);
        for (final name in group) {
          out[name] = out[name]?.and(q) ?? q;
        }
      }
    }
    return out;
  }
}
