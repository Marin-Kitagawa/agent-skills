import 'dart:math' as math;
import 'dart:typed_data';

import 'package:flutter/gestures.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:kubai_icons/kubai_icons.dart';

final _boundary = GlobalKey();

Future<void> _show(WidgetTester tester, Widget child, {bool still = false}) => tester.pumpWidget(
  Directionality(
    textDirection: TextDirection.ltr,
    child: MediaQuery(
      data: MediaQueryData(disableAnimations: still),
      child: Center(
        child: RepaintBoundary(
          key: _boundary,
          child: Padding(padding: const EdgeInsets.all(20), child: child),
        ),
      ),
    ),
  ),
);

/// What is on screen, as pixels.
Future<Uint8List> _pixels(WidgetTester tester) async {
  final boundary = _boundary.currentContext!.findRenderObject()! as RenderRepaintBoundary;
  return (await tester.runAsync(() async {
    final image = await boundary.toImage();
    final data = await image.toByteData();
    image.dispose();
    return data!.buffer.asUint8List();
  }))!;
}

Future<TestGesture> _mouse(WidgetTester tester) async {
  final mouse = await tester.createGesture(kind: PointerDeviceKind.mouse);
  await mouse.addPointer(location: Offset.zero);
  addTearDown(mouse.removePointer);
  return mouse;
}

void main() {
  final styles = <String, Widget Function({bool? active, Object? trigger, double? progress, bool interactive})>{
    'layered': ({active, trigger, progress, interactive = true}) =>
        KubaiIcon(KubaiIcons.folder, active: active, trigger: trigger, progress: progress, interactive: interactive),
    'two-tone': ({active, trigger, progress, interactive = true}) =>
        KubaiDuotoneIcon(KubaiDuotoneIcons.bell, active: active, trigger: trigger, progress: progress, interactive: interactive),
    'line': ({active, trigger, progress, interactive = true}) =>
        KubaiLineIcon(KubaiLineIcons.bell, active: active, trigger: trigger, progress: progress, interactive: interactive),
  };

  for (final MapEntry(key: style, value: icon) in styles.entries) {
    group(style, () {
      testWidgets('is still until the pointer is over it, and comes back to rest', (tester) async {
        await _show(tester, icon());
        expect(tester.hasRunningAnimations, isFalse);
        final rest = await _pixels(tester), mouse = await _mouse(tester);
        await mouse.moveTo(tester.getCenter(find.byType(CustomPaint).last));
        await tester.pump();
        await tester.pump(const Duration(milliseconds: 150));
        expect(await _pixels(tester), isNot(rest));
        await tester.pumpAndSettle();
        await mouse.moveTo(Offset.zero);
        await tester.pumpAndSettle();
        expect(await _pixels(tester), rest);
      });

      testWidgets('plays once for a tap', (tester) async {
        await _show(tester, icon());
        final rest = await _pixels(tester);
        await tester.tap(find.byType(CustomPaint).last);
        await tester.pump();
        await tester.pump(const Duration(milliseconds: 150));
        expect(await _pixels(tester), isNot(rest));
        await tester.pumpAndSettle();
        expect(await _pixels(tester), rest);
      });

      testWidgets('does not play for a scroll', (tester) async {
        await _show(tester, icon());
        await tester.drag(find.byType(CustomPaint).last, const Offset(0, 60));
        await tester.pump();
        expect(tester.hasRunningAnimations, isFalse);
      });

      testWidgets('follows active, and nothing else then', (tester) async {
        await _show(tester, icon(active: false));
        final rest = await _pixels(tester);
        await tester.tap(find.byType(CustomPaint).last);
        await tester.pump();
        expect(tester.hasRunningAnimations, isFalse);
        await _show(tester, icon(active: true));
        await tester.pump();
        await tester.pump(const Duration(milliseconds: 150));
        expect(await _pixels(tester), isNot(rest));
        await _show(tester, icon(active: false));
        await tester.pumpAndSettle();
        expect(await _pixels(tester), rest);
      });

      testWidgets('plays once when trigger changes', (tester) async {
        await _show(tester, icon(trigger: 1));
        final rest = await _pixels(tester);
        expect(tester.hasRunningAnimations, isFalse);
        await _show(tester, icon(trigger: 2));
        await tester.pump();
        await tester.pump(const Duration(milliseconds: 150));
        expect(await _pixels(tester), isNot(rest));
        await tester.pumpAndSettle();
        expect(await _pixels(tester), rest);
      });

      testWidgets('holds still at progress', (tester) async {
        await _show(tester, icon(progress: 0));
        final rest = await _pixels(tester);
        await _show(tester, icon(progress: 0.3));
        expect(tester.hasRunningAnimations, isFalse);
        expect(await _pixels(tester), isNot(rest));
      });

      testWidgets('leaves taps to the button round it, whose area plays it', (tester) async {
        var pressed = 0;
        await _show(
          tester,
          KubaiMotionArea(
            child: GestureDetector(
              onTap: () => pressed++,
              child: Row(mainAxisSize: MainAxisSize.min, children: [icon(), const Text('Save')]),
            ),
          ),
        );
        await tester.tap(find.text('Save'));
        await tester.pump();
        expect(pressed, 1);
        await tester.pump(const Duration(milliseconds: 100));
        expect(tester.hasRunningAnimations, isTrue);
        await tester.pumpAndSettle();
        await tester.tap(find.byType(CustomPaint).last);
        expect(pressed, 2);
        await tester.pumpAndSettle();
      });

      testWidgets('is still with interactive off', (tester) async {
        await _show(tester, icon(interactive: false));
        await tester.tap(find.byType(CustomPaint).last, warnIfMissed: false);
        await tester.pump();
        expect(tester.hasRunningAnimations, isFalse);
      });
    });
  }

  testWidgets('a disabled area plays nothing', (tester) async {
    await _show(tester, const KubaiMotionArea(enabled: false, child: KubaiIcon(KubaiIcons.folder)));
    await tester.tap(find.byType(KubaiIcon));
    await tester.pump();
    expect(tester.hasRunningAnimations, isFalse);
  });

  testWidgets('with less motion asked for, poses change at once and lines stay still', (tester) async {
    await _show(tester, const KubaiIcon(KubaiIcons.folder, active: false), still: true);
    final rest = await _pixels(tester);
    await _show(tester, const KubaiIcon(KubaiIcons.folder, active: true), still: true);
    expect(tester.hasRunningAnimations, isFalse);
    final open = await _pixels(tester);
    expect(open, isNot(rest));
    await _show(tester, const KubaiIcon(KubaiIcons.folder, progress: 1), still: true);
    expect(await _pixels(tester), open);

    await _show(tester, const KubaiLineIcon(KubaiLineIcons.bell, active: false), still: true);
    await _show(tester, const KubaiLineIcon(KubaiLineIcons.bell, active: true), still: true);
    expect(tester.hasRunningAnimations, isFalse);
  });

  testWidgets('a looping line icon runs while it is active, and stops at the end of its cycle', (tester) async {
    await _show(tester, const KubaiLineIcon(KubaiLineIcons.wifi, active: true));
    await tester.pump(const Duration(seconds: 9));
    expect(tester.hasRunningAnimations, isTrue);
    await _show(tester, const KubaiLineIcon(KubaiLineIcons.wifi, active: false));
    await tester.pumpAndSettle();
    expect(tester.hasRunningAnimations, isFalse);
  });

  testWidgets('a tap toggles a bookmark, unless it is told what to be', (tester) async {
    final changes = <bool>[];
    await _show(tester, KubaiIcon(KubaiIcons.bookmark, onSelectedChanged: changes.add));
    final off = await _pixels(tester);
    await tester.tap(find.byType(KubaiIcon));
    await tester.pumpAndSettle();
    final on = await _pixels(tester);
    expect(on, isNot(off));
    await tester.tap(find.byType(KubaiIcon));
    await tester.pumpAndSettle();
    expect(await _pixels(tester), off);
    expect(changes, [true, false]);

    await _show(tester, KubaiIcon(KubaiIcons.bookmark, selected: false, onSelectedChanged: changes.add));
    await tester.tap(find.byType(KubaiIcon));
    await tester.pumpAndSettle();
    expect(await _pixels(tester), off);
    expect(changes.last, isTrue);
    await _show(tester, KubaiIcon(KubaiIcons.bookmark, selected: true, onSelectedChanged: changes.add));
    await tester.pumpAndSettle();
    expect(await _pixels(tester), on);
  });

  testWidgets('takes size, colour and opacity from the IconTheme', (tester) async {
    Widget themed(IconThemeData data, Widget child) => IconTheme(data: data, child: child);
    await _show(
      tester,
      themed(const IconThemeData(size: 40, color: Color(0xFFCC2200), opacity: 0.5), const KubaiLineIcon(KubaiLineIcons.star)),
    );
    expect(tester.getSize(find.byType(KubaiLineIcon)), const Size(40, 40));
    final byTheme = await _pixels(tester);
    await _show(tester, const KubaiLineIcon(KubaiLineIcons.star, size: 40, color: Color(0x80CC2200)));
    final byHand = await _pixels(tester);
    expect(byTheme.length, byHand.length);
    var off = 0;
    for (var i = 0; i < byTheme.length; i++) {
      if ((byTheme[i] - byHand[i]).abs() > off) off = (byTheme[i] - byHand[i]).abs();
    }
    expect(off, lessThanOrEqualTo(2));
    await _show(tester, const KubaiIcon(KubaiIcons.folder));
    expect(tester.getSize(find.byType(KubaiIcon)), const Size(24, 24));
  });

  testWidgets('a see-through colour fades the icon as one', (tester) async {
    await _show(tester, const KubaiLineIcon(KubaiLineIcons.plus, size: 48, color: Color(0x80000000)));
    final data = await _pixels(tester);
    var most = 0;
    for (var i = 3; i < data.length; i += 4) {
      if (data[i] > most) most = data[i];
    }
    expect(most, closeTo(0x80, 2));
  });

  testWidgets('another icon takes its place at rest', (tester) async {
    await _show(tester, const KubaiIcon(KubaiIcons.bell));
    final bell = await _pixels(tester);
    await _show(tester, const KubaiIcon(KubaiIcons.folder));
    expect(await _pixels(tester), isNot(bell));
    await _show(tester, const KubaiIcon(KubaiIcons.bell));
    expect(await _pixels(tester), bell);
    expect(tester.hasRunningAnimations, isFalse);
  });

  testWidgets('semanticBadge and badgeColor recolour the badge alone', (tester) async {
    Future<Uint8List> shot(Widget icon) async {
      await _show(tester, icon);
      return _pixels(tester);
    }

    final plain = await shot(const KubaiIcon(KubaiIcons.folderPlus));
    final semantic = await shot(const KubaiIcon(KubaiIcons.folderPlus, semanticBadge: true));
    final green = await shot(const KubaiIcon(KubaiIcons.folderPlus, badgeColor: Color(0xFF16A34A)));
    expect(semantic, isNot(plain));
    expect(semantic, green);
  });

  testWidgets('says its label, and is passed over without one', (tester) async {
    final handle = tester.ensureSemantics();
    await _show(tester, const KubaiIcon(KubaiIcons.folder, semanticLabel: 'Files'));
    expect(find.bySemanticsLabel('Files'), findsOneWidget);
    expect(tester.getSemantics(find.bySemanticsLabel('Files')), matchesSemantics(label: 'Files', isImage: true));
    await _show(tester, const KubaiIcon(KubaiIcons.folder));
    expect(find.bySemanticsLabel('Files'), findsNothing);
    handle.dispose();
  });

  testWidgets('an icon at rest looks as it does part-way, whatever is round it', (tester) async {
    // At rest a layered icon shows an image of itself, and a hair into its motion it is drawn afresh.
    Future<int> off(Widget Function(Widget) round) async {
      await _show(tester, round(const KubaiIcon(KubaiIcons.star, size: 48, color: kubaiBlue, progress: 0)));
      final image = await _pixels(tester);
      await _show(tester, round(const KubaiIcon(KubaiIcons.star, size: 48, color: kubaiBlue, progress: 1e-9)));
      final drawn = await _pixels(tester);
      var most = 0;
      for (var i = 0; i < drawn.length; i++) {
        most = math.max(most, (drawn[i] - image[i]).abs());
      }
      return most;
    }

    expect(await off((icon) => icon), lessThanOrEqualTo(2));
    expect(await off((icon) => Transform.scale(scale: 0.5, child: icon)), lessThanOrEqualTo(2));
    expect(await off((icon) => Transform.rotate(angle: 0.3, child: icon)), lessThanOrEqualTo(2));
    expect(await off((icon) => Opacity(opacity: 0.5, child: icon)), lessThanOrEqualTo(2));
  });

  testWidgets('keyboard focus in an area plays it', (tester) async {
    FocusManager.instance.highlightStrategy = FocusHighlightStrategy.alwaysTraditional;
    addTearDown(() => FocusManager.instance.highlightStrategy = FocusHighlightStrategy.automatic);
    final node = FocusNode();
    addTearDown(node.dispose);
    await _show(
      tester,
      KubaiMotionArea(
        child: Focus(focusNode: node, child: const KubaiIcon(KubaiIcons.folder)),
      ),
    );
    final rest = await _pixels(tester);
    node.requestFocus();
    await tester.pumpAndSettle();
    expect(await _pixels(tester), isNot(rest));
  });
}
