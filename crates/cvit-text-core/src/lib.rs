//! Sequence comparison over scalar values or caller-defined tokens.
use std::collections::HashMap;
use std::hash::Hash;

pub type Opcode = (&'static str, usize, usize, usize, usize);

/// Bound both auxiliary storage and work on repetitive untrusted text.
/// Returning None asks the caller to use its existing implementation.
pub fn opcodes<T: Eq + Hash>(a: &[T], b: &[T]) -> Option<Vec<Opcode>> {
    if a.len().max(b.len()) > 65536 {
        return None;
    }
    let mut positions = HashMap::<&T, Vec<usize>>::new();
    for (j, item) in b.iter().enumerate() {
        positions.entry(item).or_default().push(j);
    }
    // SequenceMatcher's popularity threshold only applies to the second input.
    if b.len() >= 200 {
        positions.retain(|_, v| v.len() <= b.len() / 100 + 1);
    }
    let mut pending = vec![(0, a.len(), 0, b.len())];
    let mut blocks = Vec::new();
    let mut budget = 4_000_000usize;
    let mut row = vec![(0usize, 0usize); b.len() + 1];
    let mut stamp = 1;
    while let Some((al, ah, bl, bh)) = pending.pop() {
        let (mut x, mut y, mut size) = (al, bl, 0);
        stamp += 1;
        for (i, token) in a.iter().enumerate().take(ah).skip(al) {
            stamp += 1;
            budget = budget.checked_sub(1)?;
            let Some(indices) = positions.get(token) else {
                continue;
            };
            budget = budget.checked_sub(indices.len())?;
            // Reverse iteration preserves the previous row. Prefer the earliest
            // end in b for equal lengths in this row, then earliest end in a.
            for &j in indices.iter().rev() {
                if j >= bh {
                    continue;
                }
                if j < bl {
                    break;
                }
                let (last, length) = row[j];
                let n = if last + 1 == stamp { length + 1 } else { 1 };
                row[j + 1] = (stamp, n);
                if n > size || (n == size && x + size == i + 1 && j + 1 < y + size) {
                    (x, y, size) = (i + 1 - n, j + 1 - n, n);
                }
            }
        }
        while x > al && y > bl && a[x - 1] == b[y - 1] {
            x -= 1;
            y -= 1;
            size += 1;
        }
        while x + size < ah && y + size < bh && a[x + size] == b[y + size] {
            size += 1;
        }
        if size == 0 {
            continue;
        }
        blocks.push((x, y, size));
        if al < x && bl < y {
            pending.push((al, x, bl, y));
        }
        if x + size < ah && y + size < bh {
            pending.push((x + size, ah, y + size, bh));
        }
    }
    blocks.sort_unstable();
    let mut result: Vec<Opcode> = Vec::new();
    let (mut i, mut j) = (0, 0);
    for (x, y, n) in blocks.into_iter().chain([(a.len(), b.len(), 0)]) {
        if i < x || j < y {
            let tag = if i == x {
                "insert"
            } else if j == y {
                "delete"
            } else {
                "replace"
            };
            result.push((tag, i, x, j, y));
        } else if let Some(prev) = result.last_mut() {
            prev.2 += n;
            prev.4 += n;
            i = x + n;
            j = y + n;
            continue;
        }
        if n > 0 {
            result.push(("equal", x, x + n, y, y + n));
        }
        i = x + n;
        j = y + n;
    }
    Some(result)
}
