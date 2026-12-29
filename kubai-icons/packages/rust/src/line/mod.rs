//! The line icons, a function each.

mod effect;
mod player;

use std::sync::LazyLock;

use serde::Deserialize;

use crate::data::unpack;
use crate::markup::{self, Markup, Paint};
use crate::pose::Layers;
use effect::Effect;
pub use player::Player;

// Formatting would only wrap the data.
#[rustfmt::skip]
#[allow(clippy::type_complexity)]
mod icons_gen {
    use super::*;
    include!("icons_gen.rs");
}
pub use icons_gen::*;

/// The stroke width the icons are drawn for.
pub const REGULAR_WIDTH: f64 = 2.0;

/// How a line icon is drawn.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq)]
pub enum Variant {
    /// Lines in one colour.
    #[default]
    Outline,
    /// The inner and key parts in the light tone, under the dark lines.
    LineDuo,
    /// Closed shapes filled, with their details knocked out.
    Fill,
    /// Dark lines over areas filled in a light tone.
    SolidTint,
}

impl Variant {
    /// The variant the generator calls `name`.
    fn named(name: &str) -> Option<Variant> {
        Some(match name {
            "outline" => Variant::Outline,
            "line-duo" => Variant::LineDuo,
            "fill" => Variant::Fill,
            "solid-tint" => Variant::SolidTint,
            _ => return None,
        })
    }
}

/// One icon: a scene for each variant at each stroke width it was drawn at.
#[derive(Debug, Clone)]
pub struct Icon {
    scenes: Vec<Scene>,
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

    /// Reads the list of scenes the generator wrote for an icon.
    fn from_json(json: &str) -> Result<Icon, String> {
        let scenes: Vec<Scene> = serde_json::from_str(json).map_err(|e| e.to_string())?;
        if scenes.is_empty() {
            return Err("an icon needs a scene".into());
        }
        Ok(Icon { scenes })
    }

    /// The colour that stands for what the icon's corner badge means, as green
    /// for a plus and red for a minus. `None` without such a badge. To use it,
    /// put it in [`Paint::badge`].
    pub fn tone(&self) -> Option<&str> {
        self.scenes[0].tone.as_deref()
    }

    /// The icon in `variant` at stroke width `width`, drawn from whichever of
    /// its geometries is nearest: the first of two as near, as on the web.
    /// A variant the icon has no scene for falls back to its first scene's.
    pub fn look(&self, variant: Variant, width: f64) -> Look<'_> {
        let width = if width > 0.0 && width.is_finite() {
            (width * 1000.0).round() / 1000.0
        } else {
            REGULAR_WIDTH
        };
        let variant = if self.scenes.iter().any(|scene| scene.variant == variant) {
            variant
        } else {
            self.scenes[0].variant
        };
        let mut best: Option<&Scene> = None;
        for scene in self.scenes.iter().filter(|scene| scene.variant == variant) {
            if best.is_none_or(|b| (scene.geometry - width).abs() < (b.geometry - width).abs()) {
                best = Some(scene);
            }
        }
        Look {
            scene: best.unwrap_or(&self.scenes[0]),
            width,
        }
    }
}

/// An [`Icon`] in one variant at one stroke width.
#[derive(Debug, Clone, Copy)]
pub struct Look<'a> {
    scene: &'a Scene,
    width: f64,
}

impl Look<'_> {
    /// How long the motion takes, in milliseconds: one cycle, if it loops.
    pub fn span(&self) -> f64 {
        self.scene.span
    }

    /// Whether the motion repeats while the icon is hovered.
    pub fn loops(&self) -> bool {
        self.scene.loops
    }

    /// The icon at rest.
    pub fn svg(&self, paint: &Paint) -> String {
        markup::document(24, &self.elements(paint))
    }

    /// The icon `ms` milliseconds into its motion. A motion that does not loop
    /// is at rest from its end on.
    pub fn svg_at(&self, ms: f64, paint: &Paint) -> String {
        markup::document(24, &self.elements_at(ms, paint))
    }

    /// What [`Look::svg`] draws on its 24 by 24 grid, without the `<svg>`
    /// element around it: for a drawing the icon is a part of. An element with
    /// `fill="none"` has to hold it, and [`Paint::ids`] keeps its ids apart from
    /// those of other icons there.
    pub fn elements(&self, paint: &Paint) -> String {
        self.draw(&self.scene.rest(), paint)
    }

    /// What [`Look::svg_at`] draws, as [`Look::elements`] gives it.
    pub fn elements_at(&self, ms: f64, paint: &Paint) -> String {
        self.draw(&self.scene.pose_at(ms), paint)
    }

    fn draw(&self, layers: &Layers, paint: &Paint) -> String {
        self.scene.markup.write(layers, paint, self.width)
    }
}

/// The colours of an icon in `ink`, given as red, green and blue: its light
/// tone and its fill are the ink mixed toward white as on the web.
pub fn paint(ink: [u8; 3]) -> Paint {
    Paint {
        light: markup::mixed(ink, 42),
        fill: markup::mixed(ink, 20),
        ..Paint::solid(markup::mixed(ink, 100))
    }
}

#[derive(Debug, Clone, Deserialize)]
struct RawScene {
    svg: String,
    #[serde(default)]
    fx: Vec<Effect>,
    #[serde(default)]
    ghost: Vec<String>,
    #[serde(rename = "v")]
    variant: Option<String>,
    #[serde(rename = "g", default = "regular_width")]
    geometry: f64,
    tone: Option<String>,
}

fn regular_width() -> f64 {
    REGULAR_WIDTH
}

#[derive(Debug, Clone, Deserialize)]
#[serde(try_from = "RawScene")]
struct Scene {
    markup: Markup,
    effects: Vec<Effect>,
    /// Layers hidden unless an effect shows them.
    ghosts: Vec<String>,
    variant: Variant,
    geometry: f64,
    tone: Option<String>,
    span: f64,
    loops: bool,
}

impl TryFrom<RawScene> for Scene {
    type Error = String;

    fn try_from(raw: RawScene) -> Result<Scene, String> {
        for effect in &raw.fx {
            effect.check()?;
        }
        Ok(Scene {
            markup: Markup::parse(&raw.svg)?,
            span: raw.fx.iter().map(Effect::span).fold(0.0, f64::max),
            loops: raw.fx.iter().any(Effect::loops),
            effects: raw.fx,
            ghosts: raw.ghost,
            variant: match raw.variant {
                Some(name) => Variant::named(&name).ok_or("unknown variant")?,
                None => Variant::Outline,
            },
            geometry: raw.geometry,
            tone: raw.tone,
        })
    }
}

impl Scene {
    fn rest(&self) -> Layers {
        self.hide_ghosts(Layers::new())
    }

    /// Each effect runs on its own clock, even in the second cycle of a
    /// composite.
    fn pose_at(&self, ms: f64) -> Layers {
        if !self.loops && ms >= self.span {
            return self.rest();
        }
        let mut layers = Layers::new();
        for effect in &self.effects {
            let groups = effect.groups();
            for (index, group) in groups.iter().enumerate() {
                let mut pose = effect.pose(ms, index, groups.len());
                if self.variant == Variant::Fill {
                    pose.grow_instead_of_drawing();
                }
                for layer in group {
                    layers
                        .entry(layer.to_string())
                        .or_default()
                        .compose(&pose, effect.origin());
                }
            }
        }
        self.hide_ghosts(layers)
    }

    fn hide_ghosts(&self, mut layers: Layers) -> Layers {
        for ghost in &self.ghosts {
            let pose = layers.entry(ghost.clone()).or_default();
            pose.alpha.get_or_insert(0.0);
        }
        layers
    }
}

#[cfg(test)]
mod tests;
