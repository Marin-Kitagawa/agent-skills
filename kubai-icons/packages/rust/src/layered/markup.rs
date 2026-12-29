//! A drawing's markup with its slots, read once and written for every frame.

use std::fmt::Write;

use super::paint::{Colour, Paint, Palette};
use crate::markup::number;

/// What a filter may reach, in the units of the group it is on.
const REGION: &str = r#"x="-22" y="-22" width="66" height="66" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB""#;
/// Turns whatever is not fully clear opaque.
const HARD: &str = r#"type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0""#;
const MASK: &str = r#" maskUnits="userSpaceOnUse" x="-40" y="-40" width="111" height="109""#;
const GROUND: &str = r##"<rect x="-40" y="-40" width="111" height="109" fill="#fff"/>"##;

#[derive(Debug, Clone)]
enum Piece {
    Text(String),
    /// `$i`: the value of a number that moves.
    Number(usize),
    /// `{c93BBFF}`
    Colour(Colour),
    /// `{pc4389FF}`: the top of a gradient that ends in the colour.
    Top(Colour),
    /// `{#}`: where an id starts.
    Id,
    /// `{sh}`: the filter that casts the drop shadow.
    Shadow,
    /// `{hi}`: the filter that lights the top edge.
    Light,
}

#[derive(Debug, Clone)]
pub(super) struct Markup(Vec<Piece>);

impl Markup {
    /// Reads markup that leaves `count` numbers open.
    pub(super) fn parse(mut rest: &str, count: usize) -> Result<Markup, String> {
        let mut pieces = Vec::new();
        while let Some(at) = rest.find(['$', '{']) {
            if at > 0 {
                pieces.push(Piece::Text(rest[..at].to_string()));
            }
            let slot = &rest[at + 1..];
            let (piece, after) = if rest[at..].starts_with('$') {
                let end = slot
                    .find(|c: char| !c.is_ascii_digit())
                    .unwrap_or(slot.len());
                let index = slot[..end].parse().ok().filter(|index| *index < count);
                (index.map(Piece::Number), &slot[end..])
            } else {
                let (name, after) = slot.split_once('}').unwrap_or((slot, ""));
                (named(name), after)
            };
            pieces.push(piece.ok_or_else(|| format!("unknown slot {:.24}", &rest[at..]))?);
            rest = after;
        }
        if !rest.is_empty() {
            pieces.push(Piece::Text(rest.to_string()));
        }
        Ok(Markup(pieces))
    }

    /// What goes inside the `<svg>` element.
    pub(super) fn write(&self, values: &[f64], paint: &Paint) -> String {
        let palette = Palette::new(paint);
        let ids = &paint.ids;
        let mut out = String::new();
        for piece in &self.0 {
            match piece {
                Piece::Text(text) => out.push_str(text),
                Piece::Number(index) => out.push_str(&number(values[*index])),
                Piece::Colour(colour) => push_color(&mut out, palette.color(*colour)),
                Piece::Top(colour) => push_color(&mut out, palette.top(*colour)),
                Piece::Id => out.push_str(ids),
                Piece::Shadow => push_shadow(&mut out, ids, palette.shadow),
                Piece::Light => push_light(&mut out, ids),
            }
        }
        out
    }
}

fn named(name: &str) -> Option<Piece> {
    Some(match name {
        "#" => Piece::Id,
        "sh" => Piece::Shadow,
        "hi" => Piece::Light,
        "mask" => Piece::Text(MASK.to_string()),
        "ground" => Piece::Text(GROUND.to_string()),
        _ => match name.strip_prefix('p') {
            Some(base) => Piece::Top(Colour::parse(base)?),
            None => Piece::Colour(Colour::parse(name)?),
        },
    })
}

fn push_color(out: &mut String, [r, g, b]: [u8; 3]) {
    write!(out, "#{r:02X}{g:02X}{b:02X}").expect("a string takes anything");
}

fn push_shadow(out: &mut String, ids: &str, color: [u8; 3]) {
    let [r, g, b] = color.map(|v| (f64::from(v) / 255.0 * 1e4).round() / 1e4);
    write!(
        out,
        concat!(
            r#"<filter id="{}sh" {}><feFlood flood-opacity="0" result="BackgroundImageFix"/>"#,
            r#"<feColorMatrix in="SourceAlpha" {} result="hardAlpha"/><feOffset dy="2"/>"#,
            r#"<feGaussianBlur stdDeviation="2"/><feComposite in2="hardAlpha" operator="out"/>"#,
            r#"<feColorMatrix type="matrix" values="0 0 0 0 {} 0 0 0 0 {} 0 0 0 0 {} 0 0 0 0.21 0"/>"#,
            r#"<feBlend in2="BackgroundImageFix" mode="normal" result="shadow"/>"#,
            r#"<feBlend in="SourceGraphic" in2="shadow" mode="normal"/></filter>"#
        ),
        ids, REGION, HARD, r, g, b
    )
    .expect("a string takes anything");
}

fn push_light(out: &mut String, ids: &str) {
    write!(
        out,
        concat!(
            r#"<filter id="{}hi" {}><feColorMatrix in="SourceAlpha" {} result="a"/>"#,
            r#"<feOffset in="a" dy="0.7"/><feGaussianBlur stdDeviation="0.35"/>"#,
            r#"<feComposite in2="a" operator="arithmetic" k2="-1" k3="1"/>"#,
            r#"<feColorMatrix type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.5 0"/>"#,
            r#"<feBlend in2="SourceGraphic" mode="overlay"/></filter>"#
        ),
        ids, REGION, HARD
    )
    .expect("a string takes anything");
}
