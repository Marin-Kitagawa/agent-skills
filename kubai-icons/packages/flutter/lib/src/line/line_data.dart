import 'package:flutter/foundation.dart';

import '../packed.dart';
import '../svg.dart';

part 'icons.g.dart';

/// A line icon, one of [KubaiLineIcons].
@immutable
class KubaiLineIconData {
  const KubaiLineIconData._(this.name, this._data);

  /// The icon's name on icons.kubai.design, such as `alarm-clock`.
  final String name;
  final String _data;

  @override
  String toString() => 'KubaiLineIconData($name)';
}

final Map<String, LineIcon> _icons = {};

/// The drawing of [icon], read once.
LineIcon lineIcon(KubaiLineIconData icon) => _icons[icon.name] ??= LineIcon(unpack(icon._data));

/// A line icon's layers at the stroke widths it is drawn for, and its motion.
class LineIcon {
  /// Reads the data tools/flutter.mjs writes.
  LineIcon(Map<String, Object?> json)
    : tone = json['tone'] as String?,
      fx = [for (final f in json['fx']! as List<Object?>) (f! as Map<String, Object?>)],
      _drawings = [
        for (final MapEntry(:key, :value) in (json['w']! as Map<String, Object?>).entries)
          (stroke: double.parse(key), layers: LineDrawing(value! as Map<String, Object?>)),
      ];

  /// The meaning of the icon's badge as a colour, `#RRGGBB`.
  final String? tone;

  /// The motion: one or more effects, each its settings.
  final List<Map<String, Object?>> fx;
  final List<({double stroke, LineDrawing layers})> _drawings;

  /// The layers drawn for the stroke nearest [stroke], the first of two as near.
  LineDrawing drawing(double stroke) => _drawings.reduce((a, b) => (b.stroke - stroke).abs() < (a.stroke - stroke).abs() ? b : a).layers;
}

/// The layers at one stroke width.
class LineDrawing {
  /// Reads one entry of an icon's `w`.
  LineDrawing(Map<String, Object?> json)
    : outline = _layers(json['o']),
      fill = _layers(json['f']),
      areas = _layers([...json['x'] as List<Object?>? ?? [], ...json['a'] as List<Object?>? ?? []]);

  /// The layers of every variant but fill.
  final List<LineLayer> outline;

  /// The layers of the fill variant.
  final List<LineLayer> fill;

  /// Areas only the solid-tint variant fills.
  final List<LineLayer> areas;

  static List<LineLayer> _layers(Object? list) => [for (final l in list! as List<Object?>) LineLayer(l! as Map<String, Object?>)];
}

/// How a layer is drawn: a stroke, a closed outline, or a filled shape.
enum LineKind {
  /// A stroke.
  line,

  /// A closed outline, filled in the fill variant.
  shell,

  /// A filled shape.
  solid,
}

/// One layer. See packages/core/src/line.js for what each setting does.
class LineLayer {
  /// Reads one layer.
  LineLayer(Map<String, Object?> json)
    : shape = SvgPath(json['d']! as String),
      kind = switch (json['k']) {
        'shell' => LineKind.shell,
        'solid' => LineKind.solid,
        _ => LineKind.line,
      },
      key = '${json['key']}',
      part = json['part'] as String?,
      lit = json['lit'] == true,
      tint = json['tint'] == true,
      ghost = json['ghost'] == true,
      gap = _truthy(json['gap']),
      occludes = _truthy(json['occ']),
      on = json['on'] as String?,
      matrix = switch (json['tf']) {
        final String t => svgTransform(t),
        _ => null,
      },
      scale = (json['sc'] as num?)?.toDouble() ?? 1,
      butt = json['cap'] == 'butt',
      cutArea = _path(json['cutD']),
      cutStroke = switch (json['cut']) {
        {'d': final String d, 'w': final num w} => (shape: SvgPath(d), width: w.toDouble()),
        _ => null,
      },
      clips = [
        for (final c in json['clip'] as List<Object?>? ?? const [])
          if (c case [final Object key, final String kind, ...final rest])
            (key: '$key', kind: kind, area: rest.isEmpty ? null : _path(rest.first)),
      ];

  static bool _truthy(Object? v) => v != null && v != false && v != 0;
  static SvgPath? _path(Object? d) => d is String ? SvgPath(d) : null;

  /// The shape.
  final SvgPath shape;

  /// How the shape is drawn.
  final LineKind kind;

  /// The name the motion moves it by.
  final String key;

  /// Layers of one part cut no gaps in each other.
  final String? part;

  /// Light in the line-duo variant.
  final bool lit;

  /// Filled in the solid-tint variant.
  final bool tint;

  /// Hidden but for the motion.
  final bool ghost;

  /// Cuts a gap round itself out of the layers behind.
  final bool gap;

  /// Cuts its whole shape and a gap out of the layers behind.
  final bool occludes;

  /// The layer it sits in, which it is a hole of in the fill variant.
  final String? on;

  /// The layer's own transform.
  final Float64List? matrix;

  /// The scale in [matrix], which strokes are divided by.
  final double scale;

  /// Whether strokes end square at their end points.
  final bool butt;

  /// A shape cut out of the layers behind instead of a gap.
  final SvgPath? cutArea;

  /// A stroke cut out of the layers behind instead of a gap.
  final ({SvgPath shape, double width})? cutStroke;

  /// What a light part leaves to the dark strokes it reaches under.
  final List<({String key, String kind, SvgPath? area})> clips;
}
