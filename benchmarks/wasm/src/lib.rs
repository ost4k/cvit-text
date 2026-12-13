//! Experimental equivalent of Reader's editor counters.
use wasm_bindgen::prelude::*;
use unicode_general_category::{get_general_category,GeneralCategory::*};

#[wasm_bindgen]
pub fn stats(text: &str) -> Vec<u32> {
    let (mut count, mut visible, mut words, mut prev) = (0u32,0u32,0u32,false);
    for ch in text.chars() {
        count += 1;
        if !(ch == '\u{feff}' || (ch.is_whitespace() && ch != '\u{85}')) { visible += 1; }
        let word = matches!(ch,'_'|'\'') || matches!(get_general_category(ch),
            UppercaseLetter|LowercaseLetter|TitlecaseLetter|ModifierLetter|OtherLetter|
            DecimalNumber|LetterNumber|OtherNumber);
        if word && !prev {words+=1;}
        prev = word;
    }
    vec![count,visible,words]
}
