use cvit_text_core::opcodes;

#[test]
fn earliest_tie_and_adjacent_ranges() {
    assert_eq!(
        opcodes(b"ab", b"acab").unwrap(),
        vec![("insert", 0, 0, 0, 2), ("equal", 0, 2, 2, 4)]
    );
    assert_eq!(opcodes(b"", b"").unwrap(), vec![]);
}

#[test]
fn popular_elements_extend_matches_without_seeding() {
    let before = vec![1; 200];
    let mut after = before.clone();
    after[0] = 2;
    assert_eq!(
        opcodes(&before, &after).unwrap(),
        vec![("replace", 0, 200, 0, 200)]
    );
    assert_eq!(
        opcodes(&before, &before).unwrap(),
        vec![("equal", 0, 200, 0, 200)]
    );
}

#[test]
fn bounded_inputs() {
    assert!(opcodes(&vec![1; 65537], &[]).is_none());
    let repeated: Vec<_> = (0..65536).map(|n| n % 100).collect();
    assert!(opcodes(&repeated, &repeated).is_none());
}
