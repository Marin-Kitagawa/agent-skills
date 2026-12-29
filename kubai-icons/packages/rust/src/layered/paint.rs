//! The colours of a layered icon, after `packages/core/src/color.js`. Each is
//! drawn against a reference blue, #5393FF, and moved to the icon's colour by
//! how much lighter or darker than the blue it is.

type Rgb = [u8; 3];

const REFERENCE: Rgb = [0x53, 0x93, 0xFF];

/// How the layers of an icon are coloured.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq)]
pub enum Variant {
    /// Strong fills with white marks.
    #[default]
    Color,
    /// Fills lifted toward white, outlines a step deeper and dark marks.
    Soft,
}

/// How a layered icon is drawn.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Paint {
    /// The colour every layer is derived from.
    pub accent: [u8; 3],
    pub variant: Variant,
    /// The colour of the corner badge or the slash, dark grey unless it is
    /// set. [`Icon::tone`](super::Icon::tone) is the one for what it means.
    pub badge: Option<[u8; 3]>,
    /// What the ids of the icon's gradients, masks, clips and filters start
    /// with, in letters, digits, `-` and `_`. Ids are global to a document, so
    /// give each icon in one, or in a page of inlined SVG, a prefix of its own.
    /// Empty by default, which is enough for an SVG that stands alone.
    pub ids: String,
}

/// A colour of a drawing, from which [`Palette`] makes the one on screen.
#[derive(Debug, Clone, Copy, PartialEq)]
pub(super) enum Colour {
    Fill(Rgb),
    Edge(Rgb),
    /// Part of a badge, with the colour the badge has of its own.
    Badge(Rgb, Rgb),
    /// White marks, which are dark in the soft variant.
    Mark,
}

impl Colour {
    /// Reads `c`, `e` or `b` and the hex colours after it, or `w`.
    pub(super) fn parse(token: &str) -> Option<Colour> {
        if token == "w" {
            return Some(Colour::Mark);
        }
        let hex = token.get(1..)?;
        match token.as_bytes()[0] {
            b'c' => Some(Colour::Fill(rgb(hex)?)),
            b'e' => Some(Colour::Edge(rgb(hex)?)),
            b'b' => Some(Colour::Badge(rgb(hex.get(..6)?)?, rgb(hex.get(6..)?)?)),
            _ => None,
        }
    }
}

/// `RRGGBB` as red, green and blue.
pub(super) fn rgb(hex: &str) -> Option<Rgb> {
    let value = u32::from_str_radix(hex, 16).ok()?;
    (hex.len() == 6).then_some([(value >> 16) as u8, (value >> 8) as u8, value as u8])
}

fn round(value: f64) -> u8 {
    value.round().clamp(0.0, 255.0) as u8
}

/// `color`, `share` of the way to white.
fn soften(color: Rgb, share: f64) -> Rgb {
    color.map(|v| round(f64::from(v) + (255.0 - f64::from(v)) * share))
}

/// `to`, as much lighter or darker as `source` is than the reference. Blue is
/// full in the reference, so it goes by the red.
fn tint(source: Rgb, to: Rgb) -> Rgb {
    std::array::from_fn(|i| {
        let from = if i == 2 { 0 } else { i };
        let (base, to) = (f64::from(REFERENCE[from]), f64::from(to[i]));
        let amount = (f64::from(source[from]) - base) / (255.0 - base);
        round(if amount >= 0.0 {
            to + (255.0 - to) * amount
        } else {
            to * (1.0 + amount)
        })
    })
}

/// The colours a [`Paint`] gives.
pub(super) struct Palette {
    soft: bool,
    fill: Rgb,
    edge: Rgb,
    mark: Rgb,
    badge: Option<Rgb>,
    /// The drop shadow's.
    pub(super) shadow: Rgb,
}

impl Palette {
    pub(super) fn new(paint: &Paint) -> Palette {
        let soft = paint.variant == Variant::Soft;
        let (fill, edge) = if soft {
            let edge = paint.accent.map(|v| round(f64::from(v) * 0.84));
            (soften(paint.accent, 0.1), edge)
        } else {
            (paint.accent, paint.accent)
        };
        Palette {
            soft,
            fill,
            edge,
            mark: if soft {
                tint([0x2F, 0x6F, 0xE0], edge)
            } else {
                [255; 3]
            },
            badge: paint.badge,
            shadow: tint([0x8A, 0xB6, 0xFF], fill),
        }
    }

    pub(super) fn color(&self, colour: Colour) -> Rgb {
        match colour {
            Colour::Fill(source) => tint(source, self.fill),
            Colour::Edge(source) => tint(source, self.edge),
            Colour::Badge(source, own) => tint(source, self.badge.unwrap_or(own)),
            Colour::Mark => self.mark,
        }
    }

    /// The top of a gradient that ends in `colour`, which only the soft variant
    /// makes lighter.
    pub(super) fn top(&self, colour: Colour) -> Rgb {
        let base = self.color(colour);
        if self.soft {
            soften(base, 0.72)
        } else {
            base
        }
    }
}
