use cvit_text_core::{integer_opcodes, opcodes};

#[test]
fn collision_fallback_and_limits() {
    let keys: Vec<u32> = (0u32..)
        .filter(|i| i.wrapping_mul(0x9e3779b9) >> 26 == 0)
        .take(24)
        .collect();
    assert_eq!(
        integer_opcodes(&keys[4..], &keys),
        opcodes(&keys[4..], &keys)
    );
    assert_eq!(integer_opcodes(&[], &vec![0; 65537]), None);
    let repeated: Vec<u32> = (0..65536).map(|i| i % 100).collect();
    assert_eq!(integer_opcodes(&repeated, &repeated), None);
    assert_eq!(opcodes(&repeated, &repeated), None);
}
