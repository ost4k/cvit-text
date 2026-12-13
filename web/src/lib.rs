use cvit_text_core::{Opcode, integer_opcodes as opcodes};
use wasm_bindgen::prelude::*;

fn pack(blocks: Option<Vec<Opcode>>) -> Option<Vec<u32>> {
    let blocks = blocks?;
    let mut packed = Vec::with_capacity(5 * blocks.len());
    for (tag, i, j, k, l) in blocks {
        let code = match tag {
            "equal" => 0,
            "delete" => 1,
            "insert" => 2,
            "replace" => 3,
            _ => unreachable!(),
        };
        packed.extend([code, i as u32, j as u32, k as u32, l as u32]);
    }
    Some(packed)
}

#[wasm_bindgen]
pub fn tokens(a: &[u32], b: &[u32]) -> Option<Vec<u32>> {
    pack(opcodes(a, b))
}

#[wasm_bindgen]
pub fn similarity(a: &[u32], b: &[u32]) -> f64 {
    let size = a.len() + b.len();
    if size == 0 {
        return 1.0;
    }
    let Some(blocks) = opcodes(a, b) else {
        return -1.0;
    };
    let matched: usize = blocks
        .iter()
        .filter(|v| v.0 == "equal")
        .map(|v| v.2 - v.1)
        .sum();
    2.0 * matched as f64 / size as f64
}
