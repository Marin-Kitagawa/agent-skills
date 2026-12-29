import 'dart:ui';

/// The colours of a layered icon, after packages/core/src/color.js. Every colour is drawn against
/// a reference blue, #5393FF, and moved to the icon's colour by how much lighter or darker it is.
class LayeredColors {
  /// The colours for [accent], opaque; [badge] is the badge's own.
  LayeredColors(Color accent, {this.soft = false, Color? badge})
    : _fill = soft ? _mix(accent, _white, 0.9) : accent,
      _edge = soft ? _mix(accent, _black, 0.84) : accent,
      _accent = accent,
      _badge = badge;

  /// The soft look: fills lifted toward white, outlines a step deeper, white marks turned deep.
  final bool soft;
  final Color _fill, _edge, _accent;
  final Color? _badge;
  final Map<String, Color> _made = {};

  static const Color _white = Color(0xFFFFFFFF), _black = Color(0xFF000000);

  static Color _mix(Color a, Color b, double k) =>
      Color.from(alpha: 1, red: a.r * k + b.r * (1 - k), green: a.g * k + b.g * (1 - k), blue: a.b * k + b.b * (1 - k));

  static Color _hex(String s) => Color(0xFF000000 | int.parse(s, radix: 16));

  /// [to], as much lighter or darker as [source] is than the reference blue.
  static Color _tint(String source, Color to) {
    final s = _hex(source), k = ((s.r * 255 - 83) / (255 - 83) + (s.g * 255 - 147) / (255 - 147)) / 2;
    if (k.abs() < 0.005) return to;
    return k > 0 ? _mix(to, _white, 1 - k) : _mix(to, _black, 1 + k);
  }

  Color _resolve(String token) => switch (token[0]) {
    'c' => _tint(token.substring(1), _fill),
    'e' => _tint(token.substring(1), _edge),
    'b' => _tint(token.substring(1, 7), _badge ?? _hex(token.substring(7))),
    'p' => soft ? _mix(_resolve(token.substring(1)), _white, 0.28) : _resolve(token.substring(1)),
    'w' => soft ? _mix(_accent, _black, 0.65) : _white,
    '#' => _hex(token.substring(1)),
    _ => throw FormatException('Unknown colour', token),
  };

  /// The colour a token stands for (see tools/flutter-layered.mjs).
  Color operator [](String token) => _made[token] ??= _resolve(token);

  /// The colour of the drop shadow.
  late final Color shadow = _tint('8AB6FF', _fill).withValues(alpha: 0.21);
}
