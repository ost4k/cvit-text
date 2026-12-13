use pyo3::prelude::*;

#[pymodule]
mod cvit_text {
    use cvit_text_core::{Opcode, opcodes};
    use pyo3::prelude::*;
    use pyo3::types::PyList;

    #[pymodule_export]
    const API_VERSION: u32 = 1;

    /// Return half-open edit operations in Unicode code points or None on budget exhaustion.
    #[pyfunction]
    fn char_opcodes(a: &str, b: &str) -> Option<Vec<Opcode>> {
        if a.len().max(b.len()) > 262144 {
            return None;
        }
        opcodes(
            &a.chars().collect::<Vec<_>>(),
            &b.chars().collect::<Vec<_>>(),
        )
    }

    fn tokens(items: &Bound<'_, PyList>) -> PyResult<Option<Vec<String>>> {
        if items.len() > 65536 {
            return Ok(None);
        }
        let mut remaining = 65536usize;
        let mut words = Vec::with_capacity(items.len());
        for item in items.iter() {
            let text: &str = item.extract()?;
            if words.len() >= 65536 || text.len() > remaining * 4 {
                return Ok(None);
            }
            let Some(rest) = remaining.checked_sub(text.chars().count()) else {
                return Ok(None);
            };
            remaining = rest;
            words.push(text.to_owned());
        }
        Ok(Some(words))
    }

    /// Compare two lists of string tokens. Offsets are token indices.
    #[pyfunction]
    fn word_opcodes(a: &Bound<'_, PyList>, b: &Bound<'_, PyList>) -> PyResult<Option<Vec<Opcode>>> {
        let Some(a) = tokens(a)? else { return Ok(None) };
        let Some(b) = tokens(b)? else { return Ok(None) };
        Ok(opcodes(&a, &b))
    }
}
