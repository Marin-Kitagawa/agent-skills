import 'dart:math' as math;
import 'dart:ui';

import 'layered_colors.dart';
import 'layered_data.dart';
import 'layered_renderer.dart';

/// Draws a layered icon, and keeps an image of it for as long as it stays the same.
///
/// The shadow and light take the GPU many passes, which it would otherwise go through again for
/// every frame of a list that scrolls.
class RestImage {
  Image? _image;
  Rect _rect = Rect.zero;
  (LayeredPose, LayeredColors)? _shown;
  double _scale = 0;

  /// Larger icons are few, and an image of them is big.
  static const double _largest = 400;

  /// Draws [pose] in [colors] on a screen with [pixelRatio] pixels to a point. A pose that is
  /// [still] is worth an image.
  void paint(Canvas canvas, LayeredPose pose, LayeredColors colors, double pixelRatio, {required bool still}) {
    final m = canvas.getTransform(), x = m[0] * pixelRatio, upright = m[1] == 0 && m[4] == 0 && x > 0 && (m[0] - m[5]).abs() < 1e-6;
    final scale = upright ? x : math.sqrt((m[0] * m[5] - m[1] * m[4]).abs()) * pixelRatio;
    final now = (pose, colors), size = layeredBox.size * scale;
    if (!still || !upright || size.longestSide > _largest) {
      dispose();
    } else if (_image == null || _shown != now || _scale != scale) {
      // While something round the icon grows or shrinks it, no image would serve for long.
      final resizing = _shown == now && _scale != scale;
      dispose();
      _shown = now;
      _scale = scale;
      if (!resizing) _keep(pose, colors, Offset(m[12], m[13]) * pixelRatio);
    }
    if (_image case final image?) {
      final whole = Offset.zero & Size(image.width.toDouble(), image.height.toDouble());
      canvas.drawImageRect(image, whole, _rect, Paint()..filterQuality = FilterQuality.low);
    } else {
      paintLayered(canvas, pose, colors, scale: scale);
    }
  }

  /// Makes the image, whose pixels fall on the screen's when the canvas starts at [origin] on it.
  void _keep(LayeredPose pose, LayeredColors colors, Offset origin) {
    final left = (origin.dx + layeredBox.left * _scale).floorToDouble(), top = (origin.dy + layeredBox.top * _scale).floorToDouble();
    final width = (layeredBox.width * _scale).ceil() + 1, height = (layeredBox.height * _scale).ceil() + 1;
    final recorder = PictureRecorder(), canvas = Canvas(recorder);
    canvas.translate(origin.dx - left, origin.dy - top);
    canvas.scale(_scale);
    paintLayered(canvas, pose, colors, scale: _scale);
    final picture = recorder.endRecording();
    _image = picture.toImageSync(width, height);
    picture.dispose();
    _rect = Rect.fromLTWH((left - origin.dx) / _scale, (top - origin.dy) / _scale, width / _scale, height / _scale);
  }

  /// Lets go of the image.
  void dispose() {
    _image?.dispose();
    _image = null;
    _shown = null;
  }
}
