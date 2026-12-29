// Every icon's motion against the web runtime's, frame by frame. The frames are recorded by
//   node tools/flutter-reference.mjs
// and KUBAI_MOTION_REFERENCE names the folder they are in; without it these tests are skipped.
import 'dart:convert';
import 'dart:io';
import 'dart:math' as math;

import 'package:flutter_test/flutter_test.dart';
import 'package:kubai_icons/catalog.dart';
import 'package:kubai_icons/src/duotone/duotone_data.dart';
import 'package:kubai_icons/src/duotone/duotone_motion.dart';
import 'package:kubai_icons/src/layered/layered_data.dart';
import 'package:kubai_icons/src/layered/layered_motion.dart';
import 'package:kubai_icons/src/line/line_data.dart';
import 'package:kubai_icons/src/line/line_motion.dart';
import 'package:kubai_icons/src/line/line_scene.dart';
import 'package:kubai_icons/src/svg.dart';

typedef Json = Map<String, Object?>;

final String? _folder = Platform.environment['KUBAI_MOTION_REFERENCE'];
final String? _skip = _folder == null ? 'KUBAI_MOTION_REFERENCE is not set' : null;

Json _read(String file) => jsonDecode(File('$_folder/$file').readAsStringSync()) as Json;

/// The furthest each value was from the web's, by icon, and the test's failure when one is too far.
class _Worst {
  final Map<String, (double, String)> _by = {};

  void add(String icon, double off, String Function() where) {
    if (off > (_by[icon]?.$1 ?? 0)) _by[icon] = (off, where());
  }

  void expectWithin(double limit, {bool Function(String icon)? except}) {
    final over = _by.entries.where((e) => e.value.$1 > limit || e.value.$1.isNaN).where((e) => !(except?.call(e.key) ?? false)).toList()
      ..sort((a, b) => b.value.$1.compareTo(a.value.$1));
    expect(
      over,
      isEmpty,
      reason: over.take(20).map((e) => '${e.key}: off by ${e.value.$1.toStringAsFixed(3)} at ${e.value.$2}').join('\n'),
    );
  }
}

/// How far apart two canvas matrices put the points of a grid [size] units wide.
double _apart(List<double> a, List<double> b, double size) {
  var off = 0.0;
  for (final (x, y) in [(0.0, 0.0), (size, 0.0), (0.0, size), (size, size)]) {
    final dx = (a[0] - b[0]) * x + (a[4] - b[4]) * y + a[12] - b[12], dy = (a[1] - b[1]) * x + (a[5] - b[5]) * y + a[13] - b[13];
    off = math.max(off, math.sqrt(dx * dx + dy * dy));
  }
  return off;
}

double _attribute(Json layer, String name, double or) => layer[name] == null ? or : double.parse(layer[name]! as String);

/// How much of a stroke the web's dash draws.
double _dash(Json layer) =>
    layer['stroke-dasharray'] == null ? 1 : double.parse((layer['stroke-dasharray']! as String).split(RegExp('[ ,]')).first);

void main() {
  test('two-tone', skip: _skip, () {
    final reference = _read('motion-reference.json'), worst = _Worst();
    for (final entry in KubaiCatalog.duotone) {
      final recorded = reference[entry.name] as Json?;
      if (recorded == null) continue;
      final icon = duoIcon(entry.icon);
      expect(icon.duration, recorded['duration'], reason: entry.name);
      for (final MapEntry(key: scenario, :value) in (recorded['scenarios']! as Json).entries) {
        final events = [...(value! as Json)['events']! as List<Object?>], motion = DuoMotion(icon);
        for (final frame in ((value as Json)['frames']! as List<Object?>).cast<Json>()) {
          final t = (frame['t']! as num).toDouble(), poses = motion.poses(t);
          for (final MapEntry(key: layer, value: web) in (frame['layers']! as Json).entries) {
            final v = poses[layer]!, at = web! as Json;
            final (ox, oy) = icon.moves[layer]!.origin;
            void check(String what, double off) => worst.add(entry.name, off, () => '$scenario $t $layer $what');
            check(
              'transform',
              _apart(
                poseMatrix(v['x']!, v['y']!, v['r']!, v['s']! * v['sx']!, v['s']! * v['sy']!, ox, oy),
                svgTransform(at['transform'] as String? ?? ''),
                16,
              ),
            );
            check('opacity', (v['a']!.clamp(0, 1) - _attribute(at, 'opacity', 1)).abs());
            if (at['stroke-dasharray'] != null) check('dash', (v['w']!.clamp(0, 1) - _dash(at)).abs());
          }
          while (events.isNotEmpty && ((events.first! as List<Object?>)[0]! as num) <= t + 1e-6) {
            motion.setActive((events.removeAt(0)! as List<Object?>)[1]! as bool, t);
          }
        }
      }
    }
    worst.expectWithin(0.02);
  });

  test('line', skip: _skip, () {
    final reference = _read('line-motion-reference.json'), worst = _Worst();
    for (final entry in KubaiCatalog.line) {
      final recorded = reference[entry.name] as Json?;
      if (recorded == null) continue;
      final icon = lineIcon(entry.icon);
      for (final variant in [KubaiLineVariant.outline, KubaiLineVariant.fill]) {
        final web = recorded[variant.name]! as Json, motion = LineMotion(icon, LineScene.of(icon, 2, variant));
        expect(motion.length, closeTo(web['span']! as num, 1e-6), reason: entry.name);
        expect(motion.loops, web['loops'], reason: entry.name);
        for (final frame in (web['frames']! as List<Object?>).cast<Json>()) {
          final t = (frame['t']! as num).toDouble();
          final poses = motion.poses(!motion.loops && t >= motion.length ? null : t);
          for (final MapEntry(key: layer, :value) in (frame['layers']! as Json).entries) {
            final at = value! as Json, pose = poses[layer] ?? const LinePose();
            void check(String what, double off) => worst.add(entry.name, off, () => '${variant.name} $t $layer $what');
            check('transform', _apart(pose.matrix, svgTransform(at['transform']! as String), 24));
            // A part drawn only during the motion is hidden at rest.
            if (pose.a != null) check('opacity', (pose.a!.clamp(0, 1) - _attribute(at, 'opacity', 1)).abs());
            if (pose.w != null) check('dash', (pose.w!.clamp(0, 1) - _dash(at)).abs());
            if (at['clip'] case final String clip) {
              final [w, h] = clip.split(' ').map(double.parse).toList();
              final window = pose.window!;
              check('clip', math.max((window.width - w).abs(), (window.height - h).abs()));
            }
          }
        }
      }
    }
    worst.expectWithin(0.02);
  });

  test('layered', skip: _skip, () {
    final reference = _read('layered-numbers-reference.json'), worst = _Worst();
    final frameTime = (reference['frame']! as num).toDouble(), scenarios = reference['events']! as Json;
    for (final KubaiCatalogEntry(icon: data) in KubaiCatalog.layered) {
      final icon = layeredIcon(data), drawings = layeredJson(data)['d']! as List<Object?>;
      final read = {for (final (i, d) in drawings.indexed) icon.drawings[i]: _Numbers(d! as Json)};
      for (final MapEntry(key: scenario, value: frames) in ((reference['icons']! as Json)[data.name]! as Json).entries) {
        final motion = LayeredMotion(icon), events = [...scenarios[scenario]! as List<Object?>];
        for (final recorded in (frames! as List<Object?>).cast<List<Object?>>()) {
          final frame = recorded[0]! as int, web = recorded[1]! as List<Object?>;
          while (events.isNotEmpty && ((events.first! as List<Object?>)[0]! as int) < frame) {
            final [Object? at, Object? kind, Object? on] = events.removeAt(0)! as List<Object?>;
            final now = (at! as int) * frameTime;
            kind == 'hover' ? motion.setActive(on! as bool, now) : motion.setSelected(on! as bool, now);
          }
          // Where an icon changes shape at once, it may do so a keyframe's distance early or late.
          var off = double.infinity;
          for (final late in const [0.0, -5.0, 5.0]) {
            if (off > 0.1) {
              final pose = motion.pose(math.max(0, frame * frameTime + late));
              off = math.min(off, read[pose.drawing]!.off(pose.values, web));
            }
          }
          worst.add(data.name, off, () => '$scenario frame $frame');
        }
      }
    }
    // These swap one shape for another that looks much the same, so when they do cannot be told from
    // their numbers.
    const swapping = ['backpack', 'basketball', 'cooler', 'first-aid', 'playlist'];
    worst.expectWithin(0.25, except: (icon) => swapping.any(icon.startsWith));
  });

  test('layered icons carry on from where they are when the pointer comes and goes', () {
    for (final KubaiCatalogEntry(icon: data) in KubaiCatalog.layered) {
      final motion = LayeredMotion(layeredIcon(data));
      var now = 0.0;
      for (final (wait, on) in const [(0, true), (90, false), (60, true), (200, false), (30, true)]) {
        now += wait;
        final before = motion.pose(now);
        motion.setActive(on, now);
        final after = motion.pose(now);
        if (!identical(before.drawing, after.drawing)) continue;
        for (var i = 0; i < before.values.length; i++) {
          expect(after.values[i], closeTo(before.values[i], 1e-6), reason: '${data.name} at $now');
        }
      }
    }
  });
}

/// The numbers of a layered drawing, in the order of its JSON.
class _Numbers {
  _Numbers(Json drawing) {
    _walk(drawing, '');
  }

  static final RegExp _token = RegExp(r'[A-Za-z(]|\$\d+|-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?');
  final List<double> _still = [];
  final List<int> _slot = [];

  /// How far each number can move a shape.
  final List<double> reach = [];

  /// The furthest a number is from the web's, or infinity for another drawing.
  double off(List<double> values, List<Object?> web) {
    if (web.length != reach.length) return double.infinity;
    var worst = 0.0;
    for (var i = 0; i < web.length; i++) {
      worst = math.max(worst, (at(i, values) - (web[i]! as num)).abs() * reach[i]);
    }
    return worst;
  }

  double at(int i, List<double> values) => _slot[i] < 0 ? _still[i] : values[_slot[i]];

  void _walk(Object? node, String name) {
    switch (node) {
      case final Map<String, Object?> map:
        map.forEach((k, v) => _walk(v, k));
      case final List<Object?> list when name == 'g':
        for (final gradient in list.cast<List<Object?>>()) {
          for (var i = 0; i < gradient.length; i += 2) {
            _add('${gradient[i]}', 'offset');
          }
        }
      case final List<Object?> list:
        for (final v in list) {
          _walk(v, name);
        }
      case final String text when const {'t', 'o', 'd', 'c', 'e', 'r', 'w', 'da', 'do', 'fo', 'so', 'm'}.contains(name):
        _add(text, name);
    }
  }

  void _add(String text, String name) {
    var command = '', argument = 0, start = 0, scale = false;
    while (start < text.length) {
      final m = _token.matchAsPrefix(text, start);
      if (m == null) {
        start++;
        continue;
      }
      var token = m[0]!;
      start = m.end;
      if (token == '(') {
        scale = text.substring(0, m.start).endsWith('scale');
      } else if (RegExp('[A-Za-z]').hasMatch(token) && token.length == 1) {
        command = token.toUpperCase();
        argument = 0;
      } else {
        // An arc's flags are part of the drawing, not numbers that move.
        final flag = name == 'd' && command == 'A' && (argument % 7 == 3 || argument % 7 == 4);
        argument++;
        if (flag) {
          start = m.start + 1;
          continue;
        }
        final slot = token.startsWith(r'$');
        _slot.add(slot ? int.parse(token = token.substring(1)) : -1);
        _still.add(slot ? 0 : double.parse(token));
        reach.add(scale ? 12 : 1);
      }
    }
  }
}
