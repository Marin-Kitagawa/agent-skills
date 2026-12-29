//! The two-tone icons, a function each.

mod motion;
mod player;

use std::collections::BTreeMap;
use std::sync::LazyLock;

use serde::Deserialize;

use crate::data::unpack;
use crate::markup::{self, Markup, Paint};
use crate::pose::Layers;
use motion::{Held, Move};
pub use player::Player;

// Formatting would only wrap the data.
#[rustfmt::skip]
#[allow(clippy::type_complexity)]
mod icons_gen {
    use super::*;
    include!("icons_gen.rs");
}
pub use icons_gen::*;

/// How long an icon takes back to rest, in milliseconds.
const BACK: f64 = 360.0;

/// One icon: solid shapes in a light tone with accents in the main colour.
#[derive(Debug, Clone)]
pub struct Icon {
    markup: Markup,
    moves: BTreeMap<String, Move>,
    span: f64,
}

#[derive(Deserialize)]
struct RawScene {
    svg: String,
    #[serde(default)]
    moves: BTreeMap<String, Move>,
    ms: Option<f64>,
}

impl TryFrom<[RawScene; 1]> for Icon {
    type Error = String;

    fn try_from([raw]: [RawScene; 1]) -> Result<Icon, String> {
        let span = raw.ms.unwrap_or_else(|| {
            let poses = raw.moves.values().map(Move::poses).max().unwrap_or(1);
            480.0 + 110.0 * (poses - 1) as f64
        });
        if span <= 0.0 {
            return Err("a motion takes no time".into());
        }
        Ok(Icon {
            markup: Markup::parse(&raw.svg)?,
            moves: raw.moves,
            span,
        })
    }
}

impl Icon {
    fn unpack(data: &str) -> Icon {
        Icon::packed(data).expect("a generated icon")
    }

    /// Reads an icon from the packed data the package of a web framework or a
    /// UI toolkit carries for it. The functions of this module are the way to
    /// an icon in Rust.
    #[doc(hidden)]
    pub fn packed(data: &str) -> Result<Icon, String> {
        Icon::from_json(&unpack(data)?)
    }

    /// Reads the list with the one scene the generator wrote for an icon.
    fn from_json(json: &str) -> Result<Icon, String> {
        let raw: [RawScene; 1] = serde_json::from_str(json).map_err(|e| e.to_string())?;
        raw.try_into()
    }

    /// How long the icon takes to the pose it holds while it is hovered, in
    /// milliseconds.
    pub fn span(&self) -> f64 {
        self.span
    }

    /// The icon at rest.
    pub fn svg(&self, paint: &Paint) -> String {
        markup::document(16, &self.elements(paint))
    }

    /// The icon `ms` milliseconds after it is hovered. From [`Icon::span`] on
    /// it holds its pose. [`Player`] also takes it back to rest.
    pub fn svg_at(&self, ms: f64, paint: &Paint) -> String {
        markup::document(16, &self.elements_at(ms, paint))
    }

    /// What [`Icon::svg`] draws on its 16 by 16 grid, without the `<svg>`
    /// element around it: for a drawing the icon is a part of. An element with
    /// `fill="none"` has to hold it, and [`Paint::ids`] keeps its ids apart from
    /// those of other icons there.
    pub fn elements(&self, paint: &Paint) -> String {
        self.draw(&self.rest(), paint)
    }

    /// What [`Icon::svg_at`] draws, as [`Icon::elements`] gives it.
    pub fn elements_at(&self, ms: f64, paint: &Paint) -> String {
        self.draw(&self.toward(true, ms, &self.rest()), paint)
    }

    fn rest(&self) -> Held {
        self.moves.values().map(Move::rest).collect()
    }

    /// Where the layers are `ms` after they left `from`, for the hovered pose
    /// or for rest.
    fn toward(&self, hovered: bool, ms: f64, from: &Held) -> Held {
        let progress = (ms / self.duration(hovered)).clamp(0.0, 1.0);
        self.moves
            .values()
            .zip(from)
            .map(|(step, from)| step.toward(hovered, progress, from))
            .collect()
    }

    fn duration(&self, hovered: bool) -> f64 {
        if hovered {
            self.span
        } else {
            BACK
        }
    }

    fn layers(&self, held: &Held) -> Layers {
        self.moves
            .iter()
            .zip(held)
            .map(|((layer, step), values)| (layer.clone(), step.pose(values)))
            .collect()
    }

    fn draw(&self, held: &Held, paint: &Paint) -> String {
        // Two-tone markup has its stroke widths written out.
        self.markup.write(&self.layers(held), paint, 0.0)
    }
}

/// The colours of an icon in `ink`, given as red, green and blue: its light
/// tone is the ink mixed toward white as on the web.
pub fn paint(ink: [u8; 3]) -> Paint {
    Paint {
        light: markup::mixed(ink, 40),
        ..Paint::solid(markup::mixed(ink, 100))
    }
}

#[cfg(test)]
mod tests;
