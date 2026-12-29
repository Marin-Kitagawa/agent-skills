import 'dart:convert';
import 'dart:io';
import 'dart:typed_data';
import 'dart:ui';

import 'package:flutter_test/flutter_test.dart';
import 'package:kubai_icons/catalog.dart';
import 'package:kubai_icons/src/duotone/duotone_data.dart';
import 'package:kubai_icons/src/duotone/duotone_motion.dart';
import 'package:kubai_icons/src/duotone/duotone_renderer.dart';
import 'package:kubai_icons/src/layered/layered_colors.dart';
import 'package:kubai_icons/src/layered/layered_data.dart';
import 'package:kubai_icons/src/layered/layered_renderer.dart';
import 'package:kubai_icons/src/line/line_data.dart';
import 'package:kubai_icons/src/line/line_motion.dart';
import 'package:kubai_icons/src/line/line_renderer.dart';
import 'package:kubai_icons/src/line/line_scene.dart';
import 'package:kubai_icons/src/packed.dart';
import 'package:kubai_icons/src/svg.dart';

const Color _dark = Color(0xFF223344), _light = Color(0xFF99AABB);

const double _cell = 16;

/// Draws every one of [icons], [box] units of its grid across, and fails for any that shows nothing.
Future<void> _allShow(Map<String, void Function(Canvas)> icons, double box) async {
  const across = 100;
  final recorder = PictureRecorder(), canvas = Canvas(recorder);
  for (final (i, draw) in icons.values.indexed) {
    canvas
      ..save()
      ..translate(i % across * _cell, i ~/ across * _cell)
      ..clipRect(const Rect.fromLTWH(0, 0, _cell, _cell))
      ..scale(_cell / box);
    draw(canvas);
    canvas.restore();
  }
  final picture = recorder.endRecording(), rows = (icons.length / across).ceil();
  final image = await picture.toImage(across * _cell.toInt(), rows * _cell.toInt());
  final pixels = (await image.toByteData())!;
  bool shows(int i) {
    final left = i % across * _cell.toInt(), top = i ~/ across * _cell.toInt();
    for (var y = 0; y < _cell; y++) {
      for (var x = 0; x < _cell; x++) {
        if (pixels.getUint8(((top + y) * image.width + left + x) * 4 + 3) > 24) return true;
      }
    }
    return false;
  }

  expect([
    for (final (i, name) in icons.keys.indexed)
      if (!shows(i)) name,
  ], isEmpty);
  picture.dispose();
  image.dispose();
}

void main() {
  test('inflates what zlib deflates', () {
    final texts = ['', 'a', 'icon ' * 5000, List.generate(70000, (i) => '${i * 7919 % 1009}').join()];
    for (final level in [0, 1, 9]) {
      final codec = ZLibCodec(level: level, raw: true);
      for (final text in texts) {
        expect(utf8.decode(inflate(Uint8List.fromList(codec.encode(utf8.encode(text))))), text);
      }
    }
  });

  test('every layered icon draws, at rest and in motion', () async {
    final colors = LayeredColors(_dark), soft = LayeredColors(_dark, soft: true, badge: _light);
    await _allShow({
      for (final KubaiCatalogEntry(:name, icon: data) in KubaiCatalog.layered)
        if (layeredIcon(data) case final icon)
          for (final active in [false, if (icon.tap) true]) ...{
            '$name $active at rest': (c) => paintLayered(c, icon.pose(0, active: active), colors, scale: _cell / 31),
            '$name $active part-way back': (c) => paintLayered(c, icon.pose(0.6, active: active, back: true), soft, scale: _cell / 31),
            '$name $active in': (c) => paintLayered(c, icon.pose(1, active: active), colors, scale: _cell / 31),
          },
    }, 31);
  });

  test('every two-tone icon draws, at rest and in motion', () async {
    await _allShow({
      for (final KubaiCatalogEntry(:name, icon: data) in KubaiCatalog.duotone)
        for (final progress in [0.0, 0.4, 1.0])
          '$name $progress': (c) =>
              paintDuotone(c, duoIcon(data), DuoMotion.still(duoIcon(data), progress), (dark: _dark, light: _light, badge: _dark)),
    }, 16);
  });

  test('every line icon draws, in every variant', () async {
    for (final variant in KubaiLineVariant.values) {
      await _allShow({
        for (final KubaiCatalogEntry(:name, icon: data) in KubaiCatalog.line)
          for (final stroke in [1.0, 2.0])
            if (LineScene.of(lineIcon(data), stroke, variant) case final scene)
              if (LineMotion(lineIcon(data), scene) case final motion)
                for (final t in [null, motion.length * 0.7])
                  '$name ${variant.name} $stroke $t': (c) =>
                      paintLine(c, scene, motion.poses(t), (dark: _dark, light: _light, area: _light, badge: null)),
      }, 24);
    }
  });

  test('path data gives the outline and the box round it', () {
    void bounds(String d, Rect box) {
      final got = pathBounds(d);
      for (final (a, b) in [(got.left, box.left), (got.top, box.top), (got.right, box.right), (got.bottom, box.bottom)]) {
        expect(a, closeTo(b, 1e-6), reason: d);
      }
    }

    bounds('M0 0h10v5H0z', const Rect.fromLTRB(0, 0, 10, 5));
    bounds('M0 0Q5 10 10 0', const Rect.fromLTRB(0, 0, 10, 5));
    bounds('M0 0C0 4 10 4 10 0', const Rect.fromLTRB(0, 0, 10, 3));
    bounds('M4 12.5A11.5 11.5 0 1 0 27 12.5A11.5 11.5 0 1 0 4 12.5Z', const Rect.fromLTRB(4, 1, 27, 24));
    bounds('M10 0a10 5 0 0 1 10 5', const Rect.fromLTRB(10, 0, 20, 5));
    // Numbers run together, flags included.
    bounds('M1-1.5.5.5a1 1 0 012 0', const Rect.fromLTRB(0.5, -1.5, 2.5, 0.5));
    expect(pathLength(parsePath(r'M0 0H$0V$1', const [3, 4])), closeTo(7, 1e-3));
  });

  test('the catalogue holds every icon once, in a category that exists', () {
    final categories = {for (final c in KubaiCatalog.categories) c.id};
    for (final list in [KubaiCatalog.layered, KubaiCatalog.duotone, KubaiCatalog.line]) {
      expect({for (final e in list) e.name}, hasLength(list.length));
      expect(list.where((e) => !categories.contains(e.category)), isEmpty);
    }
    final names = {for (final e in KubaiCatalog.layered) e.name}, badged = KubaiCatalog.layered.where((e) => e.base != null);
    expect(badged, isNotEmpty);
    expect(badged.where((e) => !names.contains(e.base)), isEmpty);
    expect(KubaiCatalog.line.where((e) => e.matches('Alarm clock')).map((e) => e.name), contains('alarm-clock'));
  });
}
