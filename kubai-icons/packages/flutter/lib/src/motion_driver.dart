/// When an icon's motion plays. Times are in ms on a clock that runs only while something moves,
/// and a pose is a function of the time, so an icon can be drawn at any moment.
abstract class MotionDriver {
  /// How long a motion played once stays in before it goes back, counted from its start.
  double get hold;

  /// Whether the motion repeats for as long as it is active, rather than reaching a pose.
  bool get loops => false;

  /// Starts the motion in, or back to rest, at [now]; [instant] goes straight to its end.
  void setActive(bool active, double now, {bool instant = false});

  /// Whether anything moves at [now].
  bool moving(double now);
}
