import 'package:flutter/widgets.dart';

import '../icon_widget.dart';
import '../motion_driver.dart';
import 'line_data.dart';
import 'line_motion.dart';
import 'line_playback.dart';
import 'line_renderer.dart';
import 'line_scene.dart';

/// A line icon, drawn at any stroke width, that plays its motion when the pointer arrives or it is
/// tapped.
///
/// ```dart
/// const KubaiLineIcon(KubaiLineIcons.bell)
/// const KubaiLineIcon(KubaiLineIcons.bell, strokeWidth: 1.5, variant: KubaiLineVariant.lineDuo)
/// KubaiLineIcon(KubaiLineIcons.wifi, active: connecting)
/// ```
///
/// A motion plays once and comes back to rest. A few repeat, such as the bars of `wifi`, for as
/// long as the pointer stays or [active] is true.
class KubaiLineIcon extends KubaiIconWidget {
  /// The line icon [icon], one of [KubaiLineIcons].
  const KubaiLineIcon(
    this.icon, {
    this.strokeWidth = 2,
    this.variant = KubaiLineVariant.outline,
    this.background,
    super.size,
    super.color,
    super.badgeColor,
    super.semanticBadge,
    super.active,
    super.trigger,
    super.progress,
    super.interactive,
    super.semanticLabel,
    super.key,
  }) : assert(strokeWidth > 0, 'strokeWidth is more than 0');

  /// The icon to draw.
  final KubaiLineIconData icon;

  /// The width of its lines on a 24-unit grid.
  final double strokeWidth;

  /// How it is drawn.
  final KubaiLineVariant variant;

  /// What the light tones of [KubaiLineVariant.lineDuo] and [KubaiLineVariant.solidTint] are mixed
  /// with. Defaults to white, or to black where the [IconTheme] is close to white, as in a dark
  /// theme.
  final Color? background;

  @override
  String get name => icon.name;

  @override
  State<KubaiLineIcon> createState() => _KubaiLineIconState();
}

class _KubaiLineIconState extends KubaiIconState<KubaiLineIcon> {
  late LineIcon _icon = lineIcon(widget.icon);
  late LineScene _scene = _makeScene();
  late LinePlayback _playback = LinePlayback(LineMotion(_icon, _scene));

  LineScene _makeScene() => LineScene.of(_icon, widget.strokeWidth, widget.variant);

  @override
  MotionDriver get motion => _playback;

  @override
  void didUpdateWidget(KubaiLineIcon old) {
    final other = old.icon.name != widget.icon.name;
    if (other) _icon = lineIcon(widget.icon);
    if (other || old.strokeWidth != widget.strokeWidth || old.variant != widget.variant) {
      _scene = _makeScene();
      final motion = LineMotion(_icon, _scene);
      if (other) {
        _playback = LinePlayback(motion);
        restart();
      } else {
        _playback.motion = motion;
      }
    }
    super.didUpdateWidget(old);
  }

  @override
  IconArt art(BuildContext context, Color color) {
    final ambient = IconTheme.of(context).color;
    final background = widget.background ?? (ambient != null && nearWhite(ambient) ? const Color(0xFF000000) : const Color(0xFFFFFFFF));
    return _LineArt(_scene, _playback, (
      dark: color,
      light: mixColor(color, background, 0.42),
      area: mixColor(color, background, 0.2),
      badge: widget.badgeColor ?? (widget.semanticBadge ? toneColor(_icon.tone) : null),
    ));
  }
}

class _LineArt extends IconArt {
  _LineArt(this.scene, this.playback, this.inks);

  final LineScene scene;
  final LinePlayback playback;
  final LineInks inks;

  @override
  Rect get box => const Rect.fromLTWH(0, 0, 24, 24);

  @override
  void paint(Canvas canvas, double now, double? progress) {
    final motion = playback.motion;
    final t = progress == null
        ? playback.time(now)
        : progress > 0
        ? progress * motion.length
        : null;
    paintLine(canvas, scene, motion.poses(t), inks);
  }

  @override
  bool sameAs(_LineArt other) => other.scene == scene && other.playback == playback && other.inks == inks;
}
