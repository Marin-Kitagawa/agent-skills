//! An icon's markup with its slots, read once and written for every frame.

use crate::pose::{Layers, Pose};

/// How an icon is drawn: its colours, as anything SVG takes for a colour, and
/// the prefix of its ids.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Paint {
    pub ink: String,
    /// The light tone: the body of a two-tone icon, and the light parts of
    /// [`Variant::LineDuo`](crate::line::Variant::LineDuo).
    pub light: String,
    /// What [`Variant::SolidTint`](crate::line::Variant::SolidTint) fills areas with.
    pub fill: String,
    /// The corner badge: a plus, a check, a slash.
    pub badge: String,
    /// What the ids of the icon's masks and clips start with, in letters,
    /// digits, `-` and `_`. Ids are global to a document, and an icon has the
    /// same ones in every look and frame. So give each icon in a document, or
    /// in a page of inlined SVG, a prefix of its own. Empty by default, which
    /// is enough for an SVG that stands alone.
    pub ids: String,
}

impl Paint {
    /// Every part in one colour, with no prefix for the ids.
    pub fn solid(color: impl Into<String>) -> Paint {
        let ink = color.into();
        Paint {
            light: ink.clone(),
            fill: ink.clone(),
            badge: ink.clone(),
            ink,
            ids: String::new(),
        }
    }
}

/// `percent` of `color` mixed into white, as CSS `color-mix()` does in sRGB.
pub(crate) fn mixed(color: [u8; 3], percent: u32) -> String {
    let [r, g, b] =
        color.map(|channel| (u32::from(channel) * percent + 255 * (100 - percent) + 50) / 100);
    format!("#{r:02X}{g:02X}{b:02X}")
}

pub(crate) fn document(size: u32, elements: &str) -> String {
    format!(
        r#"<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {size} {size}" width="{size}" height="{size}" fill="none">{elements}</svg>"#
    )
}

/// The canvas of a layered icon is 31 units wide and is drawn with room for its
/// shadow, as in the files of `kubai-icons-static`.
pub(crate) fn layered_document(elements: &str) -> String {
    format!(
        r#"<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2.5 -5.5 36 36" width="36" height="36" fill="none">{elements}</svg>"#
    )
}

#[derive(Debug, Clone, Copy)]
enum Tone {
    Ink,
    Light,
    Fill,
    Badge,
}

#[derive(Debug, Clone)]
enum Piece {
    Text(String),
    /// Where an id starts, in the element that has it or in a reference to it.
    Id,
    Tone(Tone),
    /// `@{layer}`: the attributes that put a group where its layer is.
    Layer(String),
    /// `@sw{a;b}`: the stroke width `a·s + b` for an icon stroke width `s`.
    Width(f64, f64),
    /// `@d{a|b;length}`: the dashes that draw on a path of this length, from
    /// the first of the layers that is drawing.
    Dashes(Vec<String>, f64),
    /// `@[layer]…`: path data whose points the layer bends.
    Path(String, String),
}

#[derive(Debug, Clone)]
pub(crate) struct Markup {
    pieces: Vec<Piece>,
}

const TONES: [(&str, Tone); 4] = [
    ("ink", Tone::Ink),
    ("light", Tone::Light),
    ("fill", Tone::Fill),
    ("badge", Tone::Badge),
];

impl Markup {
    pub(crate) fn parse(svg: &str) -> Result<Markup, String> {
        let mut pieces = Vec::new();
        let mut rest = svg;
        while let Some(at) = rest.find('@') {
            if at > 0 {
                push_text(&mut pieces, &rest[..at]);
            }
            let slot = &rest[at + 1..];
            let (piece, after) =
                parse_slot(slot).ok_or_else(|| format!("unknown slot @{:.24}", slot))?;
            pieces.push(piece);
            rest = after;
        }
        if !rest.is_empty() {
            push_text(&mut pieces, rest);
        }
        Ok(Markup { pieces })
    }

    /// What goes inside the `<svg>` element.
    pub(crate) fn write(&self, layers: &Layers, paint: &Paint, width: f64) -> String {
        let mut body = String::new();
        let mut uncovered = None;
        for piece in &self.pieces {
            match piece {
                Piece::Text(text) => body.push_str(text),
                Piece::Id => body.push_str(&paint.ids),
                Piece::Tone(tone) => body.push_str(match tone {
                    Tone::Ink => &paint.ink,
                    Tone::Light => &paint.light,
                    Tone::Fill => &paint.fill,
                    Tone::Badge => &paint.badge,
                }),
                Piece::Width(a, b) => body.push_str(&number(a * width + b)),
                Piece::Layer(layer) => {
                    if let Some(pose) = layers.get(layer) {
                        write_pose(&mut body, pose, &paint.ids);
                        if pose.clip_x.is_some() || pose.clip_y.is_some() {
                            uncovered = Some((pose.clip_x, pose.clip_y));
                        }
                    }
                }
                Piece::Dashes(keys, length) => {
                    let drawn = keys
                        .iter()
                        .find_map(|key| layers.get(key).and_then(|pose| pose.drawn));
                    if let Some(drawn) = drawn {
                        let on = if drawn < 1.0 {
                            drawn.max(0.0) * length
                        } else {
                            length + 1.0
                        };
                        body.push_str(&format!(
                            r#" stroke-dasharray="{} {}""#,
                            number(on),
                            number(length + 1.0)
                        ));
                    }
                }
                Piece::Path(layer, path) => match layers.get(layer) {
                    Some(pose) if pose.bend_x != 1.0 || pose.bend_y != 1.0 => {
                        bend(&mut body, path, pose)
                    }
                    _ => body.push_str(path),
                },
            }
        }
        let clip = uncovered.map_or(String::new(), |(x, y)| {
            format!(
                r#"<defs><clipPath id="{}scan"><rect x="-6" y="-6" width="{}" height="{}"/></clipPath></defs>"#,
                paint.ids,
                number(6.0 + x.unwrap_or(30.0)),
                number(6.0 + y.unwrap_or(30.0))
            )
        });
        clip + &body
    }
}

/// Adds `text`, split where an id starts.
fn push_text(pieces: &mut Vec<Piece>, mut text: &str) {
    const BEFORE_ID: [&str; 2] = [r#" id=""#, "url(#"];
    while let Some(at) = BEFORE_ID
        .iter()
        .filter_map(|before| text.find(before).map(|at| at + before.len()))
        .min()
    {
        pieces.push(Piece::Text(text[..at].to_string()));
        pieces.push(Piece::Id);
        text = &text[at..];
    }
    if !text.is_empty() {
        pieces.push(Piece::Text(text.to_string()));
    }
}

fn parse_slot(slot: &str) -> Option<(Piece, &str)> {
    if let Some(slot) = slot.strip_prefix('{') {
        let (layer, after) = slot.split_once('}')?;
        return Some((Piece::Layer(layer.to_string()), after));
    }
    if let Some(slot) = slot.strip_prefix("sw{") {
        let (width, after) = slot.split_once('}')?;
        let (a, b) = width.split_once(';')?;
        return Some((Piece::Width(a.parse().ok()?, b.parse().ok()?), after));
    }
    if let Some(slot) = slot.strip_prefix("d{") {
        let (dashes, after) = slot.split_once('}')?;
        let (keys, length) = dashes.split_once(';')?;
        let keys = keys.split('|').map(str::to_string).collect();
        return Some((Piece::Dashes(keys, length.parse().ok()?), after));
    }
    if let Some(slot) = slot.strip_prefix('[') {
        let (layer, after) = slot.split_once(']')?;
        let end = after.find('"')?;
        let (path, after) = after.split_at(end);
        return Some((Piece::Path(layer.to_string(), path.to_string()), after));
    }
    TONES.iter().find_map(|(name, tone)| {
        slot.strip_prefix(name)
            .map(|after| (Piece::Tone(*tone), after))
    })
}

fn write_pose(out: &mut String, pose: &Pose, ids: &str) {
    if pose.moves() {
        let [x, y] = pose.origin;
        out.push_str(&format!(
            r#" transform="translate({} {}) rotate({}) scale({} {}) translate({} {})""#,
            number(x + pose.x),
            number(y + pose.y),
            number(pose.rotate),
            number(pose.scale * pose.scale_x),
            number(pose.scale * pose.scale_y),
            number(-x),
            number(-y),
        ));
    }
    if let Some(alpha) = pose.alpha.map(|alpha| alpha.clamp(0.0, 1.0)) {
        if alpha != 1.0 {
            out.push_str(&format!(r#" opacity="{}""#, number(alpha)));
        }
    }
    // A round cap would leave a dot where a stroke has yet to start.
    if pose.drawn.is_some_and(|drawn| drawn < 0.01) {
        out.push_str(r#" stroke-opacity="0""#);
    }
    if pose.clip_x.is_some() || pose.clip_y.is_some() {
        out.push_str(&format!(r#" clip-path="url(#{ids}scan)""#));
    }
}

/// A number as the web writes it: to a thousandth, and without a negative zero.
pub(crate) fn number(x: f64) -> String {
    let rounded = (x * 1000.0).round() / 1000.0;
    (rounded + 0.0).to_string()
}

/// Scales the points of `path` about the pose's origin. An arc's radii scale
/// with it, and its sweep turns over when exactly one axis is mirrored.
fn bend(out: &mut String, path: &str, pose: &Pose) {
    let (sx, sy) = (pose.bend_x, pose.bend_y);
    let mut command = 'm';
    let mut index = 0;
    for token in tokens(path) {
        let first = token.as_bytes()[0];
        if first.is_ascii_alphabetic() {
            command = first as char;
            index = 0;
            out.push(command);
            continue;
        }
        let mut value: f64 = token.parse().unwrap_or(0.0);
        let argument = index % 7;
        let vertical = match command.to_ascii_lowercase() {
            'h' => false,
            'v' => true,
            'a' => argument == 6,
            _ => index % 2 == 1,
        };
        if command.eq_ignore_ascii_case(&'a') && argument < 5 {
            match argument {
                0 => value *= sx.abs(),
                1 => value *= sy.abs(),
                4 if sx * sy < 0.0 => value = 1.0 - value,
                _ => {}
            }
        } else {
            let (scale, origin) = if vertical {
                (sy, pose.origin[1])
            } else {
                (sx, pose.origin[0])
            };
            let origin = if command.is_ascii_lowercase() {
                0.0
            } else {
                origin
            };
            value = origin + (value - origin) * scale;
        }
        if index > 0 {
            out.push(' ');
        }
        out.push_str(&number(value));
        index += 1;
    }
}

/// The commands and numbers of SVG path data, which may run into each other:
/// `M1.5.5-2` is a command and three numbers.
fn tokens(path: &str) -> impl Iterator<Item = &str> {
    let bytes = path.as_bytes();
    let mut at = 0;
    std::iter::from_fn(move || {
        while at < bytes.len() && !is_token_start(bytes[at]) {
            at += 1;
        }
        let start = at;
        let first = *bytes.get(at)?;
        at += 1;
        if first.is_ascii_alphabetic() {
            return Some(&path[start..at]);
        }
        let mut point = first == b'.';
        let mut exponent = false;
        while let Some(&byte) = bytes.get(at) {
            match byte {
                b'0'..=b'9' => {}
                b'.' if !point && !exponent => point = true,
                b'e' | b'E' if !exponent => exponent = true,
                b'-' | b'+' if matches!(bytes[at - 1], b'e' | b'E') => {}
                _ => break,
            }
            at += 1;
        }
        Some(&path[start..at])
    })
}

fn is_token_start(byte: u8) -> bool {
    byte.is_ascii_alphanumeric() || matches!(byte, b'.' | b'-')
}
