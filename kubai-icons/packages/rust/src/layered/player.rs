use super::pose::Pose;
use super::{ease, Icon, Paint, SPAN};
use crate::markup;

/// The motion of one icon on screen. Times are milliseconds on any clock that
/// does not go back. A player is for one icon: use a new one for another.
///
/// A change takes effect at once, from wherever the icon is.
#[derive(Debug, Clone, Default)]
pub struct Player {
    hovered: bool,
    selected: bool,
    /// The last change, or `None` once the icon was put in its pose without a
    /// motion.
    change: Option<Change>,
}

#[derive(Debug, Clone)]
struct Change {
    at: f64,
    /// How far in, how far selected and in which pose the icon was.
    hover: f64,
    select: f64,
    pose: Pose,
}

fn one(on: bool) -> f64 {
    f64::from(u8::from(on))
}

impl Player {
    /// Turns the hover on or off at `now`.
    pub fn hover(&mut self, icon: &Icon, hovered: bool, now: f64) {
        if hovered != self.hovered {
            self.change = Some(self.leave(icon, now));
            self.hovered = hovered;
        }
    }

    /// Turns an icon that [has two states](Icon::toggles) on or off at `now`.
    /// Others stay as they are.
    pub fn select(&mut self, icon: &Icon, selected: bool, now: f64) {
        if icon.toggles() && selected != self.selected {
            self.change = Some(self.leave(icon, now));
            self.selected = selected;
        }
    }

    /// Puts the icon in its hovered pose or at rest at once, as for a user who
    /// asked for less motion. It stays on or off as it is: to change that at
    /// once too, call [`Player::select`] first.
    pub fn jump(&mut self, hovered: bool) {
        self.hovered = hovered;
        self.change = None;
    }

    /// The frame at `now`, and whether another one follows it.
    pub fn frame(&self, icon: &Icon, now: f64, paint: &Paint) -> (String, bool) {
        let svg = icon.draw(&self.pose(icon, now), paint);
        let moving = self.change.as_ref().is_some_and(|c| now - c.at < SPAN);
        (markup::layered_document(&svg), moving)
    }

    fn leave(&self, icon: &Icon, now: f64) -> Change {
        let (hover, select) = self.progress(now);
        Change {
            at: now,
            hover,
            select,
            pose: self.pose(icon, now),
        }
    }

    /// How far in and how far selected the icon is.
    fn progress(&self, now: f64) -> (f64, f64) {
        let ends = (one(self.hovered), one(self.selected));
        self.change.as_ref().map_or(ends, |change| {
            let e = ease((now - change.at) / SPAN);
            let along = |from: f64, to: f64| from + (to - from) * e;
            (along(change.hover, ends.0), along(change.select, ends.1))
        })
    }

    pub(super) fn pose(&self, icon: &Icon, now: f64) -> Pose {
        let held = || icon.pose(one(self.hovered), self.selected, false);
        let Some(change) = &self.change else {
            return held();
        };
        let e = ease((now - change.at) / SPAN);
        if e == 1.0 {
            return held();
        }
        let start = self.along(icon, change, 0.0);
        self.along(icon, change, e)
            .shifted(&start, &change.pose, 1.0 - e, &icon.drawings)
    }

    /// The pose `e` of the way through the motion, had it started where its
    /// keyframes do.
    fn along(&self, icon: &Icon, change: &Change, e: f64) -> Pose {
        let hover = change.hover + (one(self.hovered) - change.hover) * e;
        let select = change.select + (one(self.selected) - change.select) * e;
        // A swing or a pulse on the way in is what sets it apart from the way
        // back. It plays from its start however far in the icon already is,
        // over the movement that carries on from there.
        let state = |selected: bool| {
            if self.hovered && hover == e {
                return icon.pose(hover, selected, false);
            }
            let base = icon.pose(hover, selected, true);
            if !self.hovered {
                return base;
            }
            let (back, there) = (icon.pose(e, selected, true), icon.pose(e, selected, false));
            base.shifted(&back, &there, 1.0, &icon.drawings)
        };
        if select == 0.0 {
            state(false)
        } else if select == 1.0 {
            state(true)
        } else {
            state(false).towards(&state(true), select)
        }
    }
}
