//! The layered icons, a function each.

mod markup;
mod paint;
mod player;
mod pose;

use std::sync::LazyLock;

use serde::Deserialize;

use crate::data::unpack_one;
use crate::ease::bezier;
use crate::markup::layered_document;
use paint::rgb;
pub use paint::{Paint, Variant};
pub use player::Player;
use pose::{Drawing, Place, Pose, Track};

// Formatting would only wrap the data.
#[rustfmt::skip]
#[allow(clippy::type_complexity)]
mod icons_gen {
    use super::*;
    include!("icons_gen.rs");
}
pub use icons_gen::*;

/// How long an icon takes to its hovered pose and back, in milliseconds.
const SPAN: f64 = 460.0;

fn ease(share: f64) -> f64 {
    bezier(share, [0.22, 1.0, 0.36, 1.0])
}

/// One icon: shaded layers with an outline and a soft shadow, all in tones of
/// one colour.
#[derive(Debug, Clone)]
pub struct Icon {
    drawings: Vec<Drawing>,
    /// The way in and the way back, where that differs, for an icon that is
    /// off and for one that is on.
    tracks: [(Track, Option<Track>); 2],
    toggles: bool,
    tone: Option<[u8; 3]>,
}

#[derive(Deserialize)]
struct RawIcon {
    tone: Option<String>,
    #[serde(default)]
    tap: bool,
    d: Vec<RawDrawing>,
    t: Vec<(u8, u8, Vec<Vec<f64>>)>,
}

#[derive(Deserialize)]
struct RawDrawing {
    s: String,
    #[serde(default)]
    of: Vec<Option<usize>>,
    #[serde(default)]
    at: Vec<Option<Place>>,
}

impl TryFrom<RawIcon> for Icon {
    type Error = String;

    fn try_from(raw: RawIcon) -> Result<Icon, String> {
        // A key is how far along it is, its drawing and the values there.
        let mut counts = vec![0; raw.d.len()];
        for key in raw.t.iter().flat_map(|(_, _, keys)| keys) {
            let drawing = *key.get(1).ok_or("a key without a drawing")? as usize;
            *counts.get_mut(drawing).ok_or("a key without a drawing")? = key.len() - 2;
        }
        let track = |on: u8, back: u8| {
            let keys = raw.t.iter().find(|t| (t.0, t.1) == (on, back))?;
            let pose = |key: &Vec<f64>| {
                let drawing = key[1] as usize;
                let values = key[2..].to_vec();
                (key[0], Pose { drawing, values })
            };
            Some(Track::new(keys.2.iter().map(pose).collect()))
        };
        let state = |on: u8| -> Result<_, String> {
            let there = track(on, 0).ok_or("no way in")??;
            Ok((there, track(on, 1).transpose()?))
        };
        let off = state(0)?;
        let on = if raw.tap { state(1)? } else { off.clone() };
        let drawings = raw.d.into_iter().zip(counts);
        Ok(Icon {
            drawings: drawings
                .map(|(d, count)| Drawing::new(&d.s, d.of, d.at, count))
                .collect::<Result<_, _>>()?,
            tracks: [off, on],
            toggles: raw.tap,
            tone: match raw.tone {
                Some(tone) => Some(tone.strip_prefix('#').and_then(rgb).ok_or("no colour")?),
                None => None,
            },
        })
    }
}

impl Icon {
    /// Reads the icon `name` of those packed in `data`.
    fn unpack(data: &str, name: &str) -> Icon {
        Icon::packed(data, name).expect("a generated icon")
    }

    /// Reads an icon from the packed data the package of a web framework or a
    /// UI toolkit carries for it. The functions of this module are the way to
    /// an icon in Rust.
    #[doc(hidden)]
    pub fn packed(data: &str, name: &str) -> Result<Icon, String> {
        Icon::from_json(&unpack_one(data, name)?)
    }

    fn from_json(json: &str) -> Result<Icon, String> {
        let raw: RawIcon = serde_json::from_str(json).map_err(|e| e.to_string())?;
        raw.try_into()
    }

    /// How long the icon takes to the pose it holds while it is hovered, in
    /// milliseconds.
    pub fn span(&self) -> f64 {
        SPAN
    }

    /// The colour that stands for what the icon's corner badge means, as green
    /// for a plus and red for a minus. `None` without such a badge. To use it,
    /// put it in [`Paint::badge`].
    pub fn tone(&self) -> Option<[u8; 3]> {
        self.tone
    }

    /// Whether the icon has an on state, as a bookmark has, which
    /// [`Player::select`] turns on.
    pub fn toggles(&self) -> bool {
        self.toggles
    }

    /// The icon at rest.
    pub fn svg(&self, paint: &Paint) -> String {
        layered_document(&self.elements(paint))
    }

    /// The icon `ms` milliseconds after it is hovered. From [`Icon::span`] on
    /// it holds its pose. [`Player`] also takes it back to rest.
    pub fn svg_at(&self, ms: f64, paint: &Paint) -> String {
        layered_document(&self.elements_at(ms, paint))
    }

    /// What [`Icon::svg`] draws, without the `<svg>` element around it: for a
    /// drawing the icon is a part of. The icon fills the square from (0, -3) to
    /// (31, 28), and its shadow reaches 2.5 units further. An element with
    /// `fill="none"` has to hold it, and [`Paint::ids`] keeps its ids apart from
    /// those of other icons there.
    pub fn elements(&self, paint: &Paint) -> String {
        self.draw(&self.pose(0.0, false, false), paint)
    }

    /// What [`Icon::svg_at`] draws, as [`Icon::elements`] gives it.
    pub fn elements_at(&self, ms: f64, paint: &Paint) -> String {
        self.draw(&self.pose(ease(ms / SPAN), false, false), paint)
    }

    /// The pose `progress` of the way in, on the way in or on the way back.
    fn pose(&self, progress: f64, on: bool, back: bool) -> Pose {
        let (there, home) = &self.tracks[usize::from(on)];
        home.as_ref()
            .filter(|_| back)
            .unwrap_or(there)
            .pose(progress)
    }

    fn draw(&self, pose: &Pose, paint: &Paint) -> String {
        self.drawings[pose.drawing]
            .markup
            .write(&pose.values, paint)
    }
}

/// The colours of an icon in `accent`, given as red, green and blue.
pub fn paint(accent: [u8; 3]) -> Paint {
    Paint {
        accent,
        variant: Variant::Color,
        badge: None,
        ids: String::new(),
    }
}

#[cfg(test)]
mod tests;
