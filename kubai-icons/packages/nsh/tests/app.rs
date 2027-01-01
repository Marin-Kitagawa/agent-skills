//! The components in an app, on NSH's engine without a window.

use std::sync::{Arc, Mutex};
use std::time::Duration;

use kubai_icons_nsh::{
    LayeredVariant, LineVariant, duotone, duotone_icon, layered, layered_icon, line, line_icon,
};
use nsh_core::MountItem;
use nsh_core::canvas::Drawing;
use nsh_core::platform::{Environment, Idiom, Os};
use nsh_core::prelude::*;
use nsh_core::time::Clock;
use nsh_engine::EngineConfig;
use nsh_testing::{Headless, windowed_root};

type Drawings = Arc<Mutex<Vec<Arc<Drawing>>>>;

fn start<C: Component>() -> (Headless, Drawings)
where
    C::Props: Default,
{
    open(EngineConfig::new(windowed_root::<C>()))
}

/// Starts an app on a desktop, whose clock the test moves, and keeps what it
/// draws from after its first frame on.
fn open(config: EngineConfig) -> (Headless, Drawings) {
    let mut app = Headless::start(EngineConfig {
        clock: Clock::manual(std::time::SystemTime::UNIX_EPOCH),
        environment: Environment {
            os: Os::MacOs,
            idiom: Idiom::Desktop,
            ..config.environment
        },
        ..config
    })
    .unwrap();
    app.first_render().unwrap();
    app.run_for(Duration::from_millis(100)).unwrap();
    let drawings = Drawings::default();
    let kept = drawings.clone();
    app.observe(move |_, batch| {
        for item in &batch.items {
            if let MountItem::Canvas { drawing, .. } = item {
                kept.lock().unwrap().push(drawing.clone());
            }
        }
    });
    (app, drawings)
}

fn taken(drawings: &Drawings) -> Vec<Arc<Drawing>> {
    std::mem::take(&mut drawings.lock().unwrap())
}

const SECOND: Duration = Duration::from_secs(1);

#[component]
fn Line() -> impl IntoElement {
    view()
        .child(text("Away"))
        .child(line_icon().icon(line::trash()).label("Delete").size(20.0))
}

#[test]
fn a_line_icon_moves_while_hovered_and_asks_for_no_frames_at_rest() {
    let (mut app, drawings) = start::<Line>();
    app.run_for(SECOND).unwrap();
    assert_eq!(taken(&drawings).len(), 0, "at rest");

    app.hover("Delete").unwrap();
    app.run_for(SECOND * 5).unwrap();
    assert!(taken(&drawings).len() > 10, "hovered");

    app.hover("Away").unwrap();
    app.run_for(SECOND * 5).unwrap();
    taken(&drawings);
    app.run_for(SECOND).unwrap();
    assert_eq!(taken(&drawings).len(), 0, "at rest again");
}

#[component]
fn Poses() -> impl IntoElement {
    view()
        .child(text("Away"))
        .child(duotone_icon().icon(duotone::trash()).label("Two-tone"))
        .child(layered_icon().icon(layered::trash()).label("Layered"))
}

#[test]
fn the_other_styles_go_to_their_pose_and_back() {
    for name in ["Two-tone", "Layered"] {
        let (mut app, drawings) = start::<Poses>();
        app.hover(name).unwrap();
        app.run_for(SECOND * 5).unwrap();
        let there = taken(&drawings);
        assert!(there.len() > 5, "{name} moves");
        app.run_for(SECOND).unwrap();
        assert_eq!(taken(&drawings).len(), 0, "{name} holds its pose");
        app.hover("Away").unwrap();
        app.run_for(SECOND * 5).unwrap();
        let back = taken(&drawings);
        assert!(back.len() > 5, "{name} moves back");
        assert_ne!(there.last(), back.last(), "{name}");
    }
}

/// Moves the mouse off `name` between two frames, three times.
fn passes_over(name: &str, (mut app, drawings): (Headless, Drawings)) {
    // Else each step plays the motion to its end.
    app.pause_clock().unwrap();
    for pass in 1..=3 {
        app.hover(name).unwrap();
        app.run_for(Duration::from_millis(100)).unwrap();
        assert!(!taken(&drawings).is_empty(), "{name} moves, pass {pass}");
        // Time goes on, but the frame the icon asked for has not come yet.
        let clock = app.clock();
        clock.advance_to(clock.now() + Duration::from_millis(5));
        app.hover("Away").unwrap();
        app.run_for(SECOND * 5).unwrap();
        let count = taken(&drawings).len();
        assert!(count > 5, "{name} moves on, pass {pass}: {count}");
        app.run_for(SECOND).unwrap();
        assert_eq!(taken(&drawings).len(), 0, "{name} at rest, pass {pass}");
    }
}

#[test]
fn a_line_icon_moves_on_when_the_hover_ends_between_two_frames() {
    passes_over("Delete", start::<Line>());
}

#[test]
fn the_other_styles_move_back_when_the_hover_ends_between_two_frames() {
    passes_over("Two-tone", start::<Poses>());
    passes_over("Layered", start::<Poses>());
}

#[test]
fn less_motion_goes_to_the_pose_at_once() {
    let (mut app, drawings) = start::<Poses>();
    app.set_environment("less motion", |to| to.reduce_motion = true)
        .unwrap();
    app.run_for(SECOND).unwrap();
    taken(&drawings);
    app.hover("Two-tone").unwrap();
    app.run_for(SECOND * 5).unwrap();
    assert_eq!(taken(&drawings).len(), 1);

    let (mut app, drawings) = start::<Line>();
    app.set_environment("less motion", |to| to.reduce_motion = true)
        .unwrap();
    app.run_for(SECOND).unwrap();
    taken(&drawings);
    app.hover("Delete").unwrap();
    app.run_for(SECOND * 5).unwrap();
    assert_eq!(taken(&drawings).len(), 0);
}

#[component]
fn Controlled() -> impl IntoElement {
    let hovered = signal(false);
    let saved = signal(false);
    let icon = signal(false);
    view()
        .child(
            view()
                .on_mouse_enter(move |_: &MouseEvent| hovered.set(true))
                .on_mouse_leave(move |_: &MouseEvent| hovered.set(false))
                .child(text("Row"))
                .child(
                    line_icon()
                        .icon(line::bell())
                        .hover(move || Some(hovered.get())),
                ),
        )
        .child(text("Save").on_press(move || saved.set(true)))
        .child(layered_icon().icon(layered::bookmark()).active(saved))
        .child(text("Swap").on_press(move || icon.set(true)))
        .child(line_icon().icon(move || {
            if icon.get() {
                line::check()
            } else {
                line::copy()
            }
        }))
}

#[test]
fn the_app_plays_the_motion_and_changes_the_icon() {
    let (mut app, drawings) = start::<Controlled>();
    app.hover("Row").unwrap();
    app.run_for(SECOND).unwrap();
    assert!(taken(&drawings).len() > 10, "hovering the row");
    app.hover("Swap").unwrap();
    app.run_for(SECOND * 5).unwrap();
    taken(&drawings);

    app.press("Save").unwrap();
    app.run_for(SECOND * 3).unwrap();
    assert!(taken(&drawings).len() > 5, "turned on");

    app.press("Swap").unwrap();
    app.run_for(SECOND).unwrap();
    assert_eq!(taken(&drawings).len(), 1, "another icon");
}

#[component]
fn Decorative() -> impl IntoElement {
    view()
        .child(line_icon().icon(line::heart()))
        .child(line_icon().icon(line::trash()).label("Delete"))
}

#[test]
fn screen_readers_hear_an_icon_that_has_a_label() {
    let (app, _) = start::<Decorative>();
    let mut found = Vec::new();
    let mut nodes = vec![app.screen().accessibility(None).unwrap().unwrap()];
    while let Some(node) = nodes.pop() {
        if node.role == Some(AccessibilityRole::Image) {
            found.push(node.label.unwrap_or_default());
        }
        nodes.extend(node.children);
    }
    assert_eq!(found, ["Delete"]);
}

#[component]
fn Nothing() -> impl IntoElement {
    view()
        .child(line_icon())
        .child(duotone_icon())
        .child(layered_icon())
}

#[test]
fn a_component_without_an_icon_is_empty() {
    let (mut app, _) = start::<Nothing>();
    app.run_for(SECOND).unwrap();
}

/// The same components in TSX, with the icons of `tsx/`.
#[test]
fn an_app_in_tsx() {
    let sets = || vec![kubai_icons_nsh::registry()];
    let bundle = nsh_testing::compile_tsx("tests/tsx/app.tsx", &sets()).unwrap();
    let (mut app, drawings) = open(EngineConfig {
        ui_sets: sets(),
        ..EngineConfig::new(bundle)
    });
    for name in ["Line", "Two-tone", "Layered", "Saved"] {
        assert!(app.screen().matches(name).unwrap(), "{name}");
    }
    app.hover("Row").unwrap();
    app.run_for(SECOND).unwrap();
    assert!(taken(&drawings).len() > 10, "hovering the row");
    app.hover("Two-tone").unwrap();
    app.run_for(SECOND * 5).unwrap();
    assert!(taken(&drawings).len() > 10, "hovering the icon");
    app.press("Save").unwrap();
    app.run_for(SECOND).unwrap();
    assert!(taken(&drawings).len() > 5, "turned on");
    app.press("Close").unwrap();
    app.run_for(SECOND).unwrap();
    assert!(!taken(&drawings).is_empty(), "another icon");
}

/// Written as the website writes an icon's code.
#[component]
fn Styled() -> impl IntoElement {
    view()
        .child(
            line_icon()
                .icon(line::trash())
                .size(32.0)
                .stroke_width(1.5)
                .variant(LineVariant::LineDuo)
                .color(Some(Hsla::from(rgb(0x22C55E)))),
        )
        .child(
            duotone_icon()
                .icon(duotone::trash())
                .size(32.0)
                .color(Some(Hsla::from(rgb(0x22C55E)))),
        )
        .child(
            layered_icon()
                .icon(layered::folder_plus())
                .size(32.0)
                .variant(LayeredVariant::Soft)
                .color(Some(Hsla::from(rgb(0x22C55E))))
                .semantic_badge(true),
        )
}

#[test]
fn icons_take_a_colour_and_a_variant() {
    let (mut app, _) = start::<Styled>();
    app.run_for(SECOND).unwrap();
}
