//! Where the layers of an icon are at one moment.

use std::collections::HashMap;

pub(crate) type Layers = HashMap<String, Pose>;

/// Where one layer is, turned and scaled about its origin.
#[derive(Debug, Clone, Copy, PartialEq)]
pub(crate) struct Pose {
    pub(crate) x: f64,
    pub(crate) y: f64,
    pub(crate) rotate: f64,
    pub(crate) scale: f64,
    pub(crate) scale_x: f64,
    pub(crate) scale_y: f64,
    /// Scales the path coordinates instead of the group, so the stroke keeps
    /// its width while the shape turns.
    pub(crate) bend_x: f64,
    pub(crate) bend_y: f64,
    pub(crate) alpha: Option<f64>,
    /// How much of the stroke is drawn, from 0 to 1.
    pub(crate) drawn: Option<f64>,
    pub(crate) clip_x: Option<f64>,
    pub(crate) clip_y: Option<f64>,
    pub(crate) origin: [f64; 2],
}

const CENTRE: [f64; 2] = [12.0, 12.0];

impl Default for Pose {
    fn default() -> Pose {
        Pose {
            x: 0.0,
            y: 0.0,
            rotate: 0.0,
            scale: 1.0,
            scale_x: 1.0,
            scale_y: 1.0,
            bend_x: 1.0,
            bend_y: 1.0,
            alpha: None,
            drawn: None,
            clip_x: None,
            clip_y: None,
            origin: CENTRE,
        }
    }
}

fn least(a: Option<f64>, b: Option<f64>) -> Option<f64> {
    match (a, b) {
        (Some(a), Some(b)) => Some(a.min(b)),
        (a, b) => a.or(b),
    }
}

impl Pose {
    pub(crate) fn compose(&mut self, other: &Pose, origin: Option<[f64; 2]>) {
        self.x += other.x;
        self.y += other.y;
        self.rotate += other.rotate;
        self.scale *= other.scale;
        self.scale_x *= other.scale_x;
        self.scale_y *= other.scale_y;
        self.bend_x *= other.bend_x;
        self.bend_y *= other.bend_y;
        self.alpha = match (self.alpha, other.alpha) {
            (Some(a), Some(b)) => Some(a * b),
            (a, b) => a.or(b),
        };
        self.drawn = least(self.drawn, other.drawn);
        self.clip_x = least(self.clip_x, other.clip_x);
        self.clip_y = least(self.clip_y, other.clip_y);
        if let Some(origin) = origin {
            self.origin = origin;
        }
    }

    /// A filled shape has no stroke to draw on: it fades and grows in.
    pub(crate) fn grow_instead_of_drawing(&mut self) {
        if let Some(drawn) = self.drawn {
            *self = Pose {
                alpha: Some(drawn),
                scale: 0.7 + 0.3 * drawn,
                ..Pose::default()
            };
        }
    }

    pub(crate) fn moves(&self) -> bool {
        self.x != 0.0
            || self.y != 0.0
            || self.rotate != 0.0
            || self.scale * self.scale_x != 1.0
            || self.scale * self.scale_y != 1.0
    }
}
