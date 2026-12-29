import '../easing.dart';
import '../motion_driver.dart';
import 'duotone_data.dart';

/// A pose of each part a motion moves.
typedef DuoPoses = Map<String, Map<String, double>>;

/// The two-tone motion, after packages/core/src/duotone.js: in to a pose held for as long as the
/// icon is active, with a small overshoot, then back to rest without one.
class DuoMotion extends MotionDriver {
  /// The motion of [icon], at rest.
  DuoMotion(this.icon) : _from = {for (final m in icon.moves.entries) m.key: m.value.rest};

  /// The icon that moves.
  final DuoIcon icon;

  static final _ease = Bezier(0.34, 1.56, 0.64, 1), _easeBack = Bezier(0.33, 1, 0.68, 1);
  static const double _back = 360;

  DuoPoses _from;
  bool _on = false;
  double _start = double.negativeInfinity;

  double get _run => _on ? icon.duration : _back;

  @override
  double get hold => icon.duration;

  /// The poses at [now].
  DuoPoses poses(double now) => _at(clamp01((now - _start) / _run));

  DuoPoses _at(double q) => {
    for (final MapEntry(:key, value: move) in icon.moves.entries)
      key: {
        ..._from[key]!,
        for (final t in move.targets.entries)
          t.key: _on
              ? keyframes(_from[key]![t.key]!, t.value, q, last: _ease.call)
              : _from[key]![t.key]! + (move.rest[t.key]! - _from[key]![t.key]!) * _easeBack(q),
      },
  };

  /// The poses [progress] of the way in, 0 at rest.
  static DuoPoses still(DuoIcon icon, double progress) => ((DuoMotion(icon).._on = true))._at(clamp01(progress));

  @override
  void setActive(bool active, double now, {bool instant = false}) {
    if (active == _on || icon.moves.isEmpty) return;
    _from = poses(now);
    _on = active;
    _start = instant ? double.negativeInfinity : now;
  }

  @override
  bool moving(double now) => now - _start < _run;
}
