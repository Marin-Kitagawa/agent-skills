use super::{Look, Paint};

/// The motion of one icon on screen. Times are milliseconds on any clock that
/// does not go back.
///
/// A motion plays once from the moment the icon is hovered and is not cut
/// short when it no longer is. A looping one repeats while it is, and stops at
/// the end of a cycle.
#[derive(Debug, Clone, Copy, Default)]
pub struct Player {
    hovered: bool,
    started: Option<f64>,
    /// How far in a looping motion ends, once it is asked to.
    stop: Option<f64>,
}

impl Player {
    /// Turns the hover on or off at `now`.
    pub fn hover(&mut self, look: Look<'_>, hovered: bool, now: f64) {
        if hovered == self.hovered {
            return;
        }
        self.hovered = hovered;
        let running = self.position(look, now);
        match (hovered, look.loops()) {
            // A loop still finishing its cycle carries on.
            (true, true) if running.is_some() => self.stop = None,
            (true, _) => {
                self.started = Some(now);
                self.stop = None;
            }
            (false, true) => {
                self.stop = running.map(|at| (at.max(1.0) / look.span()).ceil() * look.span());
            }
            (false, false) => {}
        }
    }

    /// Puts the icon at rest at once.
    pub fn reset(&mut self) {
        *self = Player::default();
    }

    /// How far into its motion the icon is, or `None` when it is at rest.
    pub fn position(&self, look: Look<'_>, now: f64) -> Option<f64> {
        let at = (now - self.started?).max(0.0);
        let end = if look.loops() {
            self.stop
        } else {
            Some(look.span())
        };
        (look.span() > 0.0 && end.is_none_or(|end| at < end)).then_some(at)
    }

    /// The frame at `now`, and whether another one follows it.
    pub fn frame(&self, look: Look<'_>, now: f64, paint: &Paint) -> (String, bool) {
        match self.position(look, now) {
            Some(at) => (look.svg_at(at, paint), true),
            None => (look.svg(paint), false),
        }
    }
}
