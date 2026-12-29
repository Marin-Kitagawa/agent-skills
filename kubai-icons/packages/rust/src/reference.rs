//! The motion of the web runtime, as `tools/swift-reference.mjs` records it.

use std::collections::{BTreeMap, BTreeSet};

use serde::de::DeserializeOwned;
use serde::Deserialize;

/// The tolerance of the other ports.
const TOLERANCE: f64 = 0.0015;

/// Layers by name, and their attributes by name.
pub(crate) type Drawn = BTreeMap<String, BTreeMap<String, String>>;

#[derive(Deserialize)]
pub(crate) struct Frame {
    pub(crate) t: f64,
    pub(crate) layers: Drawn,
}

/// Reads a recording, or `None` when `KUBAI_MOTION_REFERENCE` names no place
/// to look.
pub(crate) fn read<T: DeserializeOwned>(file: &str) -> Option<T> {
    let directory = std::env::var("KUBAI_MOTION_REFERENCE").ok()?;
    let json = std::fs::read_to_string(format!("{directory}/{file}")).expect("reference file");
    Some(serde_json::from_str(&json).expect("recordings"))
}

fn numbers(text: &str) -> Vec<f64> {
    text.split(|c: char| !(c.is_ascii_digit() || matches!(c, '.' | '-')))
        .filter_map(|number| number.parse().ok())
        .collect()
}

fn near(a: &[f64], b: &[f64]) -> bool {
    a.len() == b.len() && a.iter().zip(b).all(|(a, b)| (a - b).abs() < TOLERANCE)
}

fn attribute<'a>(tag: &'a str, name: &str) -> Option<&'a str> {
    let (_, value) = tag.split_once(&format!(" {name}=\""))?;
    value.split('"').next()
}

/// Where the markup `svg` differs from what the web drew in the same frame. A
/// layer the web has more than once is recorded where it first appears.
pub(crate) fn differences(svg: &str, web: &Drawn) -> Vec<String> {
    let mut found = Vec::new();
    let mut seen = BTreeSet::new();
    // The layer of each group that is open, if it is one.
    let mut open: Vec<Option<&str>> = Vec::new();
    for tag in svg.split('<').skip(1) {
        if tag.starts_with("/g>") {
            open.pop();
        } else if tag.starts_with("g ") || tag.starts_with("g>") {
            let layer = attribute(tag, "data-l");
            open.push(layer);
            if let Some((layer, web)) = layer.and_then(|layer| web.get_key_value(layer)) {
                if seen.insert(layer) {
                    compare_group(svg, tag, web, |what| found.push(format!("{layer} {what}")));
                }
            }
        } else if attribute(tag, "stroke").is_some_and(|stroke| stroke != "none") {
            // A stroke is dashed as the innermost layer that has dashes says.
            // The web counts in lengths of the path, and the crate in units. A
            // whole stroke looks the same without dashes.
            let web = open.iter().rev().flatten().find_map(|layer| {
                let dashes = web.get(*layer)?.get("stroke-dasharray")?;
                Some(numbers(dashes)[0].clamp(0.0, 1.0))
            });
            let ours = attribute(tag, "stroke-dasharray").map(|dashes| {
                let [on, off] = numbers(dashes)[..] else {
                    panic!("dashes {dashes}")
                };
                (on / (off - 1.0)).min(1.0)
            });
            let (ours, web) = (ours.unwrap_or(1.0), web.unwrap_or(1.0));
            if !near(&[ours], &[web]) {
                found.push(format!("{open:?} dashes: web {web} here {ours}"));
            }
        }
    }
    for layer in web.keys().filter(|layer| !seen.contains(layer)) {
        found.push(format!("{layer} is missing"));
    }
    found
}

fn compare_group(
    svg: &str,
    tag: &str,
    web: &BTreeMap<String, String>,
    mut differs: impl FnMut(String),
) {
    let mut check = |name: &str, ours: Vec<f64>, web: Vec<f64>| {
        if !near(&ours, &web) {
            differs(format!("{name}: web {web:?} here {ours:?}"));
        }
    };
    if let Some(web) = web.get("transform").map(|text| numbers(text)) {
        let ours = match attribute(tag, "transform") {
            Some(text) => numbers(text),
            // Moving nothing looks the same about any point.
            None => vec![-web[5], -web[6], 0.0, 1.0, 1.0, web[5], web[6]],
        };
        check("transform", ours, web);
    }
    for name in ["opacity", "stroke-opacity"] {
        let value = |text: Option<&str>| vec![text.map_or(1.0, |text| numbers(text)[0])];
        let web = value(web.get(name).map(String::as_str));
        check(name, value(attribute(tag, name)), web);
    }
    let clip = attribute(tag, "clip-path").map_or(Vec::new(), |reference| {
        let id = reference.trim_start_matches("url(#").trim_end_matches(')');
        let start = format!("<clipPath id=\"{id}\"><rect");
        let (_, rect) = svg.split_once(&start).expect("the clip");
        ["width", "height"]
            .iter()
            .flat_map(|side| numbers(attribute(rect, side).expect("a side")))
            .collect()
    });
    check(
        "clip",
        clip,
        web.get("clip").map_or(Vec::new(), |v| numbers(v)),
    );
}

pub(crate) fn report(failures: &[String]) {
    assert!(
        failures.is_empty(),
        "{} differ, such as\n{}",
        failures.len(),
        failures[..failures.len().min(20)].join("\n")
    );
}
