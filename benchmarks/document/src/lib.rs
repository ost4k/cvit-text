//! A deliberately narrow probe for the paragraph fixtures. Never used for validation.
use pyo3::prelude::*;

#[pymodule]
mod text_probe {
    use pyo3::prelude::*;
    use serde_json::Value;

    #[pyfunction]
    fn plain(raw: &str) -> Option<String> {
        if raw.len() > 2_000_000 { return None; }
        let doc: Value = serde_json::from_str(raw).ok()?;
        if doc.get("type")? != "doc" {return None;}
        let mut lines = Vec::new();
        for row in doc.get("content")?.as_array()? {
            if row.get("type")? != "paragraph" {return None;}
            let mut line = String::new();
            for item in row.get("content")?.as_array()? {
                match item.get("type")?.as_str()? {
                    "text" => line.push_str(item.get("text")?.as_str()?),
                    "hardBreak" => line.push('\n'),
                    _ => return None
                }
            }
            if !line.trim().is_empty() {lines.push(line.trim().to_owned());}
        }
        Some(lines.join("\n\n"))
    }
}
