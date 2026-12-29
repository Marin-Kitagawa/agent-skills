import 'package:flutter/foundation.dart';

import '../packed.dart';

part 'icons.g.dart';

/// A layered icon, one of [KubaiIcons].
@immutable
class KubaiIconData {
  const KubaiIconData._(this.name, this._data);

  /// The icon's name on icons.kubai.design, such as `folder-plus`.
  final String name;
  final String _data;

  @override
  String toString() => 'KubaiIconData($name)';
}

final Map<String, LayeredIcon> _icons = {};

/// The data of an icon and its badged and slashed versions, which are packed together.
final Map<String, Map<String, Object?>> _families = {};

/// The drawing of [icon], read once.
LayeredIcon layeredIcon(KubaiIconData icon) => _icons[icon.name] ??= LayeredIcon(layeredJson(icon));

/// The data of [icon] as tools/flutter-layered.mjs writes it.
Map<String, Object?> layeredJson(KubaiIconData icon) => (_families[icon._data] ??= unpack(icon._data))[icon.name]! as Map<String, Object?>;

/// A layered icon as drawings and the keyframes that move them.
class LayeredIcon {
  /// Reads the data tools/flutter-layered.mjs writes.
  LayeredIcon(Map<String, Object?> json)
    : this._(json, [for (final d in json['d']! as List<Object?>) LayeredDrawing(d! as Map<String, Object?>)]);

  LayeredIcon._(Map<String, Object?> json, this.drawings)
    : tone = json['tone'] as String?,
      tap = json['tap'] == true,
      _tracks = {
        for (final t in json['t']! as List<Object?>)
          if (t case [final num active, final num back, final List<Object?> keys])
            (active: active == 1, back: back == 1): [for (final k in keys) _key(k! as List<Object?>, drawings)],
      };

  static (double, LayeredPose) _key(List<Object?> json, List<LayeredDrawing> drawings) {
    final v = Float64List.fromList([for (final n in json) (n! as num).toDouble()]);
    return (v[0], LayeredPose._(drawings[v[1].toInt()], Float64List.sublistView(v, 2)));
  }

  /// The meaning of the icon's badge as a colour, `#RRGGBB`.
  final String? tone;

  /// Whether a tap toggles the icon, as it does the bookmarks.
  final bool tap;

  /// The drawings its poses are made with.
  final List<LayeredDrawing> drawings;
  final Map<({bool active, bool back}), List<(double, LayeredPose)>> _tracks;

  /// The pose [progress] of the way in, 0 at rest. [back] asks for the way back to rest, which
  /// some icons run differently, and [active] for a toggled icon that is on.
  LayeredPose pose(double progress, {bool active = false, bool back = false}) {
    final on = active && tap;
    final keys = _tracks[(active: on, back: back)] ?? _tracks[(active: on, back: false)]!;
    var i = 1;
    while (i < keys.length - 1 && keys[i].$1 < progress) {
      i++;
    }
    final (from, a) = keys[i - 1];
    final (to, b) = keys[i];
    return a.towards(b, ((progress - from) / (to - from)).clamp(0.0, 1.0));
  }
}

/// A drawing and the values of the numbers it leaves open.
class LayeredPose {
  const LayeredPose._(this.drawing, this.values);

  /// The drawing it is made with.
  final LayeredDrawing drawing;

  /// The value of `$0`, `$1` and so on in the drawing.
  final List<double> values;

  /// Straight between this pose and [other]; the nearer one when they differ in more than numbers.
  LayeredPose towards(LayeredPose other, double k) {
    if (k == 0) return this;
    if (k == 1) return other;
    if (!identical(other.drawing, drawing)) return k < 0.5 ? this : other;
    return LayeredPose._(drawing, [for (final (i, v) in values.indexed) v + (other.values[i] - v) * k]);
  }

  /// This pose moved by the difference between [to] and [from], times [k].
  LayeredPose shifted(LayeredPose from, LayeredPose to, double k) {
    if (k == 0) return this;
    if (identical(from.drawing, drawing) && identical(to.drawing, drawing)) {
      return LayeredPose._(drawing, [for (final (i, v) in values.indexed) v + (to.values[i] - from.values[i]) * k]);
    }
    // Between different drawings, each number goes by its place in the tree, where all have it.
    return LayeredPose._(drawing, [
      for (final (i, v) in values.indexed)
        if ((from._at(drawing._places[i]), to._at(drawing._places[i])) case (final double a, final double b)) v + (b - a) * k else v,
    ]);
  }

  double? _at(String? place) => switch (drawing._numbers[place]) {
    null => null,
    final n when n.startsWith(r'$') => values[int.parse(n.substring(1))],
    final n => double.parse(n),
  };
}

/// A tree of shapes and the gradients they are filled with.
class LayeredDrawing {
  /// Reads one entry of an icon's `d`.
  LayeredDrawing(Map<String, Object?> json)
    : _json = json,
      gradients = [
        for (final g in json['g']! as List<Object?>)
          if (g case final List<Object?> stops)
            [for (var i = 0; i < stops.length; i += 2) (offset: '${stops[i]}', color: stops[i + 1]! as String)],
      ],
      nodes = LayeredNode._list(json['k']);

  /// The gradients, each from the top of the shape it fills to the bottom.
  final List<List<({String offset, String color})>> gradients;

  /// The shapes and groups, from back to front.
  final List<LayeredNode> nodes;

  final Map<String, Object?> _json;
  static final RegExp _number = RegExp(r'\$\d+|-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?');

  /// Every number as it is written, by its place: the way to it and the text round it.
  late final Map<String, String> _numbers = () {
    final out = <String, String>{};
    void walk(Object? v, String way) {
      if (v case final Map<String, Object?> map) {
        map.forEach((key, v) => walk(v, '$way/$key'));
      } else if (v case final List<Object?> list) {
        for (final (i, v) in list.indexed) {
          walk(v, '$way/$i');
        }
      } else if (v case final String text) {
        final around = text.replaceAll(_number, '#');
        for (final (i, m) in _number.allMatches(text).indexed) {
          out['$way $around $i'] = m[0]!;
        }
      }
    }

    walk(_json, '');
    return out;
  }();

  /// A place each open number is in.
  late final Map<int, String> _places = {
    for (final MapEntry(key: place, value: n) in _numbers.entries)
      if (n.startsWith(r'$')) int.parse(n.substring(1)): place,
  };
}

/// The shapes a [LayeredShape] can have.
enum ShapeKind {
  /// Path data.
  path,

  /// Centre and radius.
  circle,

  /// Centre and two radii.
  ellipse,

  /// Left, top, width, height and corner radius.
  rect,
}

/// A shape's geometry. A number may be left open, as `$i`.
class LayeredShape {
  LayeredShape._(this.kind, this.numbers, Map<String, Object?> json) : evenOdd = json['eo'] == 1, transform = json['t'] as String?;

  static LayeredShape? _of(Map<String, Object?> json) {
    for (final (key, kind) in const [('d', ShapeKind.path), ('c', ShapeKind.circle), ('e', ShapeKind.ellipse), ('r', ShapeKind.rect)]) {
      if (json[key] case final String numbers) return LayeredShape._(kind, numbers, json);
    }
    return null;
  }

  static List<LayeredShape>? _list(Object? json) =>
      json == null ? null : [for (final s in json as List<Object?>) _of(s! as Map<String, Object?>)!];

  /// The kind of shape.
  final ShapeKind kind;

  /// Its numbers, in the order [ShapeKind] gives, or its path data.
  final String numbers;

  /// Whether it is filled by the even-odd rule.
  final bool evenOdd;

  /// Its own transform. On a node this is the node's.
  final String? transform;

  /// Whether the shape is the same in every pose.
  late final bool still = !numbers.contains(r'$');

  /// What the renderer keeps of a shape that is [still].
  Object? cache;
}

/// A shape or a group, with the keys tools/flutter-layered.mjs describes.
class LayeredNode {
  LayeredNode._(Map<String, Object?> json)
    : children = json['k'] == null ? null : _list(json['k']),
      shape = LayeredShape._of(json),
      transform = json['t'] as String?,
      opacity = json['o'] as String?,
      fill = json['f'] as String?,
      fillOpacity = json['fo'] as String?,
      stroke = json['s'] as String?,
      strokeOpacity = json['so'] as String?,
      strokeWidth = json['w'] as String?,
      roundCap = json['cp'] == 1,
      roundJoin = json['j'] == 1,
      dash = json['da'] as String?,
      dashOffset = json['do'] as String?,
      units = (json['pl'] as num?)?.toDouble(),
      outside = json['ol'] == 1,
      cuts = LayeredShape._list(json['x']),
      clips = LayeredShape._list(json['cl']),
      fade = json['m'] as String?,
      shadow = json['sh'] == 1,
      light = json['hi'] == 1;

  static List<LayeredNode> _list(Object? json) => [for (final n in json! as List<Object?>) LayeredNode._(n! as Map<String, Object?>)];

  /// The nodes of a group.
  final List<LayeredNode>? children;

  /// The geometry of a shape.
  final LayeredShape? shape;

  /// Numbers that may be left open.
  final String? transform, opacity, fillOpacity, strokeOpacity, strokeWidth, dash, dashOffset;

  /// Paints: a colour token, or `@i` for gradient i.
  final String? fill, stroke;

  /// Round ends and joins; without them they are square and mitred.
  final bool roundCap, roundJoin;

  /// The length the path counts as for its dashes, when it is not its own.
  final double? units;

  /// Whether the inside of the shape itself is cut away, which leaves the outer half of its stroke.
  final bool outside;

  /// Shapes cut away.
  final List<LayeredShape>? cuts;

  /// Shapes it is clipped to.
  final List<LayeredShape>? clips;

  /// A fade from top to bottom: from, to, then offsets and how much shows there.
  final String? fade;

  /// Whether it casts the drop shadow, and whether light runs along its top edge.
  final bool shadow, light;

  /// Whether this is a filled shape and nothing more, but for its own transform.
  late final bool plain =
      shape != null &&
      fill != null &&
      stroke == null &&
      opacity == null &&
      fillOpacity == null &&
      cuts == null &&
      clips == null &&
      fade == null &&
      !outside &&
      !shadow &&
      !light;
}
