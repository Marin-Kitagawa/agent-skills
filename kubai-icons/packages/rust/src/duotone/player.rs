use super::motion::Held;
use super::{Icon, Paint};

/// The motion of one icon on screen. Times are milliseconds on any clock that
/// does not go back. A player is for one icon: use a new one for another.
///
/// A change of the hover takes effect at once, from wherever the icon is.
#[derive(Debug, Clone, Default)]
pub struct Player {
    hovered: bool,
    /// When the hover last changed, and where the icon was. `None` once it was
    /// put in its pose without a motion.
    left: Option<(f64, Held)>,
}

impl Player {
    /// Turns the hover on or off at `now`.
    pub fn hover(&mut self, icon: &Icon, hovered: bool, now: f64) {
        if hovered != self.hovered {
            self.left = Some((now, self.held(icon, now)));
            self.hovered = hovered;
        }
    }

    /// Puts the icon in its hovered pose or at rest at once, as for a user who
    /// asked for less motion.
    pub fn jump(&mut self, hovered: bool) {
        *self = Player {
            hovered,
            left: None,
        };
    }

    /// The frame at `now`, and whether another one follows it.
    pub fn frame(&self, icon: &Icon, now: f64, paint: &Paint) -> (String, bool) {
        let svg = crate::markup::document(16, &icon.draw(&self.held(icon, now), paint));
        let moving = self
            .left
            .as_ref()
            .is_some_and(|(since, _)| now - since < icon.duration(self.hovered));
        (svg, moving)
    }

    pub(super) fn held(&self, icon: &Icon, now: f64) -> Held {
        match &self.left {
            Some((since, from)) => icon.toward(self.hovered, now - since, from),
            None if self.hovered => icon.toward(true, icon.span(), &icon.rest()),
            None => icon.rest(),
        }
    }
}
