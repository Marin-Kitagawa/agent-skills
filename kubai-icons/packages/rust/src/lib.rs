//! [Kubai Icons](https://icons.kubai.design/) in every style, with their
//! motion, as SVG for any renderer.
//!
//! [`layered`], [`duotone`] and [`line`](mod@line) each have a function for every icon of
//! the style, and a `Player` that keeps the motion of one icon on screen. A
//! layered or two-tone icon goes to a pose, holds it while it is hovered and
//! then goes back. A line icon plays its motion once or in a loop and comes
//! back to rest.

mod data;
pub mod duotone;
mod ease;
pub mod layered;
pub mod line;
mod markup;
mod pose;

pub use markup::Paint;

#[cfg(test)]
mod reference;

/// Compiles the examples of the README.
#[cfg(doctest)]
#[doc = include_str!("../README.md")]
struct Readme;
