//! Easing curves.

/// CSS `cubic-bezier()` at `x`.
pub(crate) fn bezier(x: f64, [x1, y1, x2, y2]: [f64; 4]) -> f64 {
    if x <= 0.0 || x >= 1.0 {
        return x.clamp(0.0, 1.0);
    }
    let (cx, cy) = (3.0 * x1, 3.0 * y1);
    let (bx, by) = (3.0 * (x2 - x1) - cx, 3.0 * (y2 - y1) - cy);
    let (ax, ay) = (1.0 - cx - bx, 1.0 - cy - by);
    let mut t = x;
    for _ in 0..8 {
        let error = ((ax * t + bx) * t + cx) * t - x;
        let slope = (3.0 * ax * t + 2.0 * bx) * t + cx;
        if error.abs() < 1e-5 || slope.abs() < 1e-6 {
            break;
        }
        t -= error / slope;
    }
    ((ay * t + by) * t + cy) * t
}
