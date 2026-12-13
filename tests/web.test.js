import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {createText} from '../dist/index.js';
import {compare, ratio} from '../benchmarks/web/control.js';

const wasm=readFileSync(new URL('../dist/engine_bg.wasm',import.meta.url));
const [engine,other]=await Promise.all([createText(wasm), createText(wasm)]);

test('concurrent initialization and input contracts',()=>{
    assert.equal(engine.ratio,other.ratio);
    assert.throws(()=>engine.ratio('\ud800','x'),TypeError);
    assert.throws(()=>engine.wordOpcodes(['a',1],[]),TypeError);
    assert.throws(()=>engine.wordOpcodes(['\udc00'],[]),TypeError);
    assert.throws(()=>engine.charOpcodes(null,''),TypeError);
    assert.deepEqual(engine.charOpcodes('',''),[]);
    assert.equal(engine.ratio('',''),1);
});

test('bounded work and input return null, never partial output',()=>{
    const many='😀'.repeat(65537);
    assert.equal(engine.charOpcodes(many,''),null);
    assert.equal(engine.wordOpcodes([many],[]),null);
    assert.equal(engine.wordOpcodes(Array(65537).fill(''),[]),null);
    assert.equal(engine.ratio('',many),null);
    const expensive=Array.from({length:65536},(_,i)=>String.fromCharCode(65+i%100)).join('');
    assert.equal(engine.charOpcodes(expensive,expensive),null);
    assert.equal(engine.ratio(expensive,expensive),null);
    assert.deepEqual(engine.charOpcodes('а'.repeat(65536),''),[['delete',0,65536,0,0]]);
});

test('JS and WASM match 1872 Python golden cases',()=>{
    const result=spawnSync(process.env.PYTHON||'python',['tests/web_oracle.py'],{
        encoding:'utf8', maxBuffer:64*1024*1024
    });
    assert.equal(result.status,0,result.stderr);
    const cases=result.stdout.trim().split('\n');
    assert.equal(cases.length,1872);
    for(const line of cases){
        const [a,b,expected,score]=JSON.parse(line);
        const fn=typeof a==='string'?engine.charOpcodes:engine.wordOpcodes;
        assert.deepEqual(fn(a,b),expected);
        assert.deepEqual(compare(a,b),expected);
        if(typeof a==='string'){
            assert.equal(engine.ratio(a,b),score);
            assert.equal(ratio(a,b),score);
        }
    }
});
