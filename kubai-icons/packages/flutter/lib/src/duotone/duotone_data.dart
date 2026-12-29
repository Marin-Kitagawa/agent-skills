import 'package:flutter/foundation.dart';

import '../packed.dart';
import '../svg.dart';

part 'icons.g.dart';

/// A two-tone icon, one of [KubaiDuotoneIcons].
@immutable
class KubaiDuotoneIconData {
  const KubaiDuotoneIconData._(this.name, this._data);

  /// The icon's name on icons.kubai.design, such as `alarm-clock`.
  final String name;
  final String _data;

  @override
  String toString() => 'KubaiDuotoneIconData($name)';
}

final Map<String, DuoIcon> _icons = {};

/// The drawing of [icon], read once.
DuoIcon duoIcon(KubaiDuotoneIconData icon) => _icons[icon.name] ??= DuoIcon(unpack(icon._data));

/// A two-tone icon's layers on a 16-unit grid, and its motion.
class DuoIcon {
  /// Reads the data tools/flutter.mjs writes.
  DuoIcon(Map<String, Object?> json)
    : tone = json['tone'] as String?,
      fit = json['square'] == true ? round3(13 / 12) : 1,
      _ms = (json['ms'] as num?)?.toDouble(),
      layers = [for (final (i, l) in (json['layers']! as List<Object?>).indexed) DuoLayer(l! as Map<String, Object?>, i)],
      moves = {
        for (final MapEntry(:key, :value) in (json['moves']! as Map<String, Object?>).entries) key: DuoMove(value! as Map<String, Object?>),
      };

  /// The meaning of the icon's badge as a colour, `#RRGGBB`.
  final String? tone;

  /// How much larger than drawn the icon is shown: square ones are drawn on 12 units of the 16.
  final double fit;
  final double? _ms;

  /// The layers, from back to front.
  final List<DuoLayer> layers;

  /// The moves, by the name of the layer they move; `all` moves the whole icon.
  final Map<String, DuoMove> moves;

  /// How long the motion in runs, in ms: 480, and 110 more for each keyframe after the first.
  late final double duration =
      _ms ?? 480 + 110.0 * (moves.values.expand((m) => m.targets.values).fold(1, (n, t) => t.length > n ? t.length : n) - 1);
}

/// One layer.
class DuoLayer {
  /// Reads layer [index] of an icon.
  DuoLayer(Map<String, Object?> json, int index)
    : name = '${json['n'] ?? index}',
      shape = SvgPath(json['d']! as String),
      light = json['tone'] == 'b',
      part = json['part'] as String? ?? '#$index',
      stroke = (json['sw'] as num?)?.toDouble(),
      gap = (json['gap'] as num?)?.toDouble() ?? 0,
      clip = switch (json['clip']) {
        final String d => SvgPath(d),
        _ => null,
      },
      cuts = [
        for (final c in json['cut'] as List<Object?>? ?? const [])
          if (c case {'d': final String d}) (shape: SvgPath(d), stroke: ((c as Map<String, Object?>)['sw'] as num?)?.toDouble()),
      ];

  /// The name its move goes by.
  final String name;

  /// The shape.
  final SvgPath shape;

  /// Drawn in the light tone.
  final bool light;

  /// Layers of one part cut no gaps in each other.
  final String part;

  /// The width of its stroke; without one it is filled.
  final double? stroke;

  /// The gap it cuts round itself out of the layers behind, or 0 for none.
  final double gap;

  /// What of the layer shows.
  final SvgPath? clip;

  /// Shapes cut out of the layer.
  final List<({SvgPath shape, double? stroke})> cuts;
}

/// How a layer moves on hover. Values go by the names of the web package: `x` and `y` move, `r`
/// turns, `s`, `sx` and `sy` scale, `a` is the opacity and `w` how much of a stroke is drawn.
class DuoMove {
  /// Reads one entry of an icon's `moves`.
  DuoMove(Map<String, Object?> json)
    : origin = switch (json['o']) {
        [final num x, final num y] => (x.toDouble(), y.toDouble()),
        _ => (8, 8),
      },
      rest = {
        ..._neutral,
        for (final MapEntry(:key, :value) in (json['rest'] as Map<String, Object?>? ?? const {}).entries) key: (value! as num).toDouble(),
      },
      targets = {
        for (final key in _neutral.keys)
          if (json[key] case final num v)
            key: [v.toDouble()]
          else if (json[key] case final List<Object?> v)
            key: [for (final n in v) (n! as num).toDouble()]
          else if ((json['rest'] as Map<String, Object?>?)?[key] case final num v)
            key: [v.toDouble()],
      };

  static const _neutral = {'x': 0.0, 'y': 0.0, 'r': 0.0, 's': 1.0, 'sx': 1.0, 'sy': 1.0, 'a': 1.0, 'w': 1.0};

  /// The point it turns and scales about.
  final (double, double) origin;

  /// The pose at rest.
  final Map<String, double> rest;

  /// Where each value it changes goes on hover, through keyframes when there are several.
  final Map<String, List<double>> targets;
}
