import 'dart:ui' show ColorSpace;

import 'package:flutter/foundation.dart';
import 'package:flutter/scheduler.dart';
import 'package:flutter/widgets.dart';

import 'motion_area.dart';
import 'motion_driver.dart';

/// The blue the layered icons are drawn in on icons.kubai.design.
const Color kubaiBlue = Color(0xFF5393FF);

/// The indigo the two-tone icons are drawn in on icons.kubai.design.
const Color kubaiIndigo = Color(0xFF5A76F2);

/// What the icon widgets of every style have in common.
abstract class KubaiIconWidget extends StatefulWidget {
  /// Sets the common properties.
  const KubaiIconWidget({
    this.size,
    this.color,
    this.badgeColor,
    this.semanticBadge = false,
    this.active,
    this.trigger,
    this.progress,
    this.interactive = true,
    this.semanticLabel,
    super.key,
  }) : assert(progress == null || (progress >= 0 && progress <= 1), 'progress runs from 0 to 1');

  /// The width and height. Defaults to the [IconTheme]'s size, 24 unless it is set.
  final double? size;

  /// The colour the whole icon is derived from. Defaults to the [IconTheme]'s colour.
  final Color? color;

  /// The colour of the icon's badge, such as the plus of `folderPlus`. Defaults to [color].
  final Color? badgeColor;

  /// Whether the badge shows its meaning by its colour: green for a plus or a check, red for a
  /// minus or a cross. [badgeColor] comes first.
  final bool semanticBadge;

  /// Plays the motion from your own state instead of the pointer: it runs in when this turns true,
  /// and back when it turns false.
  final bool? active;

  /// Plays the motion once each time this value changes, such as a count of unread messages,
  /// instead of for the pointer.
  final Object? trigger;

  /// Holds the icon still this far into its motion, from 0 to 1. Use it to drive the motion with
  /// an animation of your own.
  final double? progress;

  /// Whether the icon plays when the pointer is over it or it is tapped, and with the
  /// [KubaiMotionArea] around it. [active], [trigger] and [progress] take its place.
  final bool interactive;

  /// What a screen reader says. Without a label the icon is decoration, and is passed over.
  final String? semanticLabel;

  /// The icon's name.
  String get name;

  @override
  void debugFillProperties(DiagnosticPropertiesBuilder properties) {
    super.debugFillProperties(properties);
    properties
      ..add(StringProperty('name', name))
      ..add(DoubleProperty('size', size, defaultValue: null))
      ..add(ColorProperty('color', color, defaultValue: null))
      ..add(DiagnosticsProperty<bool>('active', active, defaultValue: null))
      ..add(DoubleProperty('progress', progress, defaultValue: null));
  }
}

/// How an icon is drawn on its own grid.
abstract class IconArt {
  /// The square of the icon's grid that fills the widget.
  Rect get box;

  /// Draws the icon at [now], or, given [progress], that far into its motion.
  void paint(Canvas canvas, double now, double? progress);

  /// Whether this draws the same as [other] at any one moment.
  bool sameAs(covariant IconArt other);
}

/// The state behind the icon widgets: the clock, and what sets the motion off.
abstract class KubaiIconState<W extends KubaiIconWidget> extends State<W> with SingleTickerProviderStateMixin implements MotionListener {
  late final Ticker _ticker = createTicker(_tick);
  final _Frame _frame = _Frame();
  MotionAreaState? _area;
  bool _hovering = false, _begun = false;
  double _base = 0;

  /// When a motion played once goes back.
  double? _backAt;

  /// The time in ms, which passes only while something moves.
  double get now => _frame.now;

  /// The icon's motion.
  MotionDriver get motion;

  /// The icon's drawing in [color], which is opaque.
  IconArt art(BuildContext context, Color color);

  /// A tap on the icon or its area, for icons that do more with it. Returns whether they did.
  bool tapped() => false;

  /// Whether taps matter whatever plays the motion.
  bool get wantsTaps => false;

  /// Whether the system asks for less motion.
  bool get reduced => MediaQuery.maybeDisableAnimationsOf(context) ?? false;

  bool get _automatic => widget.interactive && widget.active == null && widget.trigger == null && widget.progress == null;
  bool get _wanted => widget.active ?? (_automatic && _hovering);

  /// Takes up a new [motion] in the state the last one was in.
  void restart() {
    _backAt = null;
    if (_wanted) motion.setActive(true, now, instant: reduced || !motion.loops);
    run();
  }

  /// Keeps the clock going for as long as something moves.
  void run() {
    if (_ticker.isActive || (_backAt == null && !motion.moving(now))) return;
    _base = now;
    _ticker.start();
  }

  void _tick(Duration elapsed) {
    var t = _base + elapsed.inMicroseconds / 1000;
    if (_backAt case final at? when t >= at) {
      _backAt = null;
      motion.setActive(_wanted, t, instant: reduced);
    }
    if (_backAt == null && !motion.moving(t)) _ticker.stop();
    _frame.now = t;
  }

  void _follow() {
    if (_backAt != null) return;
    motion.setActive(_wanted, now, instant: reduced);
    if (reduced) _frame.redraw();
    run();
  }

  void _playOnce() {
    _backAt = null;
    motion.setActive(true, now, instant: reduced);
    if (reduced) _frame.redraw();
    _backAt = now + motion.hold;
    run();
  }

  @override
  void onHover(bool hovering) {
    _hovering = hovering;
    if (_automatic) _follow();
  }

  @override
  void onTap({required bool touch}) {
    if (!tapped() && touch && _automatic) _playOnce();
  }

  void _listen() {
    final area = _automatic || wantsTaps ? MotionAreaState.maybeOf(context) : null;
    if (area == _area) return;
    _area?.remove(this);
    _hovering = false;
    (_area = area)?.add(this);
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (!_begun) {
      _begun = true;
      restart();
    }
    _listen();
  }

  @override
  void didUpdateWidget(W oldWidget) {
    super.didUpdateWidget(oldWidget);
    _listen();
    if (widget.active == null && widget.trigger != oldWidget.trigger && widget.trigger != null && oldWidget.trigger != null) {
      _playOnce();
    } else {
      _follow();
    }
  }

  @override
  void dispose() {
    _area?.remove(this);
    _ticker.dispose();
    _frame.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final theme = IconTheme.of(context);
    var size = widget.size ?? theme.size ?? 24;
    if (theme.applyTextScaling ?? false) size = MediaQuery.textScalerOf(context).scale(size);
    var color = (widget.color ?? theme.color ?? const Color(0xFF000000)).withValues(colorSpace: ColorSpace.sRGB);
    color = color.withValues(alpha: color.a * (theme.opacity ?? 1));

    Widget icon = CustomPaint(
      size: Size.square(size),
      painter: _IconPainter(art(context, color.withValues(alpha: 1)), color.a, widget.progress, _frame),
      isComplex: true,
    );
    if (_area == null && (_automatic || wantsTaps)) {
      icon = PointerWatcher(
        onHover: onHover,
        onTap: (touch) => onTap(touch: touch),
        child: icon,
      );
    }
    if (widget.semanticLabel == null) return ExcludeSemantics(child: icon);
    return Semantics(
      label: widget.semanticLabel,
      image: true,
      child: ExcludeSemantics(child: icon),
    );
  }
}

class _Frame extends ChangeNotifier {
  double _now = 0;
  double get now => _now;
  set now(double v) {
    _now = v;
    notifyListeners();
  }

  void redraw() => notifyListeners();
}

class _IconPainter extends CustomPainter {
  _IconPainter(this.art, this.opacity, this.progress, this.frame) : super(repaint: frame);

  final IconArt art;
  final double opacity;
  final double? progress;
  final _Frame frame;

  @override
  void paint(Canvas canvas, Size size) {
    if (opacity == 0 || size.isEmpty) return;
    final box = art.box, k = size.shortestSide / box.width;
    canvas.save();
    canvas.translate((size.width - box.width * k) / 2, (size.height - box.height * k) / 2);
    canvas.scale(k);
    canvas.translate(-box.left, -box.top);
    // An icon in a see-through colour is drawn whole and then faded, so its layers do not show
    // through each other.
    if (opacity < 1) canvas.saveLayer(box.inflate(box.width / 2), Paint()..color = Color.fromRGBO(0, 0, 0, opacity));
    art.paint(canvas, frame.now, progress);
    if (opacity < 1) canvas.restore();
    canvas.restore();
  }

  @override
  bool shouldRepaint(_IconPainter old) =>
      old.opacity != opacity || old.progress != progress || old.art.runtimeType != art.runtimeType || !art.sameAs(old.art);
}

/// The semantic colour [tone] of a badge, `#RRGGBB`.
Color? toneColor(String? tone) => tone == null ? null : Color(0xFF000000 | int.parse(tone.substring(1), radix: 16));

/// [color] at [k] of its strength over [background].
Color mixColor(Color color, Color background, double k) =>
    Color.from(alpha: 1, red: _mix(color.r, background.r, k), green: _mix(color.g, background.g, k), blue: _mix(color.b, background.b, k));
double _mix(double a, double b, double k) => a * k + b * (1 - k);

/// Whether [color] is close enough to white that a paler tone of it would not show.
bool nearWhite(Color color) => color.computeLuminance() > 0.7;
