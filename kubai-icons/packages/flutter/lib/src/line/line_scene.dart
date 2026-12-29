import 'dart:typed_data';
import 'dart:ui';

import '../svg.dart';
import 'line_data.dart';

/// The four ways a line icon is drawn.
enum KubaiLineVariant {
  /// Lines in one colour.
  outline,

  /// Inner and key parts in a light tone, under the dark lines.
  lineDuo,

  /// Closed shapes filled, details knocked out.
  fill,

  /// Dark lines over areas filled in a light tone.
  solidTint,
}

/// What a shape is painted in.
enum LineInk {
  /// The icon's colour.
  dark,

  /// The light tone of the line-duo variant.
  light,

  /// The fill of the solid-tint variant.
  area,

  /// In a mask: hidden.
  cut,

  /// In a mask: shown again.
  keep,
}

/// One shape, moved by the motion of [key].
class LineOp {
  /// A shape filled when [filled], and stroked when [width] is above 0.
  LineOp(
    LineLayer layer,
    this.ink, {
    SvgPath? shape,
    Path? path,
    this.filled = false,
    this.width = 0,
    this.butt = false,
    this.miter = false,
    this.evenOdd = false,
    this.normalized = true,
    bool moved = true,
  }) : key = layer.key,
       ghost = layer.ghost,
       badge = layer.key == 'badge',
       source = path == null ? shape ?? layer.shape : null,
       path = path ?? (shape ?? layer.shape).path,
       matrix = moved ? layer.matrix : null;

  /// The name the motion moves it by.
  final String key;

  /// Hidden but for the motion.
  final bool ghost;

  /// Part of the icon's badge.
  final bool badge;

  /// The path data, unless [path] was put together from several.
  final SvgPath? source;

  /// The shape.
  final Path path;

  /// The shape's own transform.
  final Float64List? matrix;

  /// What it is painted in.
  final LineInk ink;

  /// Whether the shape is filled.
  final bool filled;

  /// The width of its stroke, or 0 for none.
  final double width;

  /// Square ends, a mitred join, the even-odd fill rule.
  final bool butt, miter, evenOdd;

  /// Whether a dash counts in shares of the path's length rather than in units.
  final bool normalized;
}

/// A shape and the masks it is seen through.
class LineItem {
  /// [op] seen through [masks], each a list of shapes that hide or show again.
  LineItem(this.op, this.masks);

  /// The shape.
  final LineOp op;

  /// The masks.
  final List<List<LineOp>> masks;
}

/// The shapes of a line icon at one stroke width in one variant, as lineMarkup() in
/// packages/core/src/line.js puts them together.
class LineScene {
  /// The scene of [icon] with lines [stroke] wide.
  factory LineScene(LineIcon icon, double stroke, KubaiLineVariant variant) {
    final drawing = icon.drawing(stroke);
    final fill = variant == KubaiLineVariant.fill;
    final tinted = variant == KubaiLineVariant.solidTint;
    final duo = variant == KubaiLineVariant.lineDuo;
    final layers = fill ? drawing.fill : drawing.outline;
    final gap = round3(0.5 * stroke + 0.75);
    final named = {for (final (i, l) in layers.indexed) l.key: i};

    LineInk ink(LineLayer l) => duo && l.lit ? LineInk.light : LineInk.dark;
    // How deep layer j sits in layer i, in the fill variant.
    int? depth(int j, int i) {
      if (!fill) return null;
      int? at = j;
      for (var d = 1; at != null && layers[at].on != null && d <= 8; d++) {
        at = named[layers[at].on];
        if (at == i) return d;
      }
      return null;
    }

    bool solid(LineLayer l) => l.kind == LineKind.solid || (l.kind == LineKind.shell && fill);
    LineOp shape(LineLayer l, LineInk ink, {double extra = 0, bool? filled}) {
      final whole = l.kind == LineKind.solid;
      final width = round3((stroke + extra) / l.scale);
      if (!(filled ?? solid(l))) return LineOp(l, ink, width: width, butt: l.butt && extra == 0);
      return LineOp(l, ink, filled: true, width: whole ? round3(extra / l.scale) : width);
    }

    // The clear bands the parts in front cut round them out of layer i.
    List<LineOp> bands(int i, LineInk ink) => [
      for (var j = i + 1; j < layers.length; j++)
        if (layers[j].part != layers[i].part && depth(j, i) == null)
          if (layers[j] case final m)
            if (m.cutArea != null)
              LineOp(m, ink, shape: m.cutArea, filled: true)
            else if (m.cutStroke case (shape: final s, width: final w))
              LineOp(m, ink, shape: s, width: round3(w), miter: true, moved: false)
            else if (m.gap || m.occludes)
              shape(m, ink, extra: 2 * gap, filled: m.occludes || solid(m)),
    ];
    // line-duo: a light part loses the far half of each dark stroke it reaches under.
    List<LineOp> giveWay(({String key, String kind, SvgPath? area}) clip) {
      final at = named[clip.key]!, m = layers[at];
      if (clip.kind == 'strip') return [LineOp(m, LineInk.cut, shape: clip.area, filled: true), ...bands(at, LineInk.keep)];
      final keep = Path();
      if (clip.kind == 'out') keep.addRect(const Rect.fromLTRB(-12, -12, 36, 36));
      keep.addPath(clip.kind == 'in' || clip.kind == 'out' ? m.shape.path : clip.area!.path, Offset.zero);
      return [
        LineOp(m, LineInk.cut, width: round3((2 * stroke + 0.5) / m.scale), normalized: false),
        LineOp(m, LineInk.keep, path: keep, filled: true, evenOdd: true),
        ...bands(at, LineInk.keep),
      ];
    }

    final under = <LineItem>[], back = <LineItem>[], front = <LineItem>[];
    for (final (i, l) in layers.indexed) {
      final host = fill && l.on != null ? named[l.on] : null;
      // A layer in one of the same paint is drawn by its hole alone. Only a badge has its own paint.
      if (host != null && (layers[host].key == 'badge') == (l.key == 'badge')) continue;
      final cuts = [
        for (var j = i + 1; j < layers.length; j++)
          if (depth(j, i) case final d?) shape(layers[j], d.isOdd ? LineInk.cut : LineInk.keep),
        ...bands(i, LineInk.cut),
      ];
      if (tinted && l.tint) {
        final holes = [
          for (final m in layers.skip(i + 1))
            if (m.on == l.key && m.kind != LineKind.line) shape(m, LineInk.cut, filled: true),
        ];
        under.add(
          LineItem(LineOp(l, LineInk.area, filled: true), [
            if (cuts.isNotEmpty || holes.isNotEmpty) [...cuts, ...holes],
          ]),
        );
      }
      final light = duo && l.lit;
      (light ? back : front).add(LineItem(shape(l, ink(l)), [if (cuts.isNotEmpty) cuts, if (light) ...l.clips.map(giveWay)]));
    }
    if (tinted) under.addAll([for (final a in drawing.areas) LineItem(LineOp(a, LineInk.area, filled: true), const [])]);
    return LineScene._([...under, ...back, ...front], fill);
  }

  LineScene._(this.items, this.fill);

  static final Expando<Map<(double, KubaiLineVariant), LineScene>> _made = Expando();

  /// The scene of [icon], put together once for each stroke width and variant.
  static LineScene of(LineIcon icon, double stroke, KubaiLineVariant variant) =>
      (_made[icon] ??= {})[(stroke, variant)] ??= LineScene(icon, stroke, variant);

  /// The shapes, from back to front.
  final List<LineItem> items;

  /// Whether this is the fill variant, where parts fade in instead of being drawn.
  final bool fill;

  /// The middle of the part named [key], for effects that turn it about itself.
  Offset centre(String key) {
    for (final item in items) {
      if (item.op.key != key) continue;
      final box = item.op.source!.bounds, m = item.op.matrix;
      if (box.width > 0 || box.height > 0) return m == null ? box.center : _through(m, box.center);
      break;
    }
    // A part drawn only as a hole: the middle of its path data's points, as on the web.
    for (final op in items.expand((i) => i.masks).expand((m) => m)) {
      if (op.key == key && op.source != null) return op.source!.pointsCentre;
    }
    return const Offset(12, 12);
  }
}

/// Where the affine matrix [m] takes [p].
Offset _through(Float64List m, Offset p) => Offset(m[0] * p.dx + m[4] * p.dy + m[12], m[1] * p.dx + m[5] * p.dy + m[13]);
