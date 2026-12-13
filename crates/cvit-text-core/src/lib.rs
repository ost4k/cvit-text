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
    indexed(a, b, |token| positions.get(token).map(Vec::as_slice))
}

/// Compact index for integer tokens, especially small alphabets on WebAssembly.
/// Long collision chains defer to the generic matcher with its original budget.
pub fn integer_opcodes(a: &[u32], b: &[u32]) -> Option<Vec<Opcode>> {
    if a.len().max(b.len()) > 65536 {
        return None;
    }
    let size = (b.len().max(8) * 2).next_power_of_two();
    let shift = 32 - size.trailing_zeros();
    // A zero count marks an unoccupied slot. Build contiguous, increasing
    // positions so the same matching code handles ties and popularity.
    let mut table = vec![(0u32, 0usize, 0usize); size];
    let mut slots = Vec::with_capacity(b.len());
    for &key in b {
        let mut k = (key.wrapping_mul(0x9e3779b9) >> shift) as usize;
        let mut probes = 0;
        while table[k].1 != 0 && table[k].0 != key {
            probes += 1;
            if probes >= 16 {
                return opcodes(a, b);
            }
            k = (k + 1) & (size - 1);
        }
        table[k].0 = key;
        table[k].1 += 1;
        slots.push(k);
    }
    let mut end = 0;
    for (_, count, offset) in &mut table {
        *offset = end;
        end += *count;
    }
    let mut positions = vec![0usize; b.len()];
    for (j, k) in slots.into_iter().enumerate() {
        positions[table[k].2] = j;
        table[k].2 += 1;
    }
    let threshold = if b.len() < 200 {
        usize::MAX
    } else {
        b.len() / 100 + 1
    };
    indexed(a, b, |&key| {
        let mut k = (key.wrapping_mul(0x9e3779b9) >> shift) as usize;
        for _ in 0..16 {
            let (id, count, end) = table[k];
            if count == 0 {
                break;
            }
            if id == key {
                return (count <= threshold).then(|| &positions[end - count..end]);
            }
            k = (k + 1) & (size - 1);
        }
        None
    })
}

fn indexed<'a, T: Eq>(
    a: &[T],
    b: &[T],
    lookup: impl Fn(&T) -> Option<&'a [usize]>,
) -> Option<Vec<Opcode>> {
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
            let Some(indices) = lookup(token) else {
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
