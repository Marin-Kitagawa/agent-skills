//! The drawings of a layered icon and the values of the numbers that move.

use serde::Deserialize;
use serde_json::Value;

use super::markup::Markup;

/// A drawing. An icon has several when it changes in more than numbers.
#[derive(Debug, Clone)]
pub(super) struct Drawing {
    pub(super) markup: Markup,
    /// The place of each of its numbers that move, in an icon with several
    /// drawings. A number it no longer uses has none.
    places: Vec<Option<usize>>,
    /// What each drawing has at each place.
    at: Vec<Option<Place>>,
}

/// Read by way of a [`Value`], for the reason `Track` is.
#[derive(Debug, Clone, Copy, Deserialize)]
#[serde(try_from = "Value")]
pub(super) enum Place {
    Still(f64),
    Moving([usize; 1]),
}

impl TryFrom<Value> for Place {
    type Error = serde_json::Error;

    fn try_from(value: Value) -> Result<Place, Self::Error> {
        match value {
            Value::Array(_) => serde_json::from_value(value).map(Place::Moving),
            _ => serde_json::from_value(value).map(Place::Still),
        }
    }
}

impl Drawing {
    /// A drawing with `count` numbers that move.
    pub(super) fn new(
        svg: &str,
        places: Vec<Option<usize>>,
        at: Vec<Option<Place>>,
        count: usize,
    ) -> Result<Drawing, String> {
        let known = |place: &Place| !matches!(place, Place::Moving([slot]) if *slot >= count);
        if !(places.is_empty() || places.len() == count)
            || places.iter().flatten().any(|place| *place >= at.len())
            || !at.iter().flatten().all(known)
        {
            return Err("a number has no place".into());
        }
        Ok(Drawing {
            markup: Markup::parse(svg, count)?,
            places,
            at,
        })
    }
}

/// A drawing, by its index, and the values of its numbers.
#[derive(Debug, Clone, PartialEq)]
pub(super) struct Pose {
    pub(super) drawing: usize,
    pub(super) values: Vec<f64>,
}

impl Pose {
    /// Straight between this pose and `other`, or the nearer one when they
    /// differ in more than numbers.
    pub(super) fn towards(&self, other: &Pose, share: f64) -> Pose {
        if self.drawing != other.drawing {
            return if share < 0.5 { self } else { other }.clone();
        }
        let values = self.values.iter().zip(&other.values);
        Pose {
            drawing: self.drawing,
            values: values.map(|(a, b)| a + (b - a) * share).collect(),
        }
    }

    /// This pose moved by `share` of the way between two others. Between
    /// different drawings each number goes by its place, where all have it.
    pub(super) fn shifted(&self, from: &Pose, to: &Pose, share: f64, icon: &[Drawing]) -> Pose {
        if share == 0.0 {
            return self.clone();
        }
        let same = from.drawing == self.drawing && to.drawing == self.drawing;
        let value = |(slot, value): (usize, &f64)| {
            let ends = if same {
                Some((from.values[slot], to.values[slot]))
            } else {
                icon[self.drawing]
                    .places
                    .get(slot)
                    .and_then(|place| *place)
                    .and_then(|place| from.at(place, icon).zip(to.at(place, icon)))
            };
            ends.map_or(*value, |(a, b)| value + (b - a) * share)
        };
        Pose {
            drawing: self.drawing,
            values: self.values.iter().enumerate().map(value).collect(),
        }
    }

    fn at(&self, place: usize, icon: &[Drawing]) -> Option<f64> {
        match icon[self.drawing].at.get(place)?.as_ref()? {
            Place::Still(value) => Some(*value),
            Place::Moving([slot]) => Some(self.values[*slot]),
        }
    }
}

/// Poses along the way from rest, by how far along they are.
#[derive(Debug, Clone)]
pub(super) struct Track(Vec<(f64, Pose)>);

impl Track {
    /// A track needs a pose at each end.
    pub(super) fn new(keys: Vec<(f64, Pose)>) -> Result<Track, String> {
        if keys.len() < 2 || !keys.windows(2).all(|pair| pair[0].0 < pair[1].0) {
            return Err("a track is out of order".into());
        }
        Ok(Track(keys))
    }

    pub(super) fn pose(&self, progress: f64) -> Pose {
        let inner = &self.0[1..self.0.len() - 1];
        let next = 1 + inner.partition_point(|(at, _)| *at < progress);
        let ((from, a), (to, b)) = (&self.0[next - 1], &self.0[next]);
        a.towards(b, ((progress - from) / (to - from)).clamp(0.0, 1.0))
    }
}
