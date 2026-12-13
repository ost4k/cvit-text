import {createText} from '../dist/index.js';

const el = id => document.getElementById(id);
const modes = ['chars','words','quote'];
let engine, mode = 'chars';

function append(tag, value) {
    const part = document.createElement(tag);
    part.textContent = value;
    el('result').append(part);
}

function rank(a,b) {
    const needle = el('needle').value;
    const source = a.indexOf(needle);
    if (!needle || source < 0 || a.indexOf(needle, source+1) >= 0)
        throw Error('Choose a passage that appears exactly once in the original.');
    const context = (s,i) => [Array.from(s.slice(0,i)).slice(-40).join(''),
        Array.from(s.slice(i+needle.length)).slice(0,40).join('')];
    const [left,right] = context(a,source);
    const matches = [];
    for (let i=b.indexOf(needle); i>=0; i=b.indexOf(needle,i+1)) {
        if (matches.length === 100) throw Error('Too many matches. Choose a longer passage.');
        const [l,r] = context(b,i);
        matches.push({position:Array.from(b.slice(0,i)).length,
            score:(engine.ratio(left,l)+engine.ratio(right,r))/2});
    }
    matches.sort((x,y)=>y.score-x.score);
    if (!matches.length) throw Error('No exact match in the revision.');
    if (matches[0].score === matches[1]?.score) {
        el('summary').textContent = 'Tied scores · review the matches below';
    } else {
        const chars = Array.from(b), start = matches[0].position;
        el('summary').textContent = 'Best of '+matches.length+' · '+Math.round(matches[0].score*100)+'% context similarity';
        append('span',chars.slice(0,start).join(''));
        append('mark',needle);
        append('span',chars.slice(start+Array.from(needle).length).join(''));
    }
    return matches;
}

function diff(a,b) {
    const split = s => mode==='words' ? s.match(/\s+|\S+/gu) ?? [] : Array.from(s);
    const x=split(a), y=split(b);
    const ops = mode==='words' ? engine.wordOpcodes(x,y) : engine.charOpcodes(a,b);
    if (!ops) throw Error('Comparison budget exceeded. Try shorter drafts.');
    let added=0, removed=0;
    for (const [tag,i,j,k,l] of ops) {
        if (tag==='equal') append('span',x.slice(i,j).join(''));
        else {
            if (j>i) append('del',x.slice(i,j).join(''));
            if (l>k) append('ins',y.slice(k,l).join(''));
            added+=l-k;
            removed+=j-i;
        }
    }
    el('summary').textContent = (mode==='words'?'Tokens':'Characters')+' · '+added+' added · '+removed+' removed';
    return ops;
}
function compare() {
    if (!engine) return;
    el('result').replaceChildren();
    el('raw').textContent='';
    el('save').disabled=true;
    el('legend').hidden=mode==='quote';
    try {
        const data=(mode==='quote'?rank:diff)(el('before').value,el('after').value);
        el('raw').textContent=JSON.stringify(data,null,2);
        el("save").disabled=false;
    } catch (error) { el('summary').textContent=error.message; }
}
const sample = el('after').defaultValue;
const drafts = new Map();
function reset() {
    for (const id of ['before','after','needle']) el(id).value=el(id).defaultValue;
    if (mode==='quote') el('after').value='За лісом шуміла річка. '+sample;
    compare();
}
for (const id of modes) el(id).onclick=()=>{
    const fields=['before','after','needle'];
    const group=()=>mode==='quote'?'quote':'diff';
    drafts.set(group(),fields.map(key=>el(key).value));
    mode=id;
    for (const key of modes) el(key).setAttribute('aria-pressed',String(key===id));
    el('needleBox').hidden=mode!=='quote';
    el('run').textContent=mode==='quote'?'Find passage':'Compare drafts';
    if (!drafts.has(group())) return reset();
    fields.forEach((key,i)=>el(key).value=drafts.get(group())[i]);
    compare();
};
el('save').onclick=()=>{
    const file=new Blob([el('raw').textContent],{type:'application/json'});
    const link=document.createElement('a');
    link.href=URL.createObjectURL(file);
    link.download='cvit-text-'+mode+'.json';
    link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),1000);
};
for (const id of ['before','after','needle']) el(id).oninput=()=>{
    el('save').disabled=true;
    el('raw').textContent='';
    el('result').replaceChildren();
    el('legend').hidden=true;
    el('summary').textContent='Draft changed. Run the comparison again.';
};
el('run').onclick=compare;
el('reset').onclick=reset;
try {
    engine=await createText();
    el('run').disabled=false;
    compare();
} catch { el('summary').textContent='Could not load WebAssembly. Build the package and serve it over HTTP.'; }
