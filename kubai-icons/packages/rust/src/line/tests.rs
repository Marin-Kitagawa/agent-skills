use std::collections::{BTreeMap, BTreeSet};

use super::*;
use crate::pose::Pose;
use crate::reference::{differences, read, report, Frame};

fn icon(json: &str) -> Icon {
    Icon::from_json(json).expect("icon")
}

fn ink() -> Paint {
    Paint::solid("#fff")
}

const LID: &str = r##"[{"svg":"<g data-l=\"lid\"@{lid}><path d=\"M4 6H20\" stroke=\"@ink\" stroke-width=\"@sw{1;0}\"/></g>",
    "fx":[{"t":"keys","on":["lid"],"r":[-12],"o":[20,6]}],"g":2,"v":"outline"}]"##;

#[test]
fn an_icon_at_rest_carries_no_motion() {
    let icon = icon(LID);
    let look = icon.look(Variant::Outline, 2.0);
    let svg = look.svg(&ink());
    assert!(svg.contains(r##"<g data-l="lid"><path d="M4 6H20" stroke="#fff" stroke-width="2"/>"##));
    assert_eq!(look.svg_at(look.span(), &ink()), svg);
    assert_ne!(look.svg_at(150.0, &ink()), svg);
    let inside = svg.strip_suffix("</svg>").unwrap();
    assert!(inside.ends_with(&look.elements(&ink())));
}

#[test]
fn the_nearest_geometry_is_drawn_at_the_width_asked_for() {
    let icon = icon(
        r##"[{"svg":"a@sw{1;0}","g":2},{"svg":"b@sw{1;0}","g":1.5},{"svg":"c@sw{1;0}","g":2.5}]"##,
    );
    let drawn = |width| icon.look(Variant::Outline, width).svg(&ink());
    assert!(drawn(1.0).contains("b1<"));
    assert!(drawn(2.25).contains("a2.25<"), "the first of two as near");
    assert!(drawn(3.0).contains("c3<"));
    assert!(drawn(f64::NAN).contains("a2<"));
}

#[test]
fn a_ghost_shows_only_while_an_effect_says_so() {
    let icon = icon(
        r##"[{"svg":"<g@{line}/>","ghost":["line"],
        "fx":[{"t":"scan","on":["line"]}]}]"##,
    );
    let look = icon.look(Variant::Outline, 2.0);
    assert!(look.svg(&ink()).contains(r#"opacity="0""#));
    assert!(!look.svg_at(200.0, &ink()).contains(r#"opacity="0""#));
}

/// The ids an icon's elements have, and those they refer to.
fn ids(svg: &str) -> (BTreeSet<&str>, BTreeSet<&str>) {
    let after = |start, end| {
        svg.split(start)
            .skip(1)
            .filter_map(move |rest: &str| rest.split(end).next())
            .collect()
    };
    (after(" id=\"", '"'), after("url(#", ')'))
}

#[test]
fn every_id_takes_the_prefix() {
    let plain = paint([0; 3]);
    let prefixed = Paint {
        ids: "__".into(),
        ..plain.clone()
    };
    let check = |name: &str, plain: String, prefixed: String| {
        let (had, _) = ids(&plain);
        let (has, used) = ids(&prefixed);
        let expected: BTreeSet<_> = had.iter().map(|id| format!("__{id}")).collect();
        assert!(has.iter().eq(expected.iter()), "{name}: {has:?}");
        assert!(used.is_subset(&has), "{name}: {used:?} of {has:?}");
        assert_eq!(prefixed.replace("__", ""), plain, "{name}");
        had.len()
    };
    let (mut masked, mut scanned) = (0, 0);
    for (name, icon) in ALL {
        for scene in &icon().scenes {
            let look = Look { scene, width: 2.0 };
            masked += check(name, look.svg(&plain), look.svg(&prefixed));
            let moving = look.svg_at(150.0, &prefixed);
            scanned += usize::from(moving.contains("url(#__scan)"));
            check(name, look.svg_at(150.0, &plain), moving);
        }
    }
    for (name, icon) in crate::duotone::ALL {
        masked += check(name, icon().svg(&plain), icon().svg(&prefixed));
    }
    assert!(masked > 0 && scanned > 0);
}

#[test]
fn bending_a_path_scales_its_points_and_turns_its_arcs() {
    let markup = Markup::parse(r#"@[leaf]M6 4h4A2 3 0 0 1 18 9l-1.5.5""#).expect("markup");
    let layers = Layers::from([(
        "leaf".to_string(),
        Pose {
            bend_x: -0.5,
            ..Pose::default()
        },
    )]);
    let svg = markup.write(&layers, &ink(), 2.0);
    assert_eq!(svg, r#"M15 4h-2A1 3 0 0 0 9 9l0.75 0.5""#);
}

#[test]
fn a_definition_the_runtime_cannot_play_is_refused() {
    for json in [
        "[]",
        r#"[{"svg":"@what"}]"#,
        r#"[{"svg":"","fx":[{"t":"spin"}]}]"#,
        r#"[{"svg":"","fx":[{"t":"turn","on":["a","b"],"at":[90]}]}]"#,
        r#"[{"svg":"","fx":[{"t":"keys","on":[]}]}]"#,
    ] {
        assert!(Icon::from_json(json).is_err(), "{json}");
    }
}

#[test]
fn a_motion_plays_to_its_end_after_the_hover_is_over() {
    let icon = icon(LID);
    let look = icon.look(Variant::Outline, 2.0);
    let mut player = Player::default();
    assert_eq!(player.position(look, 0.0), None);
    player.hover(look, true, 1000.0);
    player.hover(look, false, 1100.0);
    assert_eq!(player.position(look, 1200.0), Some(200.0));
    assert_eq!(player.position(look, 1000.0 + look.span()), None);
    player.hover(look, true, 5000.0);
    assert_eq!(player.position(look, 5010.0), Some(10.0));
    player.reset();
    assert_eq!(player.position(look, 5010.0), None);
}

#[test]
fn a_loop_finishes_its_cycle() {
    let icon = icon(r#"[{"svg":"","fx":[{"t":"variable","on":["a","b"]}]}]"#);
    let look = icon.look(Variant::Outline, 2.0);
    assert_eq!((look.span(), look.loops()), (900.0, true));
    let mut player = Player::default();
    player.hover(look, true, 0.0);
    assert_eq!(player.position(look, 2000.0), Some(2000.0));
    player.hover(look, false, 2000.0);
    assert_eq!(player.position(look, 2699.0), Some(2699.0));
    assert_eq!(player.position(look, 2700.0), None);
    player.hover(look, true, 2650.0);
    assert_eq!(player.position(look, 3000.0), Some(3000.0));
}

#[derive(Deserialize)]
struct Recording {
    span: f64,
    loops: bool,
    frames: Vec<Frame>,
}

#[test]
fn every_frame_matches_the_web() {
    let Some(recordings) =
        read::<BTreeMap<String, BTreeMap<String, Recording>>>("line-motion-reference.json")
    else {
        return;
    };
    let icons = BTreeMap::from(ALL);
    assert_eq!(recordings.len(), icons.len());

    let mut failures = Vec::new();
    let mut compared = 0;
    for (name, recording) in &recordings {
        let icon = icons[name.as_str()]();
        for (variant, recording) in recording {
            let drawn = match variant.as_str() {
                "fill" => Variant::Fill,
                _ => Variant::Outline,
            };
            let look = icon.look(drawn, 2.0);
            if (look.span(), look.loops()) != (recording.span, recording.loops) {
                failures.push(format!("{name} {variant}: lasts {}", look.span()));
                continue;
            }
            for frame in &recording.frames {
                compared += 1;
                for difference in differences(&look.svg_at(frame.t, &ink()), &frame.layers) {
                    failures.push(format!("{name} {variant} t={} {difference}", frame.t));
                }
            }
        }
    }
    println!("{compared} frames of {} icons", recordings.len());
    report(&failures);
}

#[derive(Deserialize)]
struct Strokes {
    w: Vec<f64>,
    c: Vec<String>,
}

fn values(svg: &str, attributes: &[&str]) -> BTreeSet<String> {
    attributes
        .iter()
        .flat_map(|attribute| {
            let start = format!(" {attribute}=\"");
            svg.split(&start).skip(1).collect::<Vec<_>>()
        })
        .filter_map(|rest| rest.split('"').next().map(str::to_string))
        .collect()
}

#[test]
fn stroke_widths_and_colours_match_the_web() {
    let Some(recordings) =
        read::<BTreeMap<String, BTreeMap<String, Strokes>>>("line-width-reference.json")
    else {
        return;
    };
    let paint = Paint {
        ink: "#000001".into(),
        light: "#000002".into(),
        fill: "#000003".into(),
        badge: "#000004".into(),
        ids: String::new(),
    };
    let mut failures = Vec::new();
    for (name, icon) in ALL {
        for (look, web) in &recordings[name] {
            let (variant, width) = look.split_once('@').expect("variant@width");
            let variant = Variant::named(variant).expect("variant");
            let svg = icon()
                .look(variant, width.parse().expect("width"))
                .svg(&paint);
            let widths: BTreeSet<_> = web.w.iter().map(f64::to_string).collect();
            let colours: BTreeSet<_> = web.c.iter().cloned().collect();
            let mut ours = values(&svg, &["fill", "stroke"]);
            ours.retain(|colour| colour.len() == 7 && colour.starts_with('#'));
            if values(&svg, &["stroke-width"]) != widths || ours != colours {
                failures.push(format!("{name} {look}: web {widths:?} {colours:?}"));
            }
        }
    }
    report(&failures);
}

#[test]
fn a_badge_can_take_the_colour_of_what_it_means() {
    let tones = ALL.iter().filter_map(|(_, icon)| icon().tone()).count();
    assert!(tones > 0);
    let mut paint = paint([0x5A, 0x76, 0xF2]);
    assert_eq!((&*paint.light, &*paint.fill), ("#BAC5FA", "#DEE4FC"));
    let icon = folder_plus();
    paint.badge = icon.tone().expect("a plus has a tone").into();
    let svg = icon.look(Variant::Outline, 2.0).svg(&paint);
    assert!(svg.contains(&paint.badge) && svg.contains("#5A76F2"));
}
