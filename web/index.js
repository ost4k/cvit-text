import init, { tokens, similarity } from './engine.js';

const tags = ['equal', 'delete', 'insert', 'replace'];
const limit = 65536;

function valid(s) {
    if (typeof s !== 'string') throw new TypeError('Expected a string');
    if (s.length > 2 * limit) return false;
    if (/[\uD800-\uDFFF]/u.test(s)) throw new TypeError('Unpaired UTF-16 surrogate');
    return true;
}

function unpack(raw) {
    if (!raw) return null;
    const out = [];
    for (let i = 0; i < raw.length; i += 5) {
        out.push([tags[raw[i]], raw[i+1], raw[i+2], raw[i+3], raw[i+4]]);
    }
    return out;
}

// Reuse scratch space for short strings. Both inputs are primitive strings
// and wasm-bindgen copies the slices synchronously before returning.
const leftBuffer = new Uint32Array(512);
const rightBuffer = new Uint32Array(512);
function points(s, buffer) {
    if (s.length > buffer.length) buffer = new Uint32Array(s.length);
    let n = 0;
    for (let i=0; i<s.length; i++) {
        const code = s.codePointAt(i);
        buffer[n++] = code;
        if (code > 65535) i++;
    }
    return buffer.subarray(0,n);
}

function charOpcodes(a, b) {
    return valid(a) && valid(b) ? unpack(tokens(points(a,leftBuffer), points(b,rightBuffer))) : null;
}

function wordOpcodes(a, b) {
    if (!Array.isArray(a) || !Array.isArray(b)) throw new TypeError('Expected arrays of tokens');
    if (Math.max(a.length, b.length) > limit) return null;
    const ids = new Map();
    function encode(words) {
        const input = new Uint32Array(words.length);
        let length = 0;
        for (let i = 0; i < words.length; i++) {
            const word = words[i];
            if (!valid(word)) return null;
            length += /[\u{10000}-\u{10ffff}]/u.test(word) ? Array.from(word).length : word.length;
            if (length > limit) return null;
            if (!ids.has(word)) ids.set(word, ids.size);
            input[i] = ids.get(word);
        }
        return input;
    }
    const left = encode(a);
    const right = encode(b);
    return left && right ? unpack(tokens(left, right)) : null;
}

function ratio(a, b) {
    if (!valid(a) || !valid(b)) return null;
    const result = similarity(points(a,leftBuffer),points(b,rightBuffer));
    return result < 0 ? null : result;
}

let ready;
export async function createText(wasm) {
    ready ??= init(wasm === undefined ? undefined : {module_or_path: wasm})
        .catch(error => { ready = undefined; throw error; });
    await ready;
    return { charOpcodes, wordOpcodes, ratio };
}
