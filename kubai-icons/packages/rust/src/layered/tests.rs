use std::collections::BTreeMap;

use super::*;
use crate::reference::{read, report};

/// A lid that opens 10 units one way on the way in and the other way on the way
/// back, drawn with another shape once it is open. `x` is in both drawings.
const LID: &str = r##"{"d":[
    {"s":"<g transform=\"translate($0 0)\"><path d=\"M0 0H$1\" fill=\"{c5393FF}\"/></g>","of":[0,1],"at":[[0],[1]]},
    {"s":"<g transform=\"translate($0 0)\"><circle r=\"3\" fill=\"{w}\"/></g>","of":[0],"at":[[0],null]}],
    "t":[[0,0,[[0,0,0,4],[0.5,0,8,4],[0.6,1,8],[1,1,10]]],[0,1,[[0,0,0,4],[0.5,0,-8,4],[0.6,1,-8],[1,1,10]]]]}"##;

fn icon(json: &str) -> Icon {
    Icon::from_json(json).expect("icon")
}

fn blue() -> Paint {
    paint([0x53, 0x93, 0xFF])
}

#[test]
fn an_icon_holds_its_pose_until_the_hover_is_over() {
    let icon = icon(LID);
    let rest = icon.svg(&blue());
    assert!(rest.contains(r#"viewBox="-2.5 -5.5 36 36""#));
    assert!(rest.contains(r##"translate(0 0)"><path d="M0 0H4" fill="#5393FF""##));
    let held = icon.svg_at(icon.span(), &blue());
    assert!(held.contains("translate(10 0)") && held.contains("<circle"));

    let mut player = Player::default();
    assert_eq!(player.frame(&icon, 0.0, &blue()), (rest.clone(), false));
    player.hover(&icon, true, 100.0);
    assert_eq!(player.frame(&icon, 100.0, &blue()), (rest.clone(), true));
    assert_eq!(player.frame(&icon, 9000.0, &blue()), (held.clone(), false));
    player.hover(&icon, false, 9000.0);
    assert_eq!(player.frame(&icon, 9000.0, &blue()), (held, true));
    assert_eq!(player.frame(&icon, 9460.0, &blue()), (rest, false));
}

#[test]
fn less_motion_goes_straight_to_the_pose() {
    let icon = icon(LID);
    let mut player = Player::default();
    player.hover(&icon, true, 0.0);
    player.jump(true);
    let held = icon.svg_at(icon.span(), &blue());
    assert_eq!(player.frame(&icon, 0.0, &blue()), (held, false));
    player.jump(false);
    let rest = icon.svg(&blue());
    assert_eq!(player.frame(&icon, 0.0, &blue()), (rest, false));
}

#[test]
fn an_icon_that_the_runtime_cannot_draw_is_refused() {
    for json in [
        r#"{"d":[],"t":[]}"#,
        r#"{"d":[{"s":""}],"t":[]}"#,
        r#"{"d":[{"s":""}],"t":[[0,0,[[0,0]]]]}"#,
        r#"{"d":[{"s":""}],"t":[[0,0,[[0,0],[1,1]]]]}"#,
        r#"{"d":[{"s":"$1"}],"t":[[0,0,[[0,0,5],[1,0,5]]]]}"#,
        r#"{"d":[{"s":"{what}"}],"t":[[0,0,[[0,0],[1,0]]]]}"#,
        r#"{"d":[{"s":"$0","of":[1],"at":[[0]]}],"t":[[0,0,[[0,0,5],[1,0,5]]]]}"#,
    ] {
        assert!(Icon::from_json(json).is_err(), "{json}");
    }
}

/// Checked against `renderSVG()` of `packages/core/src/render.js`.
#[test]
fn the_colours_are_those_of_the_web() {
    let icon = icon(
        r#"{"d":[{"s":"{c93BBFF} {e2F6FE0} {bCCDFFF33363D} {w} {pc4389FF}"}],"t":[[0,0,[[0,0],[1,0]]]]}"#,
    );
    let orange = paint([0xF5, 0x9E, 0x0B]);
    assert_eq!(
        icon.elements(&orange),
        "#F9C266 #C26909 #C3C3C5 #FFFFFF #DE8F0A"
    );
    let soft = Paint {
        variant: Variant::Soft,
        badge: Some([0x22, 0xC5, 0x5E]),
        ..orange
    };
    assert_eq!(
        icon.elements(&soft),
        "#F9C875 #A35907 #BDEECF #A35907 #F6E2C1"
    );
}

#[test]
fn every_id_takes_the_prefix() {
    let prefixed = Paint {
        ids: "__".into(),
        ..blue()
    };
    for (name, icon) in ALL {
        let (plain, with) = (icon().svg(&blue()), icon().svg(&prefixed));
        let count = |svg: &str, text| svg.matches(text).count();
        assert_eq!(count(&with, " id=\""), count(&with, " id=\"__"), "{name}");
        assert_eq!(count(&with, "url(#"), count(&with, "url(#__"), "{name}");
        assert_eq!(with.replace("__", ""), plain, "{name}");
    }
}

#[test]
fn every_icon_carries_on_from_where_it_is() {
    for (name, icon) in ALL {
        let (icon, mut player, mut now) = (icon(), Player::default(), 0.0);
        for (wait, on) in [(0.0, true), (90.0, false), (60.0, true), (200.0, false)] {
            now += wait;
            let before = player.pose(icon, now);
            player.hover(icon, on, now);
            let after = player.pose(icon, now);
            if before.drawing == after.drawing {
                let mut pairs = before.values.iter().zip(&after.values);
                assert!(pairs.all(|(a, b)| (a - b).abs() < 1e-6), "{name} at {now}");
            }
        }
    }
}

/// What the web had on screen: the frame and every number of the drawing.
type Frames = Vec<(u32, Vec<f64>)>;
/// Every number of a drawing: its value or, without one, its slot, and how far
/// it can move a shape.
type Numbers = Vec<(Option<f64>, usize, f64)>;

#[derive(Deserialize)]
struct Recordings {
    /// How long a frame takes.
    frame: f64,
    events: BTreeMap<String, Vec<(u32, String, bool)>>,
    icons: BTreeMap<String, BTreeMap<String, Frames>>,
}

/// The furthest a number of `pose` is from the web's, or infinity for another
/// drawing.
fn off(pose: &Pose, numbers: &[Numbers], web: &[f64]) -> f64 {
    let numbers = &numbers[pose.drawing];
    if numbers.len() != web.len() {
        return f64::INFINITY;
    }
    let off = |((still, slot, reach), web): (&(Option<f64>, usize, f64), &f64)| {
        (still.unwrap_or_else(|| pose.values[*slot]) - web).abs() * reach
    };
    numbers.iter().zip(web).map(off).fold(0.0, f64::max)
}

#[test]
fn every_frame_matches_the_web() {
    let Some(web) = read::<Recordings>("layered-numbers-reference.json") else {
        return;
    };
    let numbers: BTreeMap<String, Vec<Numbers>> = read("layered-numbers.json").expect("numbers");
    assert_eq!(web.icons.len(), ALL.len());
    // These swap one shape for another that looks much the same, so when they
    // do cannot be told from their numbers.
    let swapping = ["backpack", "basketball", "cooler", "first-aid", "playlist"];
    let (mut failures, mut compared) = (Vec::new(), 0);
    for (name, icon) in ALL {
        if swapping.iter().any(|swaps| name.starts_with(swaps)) {
            continue;
        }
        let icon = icon();
        for (scenario, frames) in &web.icons[name] {
            let mut player = Player::default();
            let mut events = web.events[scenario].iter().peekable();
            for (frame, on_screen) in frames {
                while let Some((at, kind, on)) = events.next_if(|(at, ..)| at < frame) {
                    let now = f64::from(*at) * web.frame;
                    match kind.as_str() {
                        "hover" => player.hover(icon, *on, now),
                        _ => player.select(icon, *on, now),
                    }
                }
                // Where an icon changes shape at once, it may do so a
                // keyframe's distance early or late.
                let now = f64::from(*frame) * web.frame;
                let off = [0.0, -5.0, 5.0]
                    .map(|late| {
                        let pose = player.pose(icon, (now + late).max(0.0));
                        off(&pose, &numbers[name], on_screen)
                    })
                    .into_iter()
                    .reduce(|least, off| if least > 0.1 { least.min(off) } else { least })
                    .expect("three times");
                compared += 1;
                if off > 0.25 {
                    failures.push(format!("{name} {scenario} frame {frame}: off by {off:.3}"));
                }
            }
        }
    }
    println!("{compared} frames of {} icons", ALL.len());
    report(&failures);
}
