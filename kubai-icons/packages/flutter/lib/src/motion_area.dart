import 'package:flutter/gestures.dart';
import 'package:flutter/widgets.dart';

/// What a [KubaiMotionArea], or an icon by itself, plays its motion for.
abstract interface class MotionListener {
  /// The pointer or the keyboard focus came or went.
  void onHover(bool hovering);

  /// The area was tapped. [touch] is false for a mouse, which already plays by hovering.
  void onTap({required bool touch});
}

/// Plays the motion of the icons inside it when any part of it is hovered, tapped or focused with
/// the keyboard, such as a button with an icon and a label.
///
/// ```dart
/// KubaiMotionArea(
///   child: FilledButton.icon(
///     onPressed: save,
///     icon: const KubaiLineIcon(KubaiLineIcons.download),
///     label: const Text('Save'),
///   ),
/// )
/// ```
///
/// It only watches: taps and hovering reach the widgets inside as usual. Icons with their own
/// `active`, `trigger` or `progress`, or `interactive: false`, are left alone.
class KubaiMotionArea extends StatefulWidget {
  /// An area round [child].
  const KubaiMotionArea({required this.child, this.enabled = true, super.key});

  /// The widgets with the icons.
  final Widget child;

  /// Whether the icons play. Turn it off with a disabled button.
  final bool enabled;

  @override
  State<KubaiMotionArea> createState() => MotionAreaState();
}

/// The state of a [KubaiMotionArea], which the icons inside it register with.
class MotionAreaState extends State<KubaiMotionArea> {
  final Set<MotionListener> _icons = {};
  bool _pointer = false, _focus = false, _told = false;

  /// The area round [context], if there is one.
  static MotionAreaState? maybeOf(BuildContext context) => context.dependOnInheritedWidgetOfExactType<_AreaScope>()?.state;

  /// Plays [icon] with the area from now on.
  void add(MotionListener icon) {
    _icons.add(icon);
    if (_told) icon.onHover(true);
  }

  /// Leaves [icon] alone again.
  void remove(MotionListener icon) => _icons.remove(icon);

  void _update() {
    final on = widget.enabled && (_pointer || _focus);
    if (on == _told) return;
    _told = on;
    for (final icon in _icons.toList()) {
      icon.onHover(on);
    }
  }

  void _tap(bool touch) {
    if (!widget.enabled) return;
    for (final icon in _icons.toList()) {
      icon.onTap(touch: touch);
    }
  }

  @override
  void didUpdateWidget(KubaiMotionArea oldWidget) {
    super.didUpdateWidget(oldWidget);
    _update();
  }

  @override
  Widget build(BuildContext context) => _AreaScope(
    state: this,
    child: Focus(
      canRequestFocus: false,
      skipTraversal: true,
      includeSemantics: false,
      // Focus that a tap or a click leaves behind plays nothing.
      onFocusChange: (on) {
        _focus = on && FocusManager.instance.highlightMode == FocusHighlightMode.traditional;
        _update();
      },
      child: PointerWatcher(
        onHover: (on) {
          _pointer = on;
          _update();
        },
        onTap: _tap,
        child: widget.child,
      ),
    ),
  );
}

class _AreaScope extends InheritedWidget {
  const _AreaScope({required this.state, required super.child});

  final MotionAreaState state;

  @override
  bool updateShouldNotify(_AreaScope old) => old.state != state;
}

/// Reports hovering and taps without taking part in the gestures of the widgets around it.
class PointerWatcher extends StatefulWidget {
  /// Watches [child].
  const PointerWatcher({required this.onHover, required this.onTap, required this.child, super.key});

  /// The mouse came or went.
  final ValueChanged<bool> onHover;

  /// A tap ended, by touch or pen when the value is true.
  final ValueChanged<bool> onTap;

  /// What is watched.
  final Widget child;

  @override
  State<PointerWatcher> createState() => _PointerWatcherState();
}

class _PointerWatcherState extends State<PointerWatcher> {
  PointerDownEvent? _down;

  @override
  Widget build(BuildContext context) => MouseRegion(
    opaque: false,
    onEnter: (_) => widget.onHover(true),
    onExit: (_) => widget.onHover(false),
    child: Listener(
      onPointerDown: (e) => _down = _down == null && (e.kind != PointerDeviceKind.mouse || e.buttons == kPrimaryButton) ? e : null,
      onPointerMove: (e) {
        // A scroll or a drag is not a tap.
        if (e.pointer == _down?.pointer && (e.position - _down!.position).distance > computeHitSlop(e.kind, null)) _down = null;
      },
      onPointerUp: (e) {
        final tapped = e.pointer == _down?.pointer;
        _down = null;
        if (tapped) widget.onTap(e.kind != PointerDeviceKind.mouse && e.kind != PointerDeviceKind.trackpad);
      },
      onPointerCancel: (_) => _down = null,
      child: widget.child,
    ),
  );
}
