//! The motion vocabulary: a port of `EFFECTS` in the web runtime's
//! `line-motion.js`. Times are milliseconds, distances are icon units.

use std::f64::consts::{PI, TAU};

use serde::Deserialize;

use crate::data::Track;
use crate::pose::Pose;

#[derive(Debug, Clone, Copy, PartialEq, Eq, Deserialize)]
#[serde(rename_all = "lowercase")]
enum Kind {
    Bounce,
    Beat,
    Wiggle,
    Shake,
    Rotate,
    Flip,
    Orbit,
    Draw,
    Variable,
    From,
    Keys,
    Turn,
    Leaf,
    Scan,
}

#[derive(Debug, Clone, Deserialize)]
#[serde(untagged)]
enum Target {
    Layer(String),
    Together(Vec<String>),
}

#[derive(Debug, Clone, Deserialize)]
#[serde(untagged)]
enum Targets {
    One(String),
    Many(Vec<Target>),
}

/// The fields every effect takes from its definition. Which ones an effect
/// reads, and what it takes for one left out, is in [`Effect::pose`].
#[derive(Debug, Clone, Deserialize)]
pub(crate) struct Effect {
    t: Kind,
    on: Option<Targets>,
    /// Each target in its own time, `stagger` apart.
    #[serde(default)]
    by: bool,
    o: Option<[f64; 2]>,
    stagger: Option<f64>,
    delay: Option<f64>,
    ms: Option<f64>,

    x: Option<Track>,
    y: Option<Track>,
    r: Option<Track>,
    s: Option<Track>,
    sx: Option<Track>,
    sy: Option<Track>,
    gx: Option<Track>,
    gy: Option<Track>,
    a: Option<Track>,

    amp: Option<f64>,
    deg: Option<f64>,
    dip: Option<f64>,
    dir: Option<String>,
    hz: Option<f64>,
    z: Option<f64>,
    turns: Option<f64>,
    #[serde(rename = "R")]
    radius: Option<f64>,
    step: Option<f64>,
    mode: Option<String>,
    #[serde(default)]
    ghost: bool,
    at: Option<Vec<f64>>,
    edge: Option<[f64; 2]>,
    axis: Option<String>,
    hold: Option<f64>,
    x0: Option<f64>,
    x1: Option<f64>,
    y0: Option<f64>,
    y1: Option<f64>,
}

impl Effect {
    /// Refuses a definition [`Effect::pose`] could not answer for.
    pub(crate) fn check(&self) -> Result<(), String> {
        if self.groups().is_empty() {
            return Err("an effect moves nothing".into());
        }
        if self.t == Kind::Turn {
            let starts = self.at.as_ref().map_or(0, Vec::len);
            if starts < self.groups().len() {
                return Err("a turn needs a start for each of its layers".into());
            }
        }
        if self.span() <= 0.0 {
            return Err("an effect takes no time".into());
        }
        Ok(())
    }

    /// The layers that move alike, one list for each index [`Effect::pose`]
    /// is asked for.
    pub(crate) fn groups(&self) -> Vec<Vec<&str>> {
        let targets = match &self.on {
            None => return vec![vec!["all"]],
            Some(Targets::One(layer)) => return vec![vec![layer]],
            Some(Targets::Many(targets)) => targets,
        };
        let groups: Vec<Vec<&str>> = targets
            .iter()
            .map(|target| match target {
                Target::Layer(layer) => vec![layer.as_str()],
                Target::Together(layers) => layers.iter().map(String::as_str).collect(),
            })
            .collect();
        let apart = self.by
            || matches!(
                self.t,
                Kind::Draw | Kind::Variable | Kind::Turn | Kind::Leaf | Kind::Scan
            );
        if apart || groups.is_empty() {
            groups
        } else {
            vec![groups.concat()]
        }
    }

    pub(crate) fn origin(&self) -> Option<[f64; 2]> {
        self.o
    }

    pub(crate) fn loops(&self) -> bool {
        matches!(self.t, Kind::Variable | Kind::Turn)
    }

    pub(crate) fn span(&self) -> f64 {
        let count = self.groups().len() as f64;
        let staggered = |default: f64| {
            if self.by {
                (count - 1.0) * self.stagger.unwrap_or(default)
            } else {
                0.0
            }
        };
        let delay = self.delay.unwrap_or(0.0);
        match self.t {
            Kind::Bounce => 720.0 + staggered(90.0),
            Kind::Beat => 760.0,
            Kind::Wiggle => 1000.0 + delay,
            Kind::Shake => self.ms.unwrap_or(520.0),
            Kind::Rotate if self.long_turn() => 1050.0,
            Kind::Rotate => 820.0,
            Kind::Flip => 820.0 * self.turns.unwrap_or(1.0),
            Kind::Orbit => 700.0 * self.turns.unwrap_or(1.0),
            Kind::Draw => 420.0 + (count - 1.0) * self.stagger.unwrap_or(150.0),
            Kind::Variable => 580.0 + count * self.step.unwrap_or(160.0),
            Kind::From => 760.0 + delay + staggered(80.0),
            Kind::Keys => {
                let settle = if self.by && self.ms.is_none() {
                    490.0
                } else {
                    420.0
                };
                self.keys_span() + settle
            }
            Kind::Turn => self.ms.unwrap_or(1100.0),
            Kind::Leaf => self.ms.unwrap_or(560.0) + (count - 1.0) * self.stagger.unwrap_or(200.0),
            Kind::Scan => 2.0 * self.ms.unwrap_or(460.0) + self.hold.unwrap_or(200.0) + 120.0,
        }
    }

    fn long_turn(&self) -> bool {
        self.deg.unwrap_or(360.0).abs() >= 180.0
    }

    /// How long a `keys` effect takes to its last key, before it settles.
    fn keys_span(&self) -> f64 {
        let longest = [
            &self.x, &self.y, &self.r, &self.s, &self.sx, &self.sy, &self.gx, &self.gy, &self.a,
        ]
        .into_iter()
        .flatten()
        .map(|track| track.values().len())
        .fold(1, usize::max);
        self.ms.unwrap_or(190.0 + 150.0 * (longest as f64 - 1.0))
    }

    /// The pose `t` milliseconds in of target `index` of `count`.
    pub(crate) fn pose(&self, t: f64, index: usize, count: usize) -> Pose {
        let mut pose = Pose::default();
        let index = index as f64;
        let late = |default: f64| {
            if self.by {
                index * self.stagger.unwrap_or(default)
            } else {
                0.0
            }
        };
        match self.t {
            Kind::Bounce => {
                let u = (t - late(90.0)) / 1000.0;
                let mut lift = kick(u - 0.07, 1.9, 0.45);
                if self.dir.as_deref() != Some("down") {
                    lift = -lift.max(-0.35);
                }
                let crouch = if u > 0.0 && u < 0.07 {
                    (PI * u / 0.07).sin()
                } else {
                    0.0
                };
                pose.y = self.amp.unwrap_or(1.6) * lift;
                pose.scale_y = 1.0 - 0.07 * crouch + 0.03 * kick(u - 0.07, 3.8, 0.5).max(-0.6);
                pose.scale_x = 1.0 + 0.04 * crouch;
            }
            Kind::Beat => {
                let beat = |from: f64| (PI * unit((t - from) / 200.0)).sin().powi(2);
                pose.scale = 1.0
                    + self.amp.unwrap_or(0.12) * (beat(0.0) + 0.7 * beat(240.0))
                    + 0.015 * kick((t - 420.0) / 1000.0, 3.0, 0.5).max(0.0);
            }
            Kind::Wiggle => {
                let u = ((t - self.delay.unwrap_or(0.0)) / 1000.0).max(0.0);
                pose.rotate = self.deg.unwrap_or(10.0)
                    * (-u * 3.6).exp()
                    * unit(u / 0.05)
                    * (TAU * self.hz.unwrap_or(3.0) * u).sin();
            }
            Kind::Shake => {
                let u = t / self.span();
                pose.x = self.x_or(0.7) * (TAU * 7.0 * u).sin() * (PI * unit(u)).sin();
            }
            Kind::Rotate => {
                let (hz, damping) = if self.long_turn() {
                    (1.25, 0.62)
                } else {
                    (1.9, 0.5)
                };
                pose.rotate = self.deg.unwrap_or(360.0) * (1.0 - release(t / 1000.0, hz, damping));
                pose.scale = 1.0
                    - self.dip.unwrap_or(0.0) * unit(t / 50.0) * unit((self.span() - t) / 260.0);
            }
            Kind::Flip => {
                let turns = self.turns.unwrap_or(1.0);
                pose.scale_x = (TAU * turns * smooth(t / self.span())).cos();
            }
            Kind::Orbit => {
                let turns = self.turns.unwrap_or(1.0);
                let angle = TAU * turns * smooth(t / self.span());
                let radius = self.radius.unwrap_or(0.9);
                pose.x = radius * angle.sin();
                pose.y = radius * (angle.cos() - 1.0) * 0.9;
            }
            Kind::Draw => {
                let from = index * self.stagger.unwrap_or(150.0);
                pose.drawn = Some(ease_out((t - from) / 380.0));
            }
            Kind::Variable => pose.alpha = Some(self.lit(t, index)),
            Kind::From => {
                let u = (t - late(80.0) - self.delay.unwrap_or(0.0)) / 1000.0;
                let left = release(u, self.hz.unwrap_or(2.2), self.z.unwrap_or(0.55));
                self.each_track(&mut pose, |rest, track| rest + (track[0] - rest) * left);
                if let Some(from) = self.a.as_ref().and_then(|a| a.values().first()) {
                    pose.alpha = Some(from + (1.0 - from) * ease_out(u / 0.18));
                }
            }
            Kind::Keys => {
                let t = t - late(70.0);
                let go = self.keys_span();
                self.each_track(&mut pose, |rest, track| {
                    if t < go {
                        along(rest, track, t / go)
                    } else {
                        let last = track[track.len() - 1];
                        rest + (last - rest) * release((t - go) / 1000.0, 2.2, 0.55)
                    }
                });
                if let Some(track) = self.a.as_ref().map(Track::values).filter(|a| !a.is_empty()) {
                    let rest = if self.ghost { 0.0 } else { 1.0 };
                    pose.alpha = Some(if t < go {
                        along(rest, track, t / go)
                    } else {
                        let last = track[track.len() - 1];
                        last + (rest - last) * ease_out((t - go) / 252.0)
                    });
                }
            }
            Kind::Turn => {
                let start = self.at.as_ref().map_or(90.0, |at| at[index as usize]);
                let span = self.span();
                let angle = start + self.step.unwrap_or(0.0) * (t % span) / span;
                pose.bend_x = angle.to_radians().sin() / start.to_radians().sin();
                let [from, to] = self.edge.unwrap_or([70.0, 90.0]);
                let away = ((angle + 540.0) % 360.0 - 180.0).abs();
                pose.alpha = Some(1.0 - unit((away - from) / (to - from)));
            }
            Kind::Leaf => {
                let from = index * self.stagger.unwrap_or(200.0);
                let u = (t - from) / self.ms.unwrap_or(560.0);
                let turning = u > 0.0 && u < 1.0;
                pose.alpha = Some(if turning { 1.0 } else { 0.0 });
                if turning {
                    let width = (PI * smooth(u)).cos();
                    if self.vertical() {
                        pose.bend_y = width;
                    } else {
                        pose.bend_x = width;
                    }
                }
            }
            Kind::Scan => self.scan(&mut pose, t, index > 0.0),
        }
        debug_assert!(count > index as usize);
        pose
    }

    fn vertical(&self) -> bool {
        self.axis.as_deref() == Some("y")
    }

    fn x_or(&self, default: f64) -> f64 {
        self.x
            .as_ref()
            .and_then(|x| x.values().first().copied())
            .unwrap_or(default)
    }

    /// How lit the bar at `index` is, `t` into a `variable` cycle.
    fn lit(&self, t: f64, index: f64) -> f64 {
        let step = self.step.unwrap_or(160.0);
        let span = self.span();
        let t = t % span;
        if t < 120.0 {
            return 1.0 - 0.75 * t / 120.0;
        }
        let on = t - 120.0 - index * step;
        let mut lit = unit(on / 120.0);
        if self.mode.as_deref() == Some("iterative") {
            if on >= step * 1.5 {
                lit = 1.0 - unit((on - step * 1.5) / 120.0);
            }
            lit = lit.max(unit((t - span + 140.0) / 120.0));
        }
        0.25 + 0.75 * lit
    }

    /// A line that sweeps across and back, and what it uncovers behind it.
    fn scan(&self, pose: &mut Pose, t: f64, uncovered: bool) {
        let sweep = self.ms.unwrap_or(460.0);
        let hold = self.hold.unwrap_or(200.0);
        let (near, far) = if self.vertical() {
            (self.y0.unwrap_or(3.0), self.y1.unwrap_or(21.0))
        } else {
            (self.x0.unwrap_or(3.0), self.x1.unwrap_or(21.0))
        };
        let back = t - sweep - hold;
        let (at, alpha) = if back >= 0.0 {
            (
                near + (far - near) * smooth(back / sweep),
                unit(back / 90.0) * (1.0 - unit((back - sweep) / 120.0)),
            )
        } else {
            (
                far + (near - far) * smooth(t / sweep),
                unit(t / 60.0) * (1.0 - unit((t - sweep + 90.0) / 90.0)),
            )
        };
        match (uncovered, self.vertical()) {
            (true, true) => pose.clip_y = Some(at),
            (true, false) => pose.clip_x = Some(at),
            (false, vertical) => {
                if vertical {
                    pose.y = at - 12.0;
                } else {
                    pose.x = at - 12.0;
                }
                pose.alpha = Some(alpha);
            }
        }
    }

    /// Sets every coordinate the effect names from its rest value and track.
    fn each_track(&self, pose: &mut Pose, value: impl Fn(f64, &[f64]) -> f64) {
        for (track, field) in [
            (&self.x, &mut pose.x),
            (&self.y, &mut pose.y),
            (&self.r, &mut pose.rotate),
            (&self.s, &mut pose.scale),
            (&self.sx, &mut pose.scale_x),
            (&self.sy, &mut pose.scale_y),
            (&self.gx, &mut pose.bend_x),
            (&self.gy, &mut pose.bend_y),
        ] {
            if let Some(track) = track.as_ref().map(Track::values).filter(|t| !t.is_empty()) {
                *field = value(*field, track);
            }
        }
    }
}

fn unit(x: f64) -> f64 {
    x.clamp(0.0, 1.0)
}

fn ease_out(x: f64) -> f64 {
    1.0 - (1.0 - unit(x)).powi(3)
}

fn smooth(x: f64) -> f64 {
    let x = unit(x);
    if x < 0.5 {
        4.0 * x * x * x
    } else {
        1.0 - (2.0 - 2.0 * x).powi(3) / 2.0
    }
}

/// A spring struck at rest, scaled so that its first peak is 1.
fn kick(t: f64, hz: f64, damping: f64) -> f64 {
    if t <= 0.0 {
        return 0.0;
    }
    let omega = TAU * hz;
    let damped = omega * (1.0 - damping * damping).sqrt();
    let swing = |t: f64| (-damping * omega * t).exp() * (damped * t).sin();
    swing(t) / swing((damped / (damping * omega)).atan() / damped)
}

/// What is left of a displacement of 1 after a spring is let go.
fn release(t: f64, hz: f64, damping: f64) -> f64 {
    if t <= 0.0 {
        return 1.0;
    }
    let omega = TAU * hz;
    let damped = omega * (1.0 - damping * damping).sqrt();
    (-damping * omega * t).exp()
        * ((damped * t).cos() + damping * omega / damped * (damped * t).sin())
}

/// `u` of the way from `rest` through `keys`. Neighbouring stretches that
/// travel the same way are one movement, so a key between them is not a stop.
fn along(rest: f64, keys: &[f64], u: f64) -> f64 {
    let point = |i: usize| if i == 0 { rest } else { keys[i - 1] };
    let count = keys.len();
    let position = (u * count as f64).clamp(0.0, count as f64 - 1e-9);
    let mut start = position as usize;
    let mut end = start + 1;
    let way = point(end) - point(start);
    while start > 0 && (point(start) - point(start - 1)) * way > 0.0 {
        start -= 1;
    }
    while end < count && (point(end + 1) - point(end)) * way > 0.0 {
        end += 1;
    }
    let done = if count == 1 {
        u
    } else {
        (position - start as f64) / (end - start) as f64
    };
    let eased = if start == 0 {
        ease_out(done)
    } else {
        smooth(done)
    };
    point(start) + (point(end) - point(start)) * eased
}
