import '../easing.dart';
import '../motion_driver.dart';
import 'layered_data.dart';

/// The layered motion, after packages/core/src/runtime.js: 460 ms in to a pose held for as long as
/// the icon is active, and the same back.
class LayeredMotion extends MotionDriver {
  /// The motion of [icon], at rest, [selected] or not.
  LayeredMotion(this.icon, {bool selected = false}) : _selected = selected, _wasSelected = selected ? 1 : 0;

  /// The icon that moves.
  final LayeredIcon icon;

  static final _ease = Bezier(0.22, 1, 0.36, 1);
  static const double _run = 460;

  bool _on = false, _selected;
  double _start = double.negativeInfinity;

  /// How far in, and how far selected, the current motion starts, and the pose on screen then.
  double _wasIn = 0, _wasSelected;
  LayeredPose? _was;

  @override
  double get hold => _run + 240;

  /// The pose at [now].
  LayeredPose pose(double now) {
    final e = _ease((now - _start) / _run);
    if (e == 1) return icon.pose(_on ? 1 : 0, active: _selected);
    return _at(e).shifted(_at(0), _was!, 1 - e);
  }

  double _in(double e) => _wasIn + ((_on ? 1 : 0) - _wasIn) * e;
  double _select(double e) => _wasSelected + ((_selected ? 1 : 0) - _wasSelected) * e;

  /// The pose [e] of the way through the motion, had it started where its keyframes do.
  LayeredPose _at(double e) {
    final v = _in(e), selected = _select(e);
    // A swing or a pulse on the way in is what sets it apart from the way back. It plays from its
    // start however far in the icon already is, over the movement that carries on from there.
    LayeredPose one(bool active) {
      if (_on && v == e) return icon.pose(v, active: active);
      final base = icon.pose(v, active: active, back: true);
      return _on ? base.shifted(icon.pose(e, active: active, back: true), icon.pose(e, active: active), 1) : base;
    }

    if (selected == 0) return one(false);
    if (selected == 1) return one(true);
    return one(false).towards(one(true), selected);
  }

  void _change(double now, bool instant, void Function() to) {
    final e = _ease((now - _start) / _run), was = pose(now), wasIn = _in(e), wasSelected = _select(e);
    to();
    _was = was;
    _wasIn = wasIn;
    _wasSelected = wasSelected;
    _start = instant ? double.negativeInfinity : now;
  }

  @override
  void setActive(bool active, double now, {bool instant = false}) {
    if (active != _on) _change(now, instant, () => _on = active);
  }

  /// Turns a toggled icon on or off.
  void setSelected(bool selected, double now, {bool instant = false}) {
    if (selected != _selected) _change(now, instant, () => _selected = selected);
  }

  @override
  bool moving(double now) => now - _start < _run;
}
