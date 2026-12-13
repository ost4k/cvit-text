// Run with Node and the generated wasm-bindgen nodejs target.
const assert = require('node:assert/strict');
const start = performance.now();
const {stats} = require('../../.local/artifacts/wasm/editor_probe.js');
console.log(process.version, "module load ms", performance.now()-start);

function original(s) {
    return [Array.from(s).length,Array.from(s.replace(/\s/gu,'')).length,s.match(/[\p{L}\p{N}_']+/gu)?.length||0];
}
function js(s) {
    const chars = s.length - (s.match(/[\u{10000}-\u{10ffff}]/gu)?.length||0);
    return [chars,chars-(s.match(/\s/gu)?.length||0),s.match(/[\p{L}\p{N}_']+/gu)?.length||0];
}
// Restrict acceleration to a small stable range shared by the two Unicode versions.
// For other scripts retain the engine's native property tables.
function guarded(s) {
    if (/[^\u0000-\u052F\u2000-\u206F\u{1F300}-\u{1F5FF}]/u.test(s)) return js(s);
    return stats(s);
}
function loop(s) {
    let n=0,visible=0,words=0,prev=false;
    for(let i=0;i<s.length;i++) {
        const cp=s.codePointAt(i);
        n++;
        if(cp>65535)i++;
        if(cp<128 ? !(cp===32 || (cp>=9 && cp<=13)) : (cp>=0x400 && cp<=0x481) || !/\s/u.test(String.fromCodePoint(cp)))visible++;
        const word=cp<128 ? (cp>=65 && cp<=90 || cp>=97 && cp<=122 || cp>=48 && cp<=57 || cp===95 || cp===39)
            : (cp>=0x400 && cp<=0x481 || /[\p{L}\p{N}]/u.test(String.fromCodePoint(cp)));
        if(word && !prev)words++;
        prev=word;
    }
    return [n,visible,words];
}
for(const n of [150,1000]){
    const text = ("Після дощу. П’ять & п'ять, the last train 🌊 ї. "+ "ніч на воді ".repeat(25)+"\n\n").repeat(n);
    for(const fn of [original,js,loop,stats,guarded]){
        assert.deepEqual([...fn(text)],original(text));
        const times=[];
        for(let i=0;i<51;i++){
            const t=performance.now();
            fn(text);
            times.push(performance.now()-t);
        }
        const warm=times.slice(10).sort((a,b)=>a-b);
        console.log(n,text.length,fn.name,times[0],warm[20],warm[38]);
    }
}
let mismatch=0,first,guardedMismatch=0;
for(let i=0;i<=0x10ffff;i++){
    if(i>=0xd800 && i<=0xdfff) continue;
    const s=String.fromCodePoint(i);
    const result=stats(s);
    if(original(s).some((v,k)=>v!==loop(s)[k])) throw Error(i);
    const checked=guarded(s);
    if(original(s).some((v,k)=>v!==checked[k])) guardedMismatch++;
    if (original(s).some((v,k)=>v!==result[k])) {
        mismatch++;
        first??=i.toString(16);
    }
}
console.log({mismatch,first,guardedMismatch});
