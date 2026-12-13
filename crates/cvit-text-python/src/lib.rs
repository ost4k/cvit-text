use pyo3::prelude::*;

#[pymodule]
mod cvit_text {
    use cvit_text_core::{Opcode, opcodes};
    use pyo3::prelude::*;

    #[pymodule_export]
    const API_VERSION: u32 = 1;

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

    #[pyfunction]
    fn word_opcodes(a: Vec<String>, b: Vec<String>) -> Option<Vec<Opcode>> {
        opcodes(&a, &b)
    }
}
