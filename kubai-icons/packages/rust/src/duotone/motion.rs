//! How a layer of a two-tone icon moves: a port of `duotone.js`, the web
//! runtime. Distances are icon units.

use serde::Deserialize;

use crate::data::Track;
use crate::ease::bezier;
use crate::pose::Pose;

/// What a layer's pose is made of, in the order of [`REST`].
const X: usize = 0;
const Y: usize = 1;
const ROTATE: usize = 2;
const SCALE: usize = 3;
const SCALE_X: usize = 4;
const SCALE_Y: usize = 5;
const ALPHA: usize = 6;
const DRAWN: usize = 7;

pub(super) type Values = [f64; 8];
/// The values of each layer that moves.
pub(super) type Held = Vec<Values>;

const REST: Values = [0.0, 0.0, 0.0, 1.0, 1.0, 1.0, 1.0, 1.0];
const CENTRE: [f64; 2] = [8.0, 8.0];

#[derive(Debug, Clone, Default, Deserialize)]
struct Tracks {
    x: Option<Track>,
    y: Option<Track>,
    r: Option<Track>,
    s: Option<Track>,
    sx: Option<Track>,
    sy: Option<Track>,
    a: Option<Track>,
    w: Option<Track>,
}

impl Tracks {
    fn get(&self) -> [Option<&[f64]>; 8] {
        [
            &self.x, &self.y, &self.r, &self.s, &self.sx, &self.sy, &self.a, &self.w,
        ]
        .map(|track| track.as_ref().map(Track::values).filter(|v| !v.is_empty()))
    }
}

/// The pose one layer goes to when the icon is hovered, and the one it has at
/// rest where that is not simply its place in the drawing.
#[derive(Debug, Clone, Deserialize)]
pub(super) struct Move {
    #[serde(flatten)]
    to: Tracks,
    #[serde(default)]
    rest: Tracks,
    o: Option<[f64; 2]>,
}

impl Move {
    /// The most poses any of its tracks passes, the last included.
    pub(super) fn poses(&self) -> usize {
        self.to
            .get()
            .iter()
            .flatten()
            .map(|t| t.len())
            .max()
            .unwrap_or(1)
    }

    pub(super) fn rest(&self) -> Values {
        let own = self.rest.get();
        std::array::from_fn(|key| own[key].map_or(REST[key], |track| track[0]))
    }

    /// The values `progress` of the way, from 0 to 1, from `from` to the
    /// hovered pose or to rest.
    pub(super) fn toward(&self, hovered: bool, progress: f64, from: &Values) -> Values {
        let (rest, to) = (self.rest(), self.to.get());
        std::array::from_fn(|key| match to[key] {
            Some(track) if hovered => along(from[key], track, progress, overshoot),
            _ => along(from[key], &[rest[key]], progress, settle),
        })
    }

    pub(super) fn pose(&self, values: &Values) -> Pose {
        let (to, rest) = (self.to.get(), self.rest.get());
        let named = |key: usize| (to[key].or(rest[key]).is_some()).then_some(values[key]);
        Pose {
            x: values[X],
            y: values[Y],
            rotate: values[ROTATE],
            scale: values[SCALE],
            scale_x: values[SCALE_X],
            scale_y: values[SCALE_Y],
            alpha: named(ALPHA),
            drawn: named(DRAWN),
            origin: self.o.unwrap_or(CENTRE),
            ..Pose::default()
        }
    }
}

/// The value `progress` of the way from `from` through `track`. Values that
/// keep going the same way are one stretch, which the motion runs through
/// without slowing down. The last stretch ends with `ease`.
fn along(from: f64, track: &[f64], progress: f64, ease: fn(f64) -> f64) -> f64 {
    let count = track.len();
    let at = |index: usize| if index == 0 { from } else { track[index - 1] };
    let way = |index: usize| at(index + 1) - at(index);
    let position = (progress * count as f64).clamp(0.0, count as f64 - 1e-9);
    let mut start = position as usize;
    let mut end = start + 1;
    let direction = way(start);
    while start > 0 && way(start - 1) * direction > 0.0 {
        start -= 1;
    }
    while end < count && way(end) * direction > 0.0 {
        end += 1;
    }
    let part = if count == 1 {
        progress
    } else {
        (position - start as f64) / (end - start) as f64
    };
    let eased = if end == count {
        ease(part)
    } else {
        in_out(part)
    };
    at(start) + (at(end) - at(start)) * eased
}

fn in_out(t: f64) -> f64 {
    if t < 0.5 {
        4.0 * t * t * t
    } else {
        1.0 - (2.0 - 2.0 * t).powi(3) / 2.0
    }
}

fn overshoot(t: f64) -> f64 {
    bezier(t, [0.34, 1.56, 0.64, 1.0])
}

fn settle(t: f64) -> f64 {
    bezier(t, [0.33, 1.0, 0.68, 1.0])
}
