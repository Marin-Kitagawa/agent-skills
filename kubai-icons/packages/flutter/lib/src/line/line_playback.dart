import '../motion_driver.dart';
import 'line_motion.dart';

/// Plays a line icon's motion: once each time it is set off, or, for one that loops, until it is
/// let go and the cycle it is in ends.
class LinePlayback extends MotionDriver {
  /// The playback of [motion], at rest.
  LinePlayback(this.motion);

  /// The motion. It may be set anew for another stroke width or variant of the same icon.
  LineMotion motion;
  bool _on = false;
  double? _start, _left;

  @override
  double get hold => motion.length;

  @override
  bool get loops => motion.loops;

  /// The time into the motion at [now], or null at rest.
  double? time(double now) {
    if (_start == null) return null;
    final t = now - _start!;
    if (!motion.loops) return t >= motion.length ? null : t;
    if (!_on) {
      // A loop ends within the last frame of a cycle.
      final left = _left! - _start!, end = ((left < 1 ? 1 : left) / motion.length).ceil() * motion.length - 16;
      if (t >= (left > end ? left : end)) return null;
    }
    return t;
  }

  @override
  void setActive(bool active, double now, {bool instant = false}) {
    if (active == _on) return;
    final running = moving(now);
    _on = active;
    if (!active) {
      _left = now;
    } else if (!instant && motion.length > 0 && !(running && motion.loops)) {
      _start = now;
    }
  }

  @override
  bool moving(double now) => time(now) != null;
}
