//! Reading the generated icon data: JSON, deflated, in base64.

use std::collections::HashMap;

use serde::Deserialize;
use serde_json::value::{RawValue, Value};

/// The JSON of one icon.
pub(crate) fn unpack(data: &str) -> Result<String, String> {
    let bytes =
        miniz_oxide::inflate::decompress_to_vec(&base64(data)).map_err(|e| e.to_string())?;
    String::from_utf8(bytes).map_err(|e| e.to_string())
}

/// The JSON of one icon of several that are packed together, by its name.
pub(crate) fn unpack_one(data: &str, name: &str) -> Result<String, String> {
    let json = unpack(data)?;
    let icons: HashMap<&str, &RawValue> = serde_json::from_str(&json).map_err(|e| e.to_string())?;
    let icon = icons.get(name).ok_or("no icon of this name")?;
    Ok(icon.get().to_string())
}

/// One value, or a list of them to pass on the way to the last.
///
/// It is read by way of a [`Value`]. An untagged enum cannot read a number
/// when another crate in the app turns on serde_json's `arbitrary_precision`.
#[derive(Debug, Clone, Deserialize)]
#[serde(try_from = "Value")]
pub(crate) struct Track(Vec<f64>);

impl Track {
    pub(crate) fn values(&self) -> &[f64] {
        &self.0
    }
}

impl TryFrom<Value> for Track {
    type Error = serde_json::Error;

    fn try_from(value: Value) -> Result<Track, Self::Error> {
        match value {
            Value::Array(_) => serde_json::from_value(value).map(Track),
            _ => serde_json::from_value(value).map(|one| Track(vec![one])),
        }
    }
}

fn base64(data: &str) -> Vec<u8> {
    let mut out = Vec::with_capacity(data.len() / 4 * 3);
    let (mut bits, mut held) = (0u32, 0);
    for byte in data.bytes() {
        let value = match byte {
            b'A'..=b'Z' => byte - b'A',
            b'a'..=b'z' => byte - b'a' + 26,
            b'0'..=b'9' => byte - b'0' + 52,
            b'+' => 62,
            b'/' => 63,
            _ => break,
        };
        bits = bits << 6 | u32::from(value);
        held += 6;
        if held >= 8 {
            held -= 8;
            out.push((bits >> held) as u8);
        }
    }
    out
}
