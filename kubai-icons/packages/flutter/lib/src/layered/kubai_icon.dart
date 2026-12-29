import 'package:flutter/widgets.dart';

import '../icon_widget.dart';
import '../motion_driver.dart';
import 'layered_colors.dart';
import 'layered_data.dart';
import 'layered_motion.dart';
import 'rest_image.dart';

/// The two looks of a layered icon.
enum KubaiIconVariant {
  /// Full colour.
  color,

  /// Fills lifted toward white, outlines a step deeper, white marks turned deep.
  soft,
}

/// A layered icon, with shaded surfaces and a soft shadow, that plays its motion when the pointer
/// is over it or it is tapped.
///
/// ```dart
/// const KubaiIcon(KubaiIcons.folder, color: kubaiBlue)
/// KubaiIcon(KubaiIcons.bell, trigger: unread)
/// KubaiIcon(KubaiIcons.folderPlus, size: 40, variant: KubaiIconVariant.soft, semanticBadge: true)
/// ```
///
/// All of its colours are derived from [color]. The shadow reaches a little outside [size].
class KubaiIcon extends KubaiIconWidget {
  /// The layered icon [icon], one of [KubaiIcons].
  const KubaiIcon(
    this.icon, {
    this.variant = KubaiIconVariant.color,
    this.selected,
    this.onSelectedChanged,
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
  final KubaiIconData icon;

  /// The look.
  final KubaiIconVariant variant;

  /// Whether an icon that a tap toggles, one of the bookmarks, is on. Leave it out and the icon
  /// keeps track by itself. Other icons ignore it.
  final bool? selected;

  /// Called with the new state when a tap toggles the icon.
  final ValueChanged<bool>? onSelectedChanged;

  @override
  String get name => icon.name;

  @override
  State<KubaiIcon> createState() => _KubaiIconState();
}

class _KubaiIconState extends KubaiIconState<KubaiIcon> {
  late bool _selected = widget.selected ?? false;
  late LayeredMotion _motion = LayeredMotion(layeredIcon(widget.icon), selected: _selected);
  LayeredColors? _colors;
  Object? _colorKey;
  final RestImage _image = RestImage();

  @override
  MotionDriver get motion => _motion;

  @override
  bool get wantsTaps => _motion.icon.tap && widget.interactive && widget.progress == null;

  @override
  bool tapped() {
    if (!wantsTaps) return false;
    final next = !_selected;
    if (widget.selected == null) _select(next);
    widget.onSelectedChanged?.call(next);
    return true;
  }

  void _select(bool on) {
    _selected = on;
    _motion.setSelected(on, now, instant: reduced);
    if (reduced) setState(() {});
    run();
  }

  @override
  void didUpdateWidget(KubaiIcon old) {
    if (old.icon.name != widget.icon.name) {
      _selected = widget.selected ?? _selected;
      _motion = LayeredMotion(layeredIcon(widget.icon), selected: _selected);
      restart();
    } else if (widget.selected case final on? when on != _selected) {
      _select(on);
    }
    super.didUpdateWidget(old);
  }

  @override
  void dispose() {
    _image.dispose();
    super.dispose();
  }

  @override
  IconArt art(BuildContext context, Color color) {
    final badge = widget.badgeColor ?? (widget.semanticBadge ? toneColor(_motion.icon.tone) : null);
    final key = (color, badge, widget.variant);
    if (key != _colorKey) {
      _colorKey = key;
      _colors = LayeredColors(color, soft: widget.variant == KubaiIconVariant.soft, badge: badge);
    }
    return _LayeredArt(
      _motion,
      _colors!,
      _selected,
      _image,
      MediaQuery.maybeDevicePixelRatioOf(context) ?? View.of(context).devicePixelRatio,
    );
  }
}

class _LayeredArt extends IconArt {
  _LayeredArt(this.motion, this.colors, this.selected, this.image, this.pixelRatio);

  final LayeredMotion motion;
  final LayeredColors colors;
  final bool selected;
  final RestImage image;
  final double pixelRatio;

  @override
  Rect get box => const Rect.fromLTWH(0, -3, 31, 31);

  @override
  void paint(Canvas canvas, double now, double? progress) => image.paint(
    canvas,
    progress == null ? motion.pose(now) : motion.icon.pose(progress, active: selected),
    colors,
    pixelRatio,
    still: progress == null ? !motion.moving(now) : progress == 0 || progress == 1,
  );

  @override
  bool sameAs(_LayeredArt other) =>
      other.motion == motion && other.colors == colors && other.selected == selected && other.pixelRatio == pixelRatio;
}
