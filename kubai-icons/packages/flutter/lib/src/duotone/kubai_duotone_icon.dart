import 'package:flutter/widgets.dart';

import '../icon_widget.dart';
import '../motion_driver.dart';
import 'duotone_data.dart';
import 'duotone_motion.dart';
import 'duotone_renderer.dart';

/// A two-tone icon, a dark shape on a light one, that plays its motion when the pointer is over it
/// or it is tapped.
///
/// ```dart
/// const KubaiDuotoneIcon(KubaiDuotoneIcons.bell, color: kubaiIndigo)
/// KubaiDuotoneIcon(KubaiDuotoneIcons.bell, active: ringing)
/// ```
class KubaiDuotoneIcon extends KubaiIconWidget {
  /// The two-tone icon [icon], one of [KubaiDuotoneIcons].
  const KubaiDuotoneIcon(
    this.icon, {
    this.lightColor,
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
  });

  /// The icon to draw.
  final KubaiDuotoneIconData icon;

  /// The light tone. Defaults to [color] at 40% over white, or over black when [color] is itself
  /// close to white.
  final Color? lightColor;

  @override
  String get name => icon.name;

  @override
  State<KubaiDuotoneIcon> createState() => _KubaiDuotoneIconState();
}

class _KubaiDuotoneIconState extends KubaiIconState<KubaiDuotoneIcon> {
  late DuoMotion _motion = DuoMotion(duoIcon(widget.icon));

  @override
  MotionDriver get motion => _motion;

  @override
  void didUpdateWidget(KubaiDuotoneIcon old) {
    if (old.icon.name != widget.icon.name) {
      _motion = DuoMotion(duoIcon(widget.icon));
      restart();
    }
    super.didUpdateWidget(old);
  }

  @override
  IconArt art(BuildContext context, Color color) => _DuoArt(_motion, (
    dark: color,
    light: widget.lightColor ?? mixColor(color, nearWhite(color) ? const Color(0xFF000000) : const Color(0xFFFFFFFF), 0.4),
    badge: widget.badgeColor ?? (widget.semanticBadge ? toneColor(_motion.icon.tone) : null) ?? color,
  ));
}

class _DuoArt extends IconArt {
  _DuoArt(this.motion, this.inks);

  final DuoMotion motion;
  final DuoInks inks;

  @override
  Rect get box => const Rect.fromLTWH(0, 0, 16, 16);

  @override
  void paint(Canvas canvas, double now, double? progress) =>
      paintDuotone(canvas, motion.icon, progress == null ? motion.poses(now) : DuoMotion.still(motion.icon, progress), inks);

  @override
  bool sameAs(_DuoArt other) => other.motion == motion && other.inks == inks;
}
