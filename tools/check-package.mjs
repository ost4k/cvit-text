import {execFileSync} from 'node:child_process';
import {mkdirSync, mkdtempSync, writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';

const output = resolve('.local/artifacts/packages');
mkdirSync(output, {recursive:true});
const consumer = mkdtempSync(output + '/consumer-');
function npm(args, cwd=process.cwd()) {
    return execFileSync(process.execPath,[process.env.npm_execpath,...args],
        {cwd, encoding:'utf8'});
}
const packed = JSON.parse(npm(['pack','--ignore-scripts','--json','--pack-destination',output]));
const info = packed[0] ?? packed['@cvit/text'];
assert.equal(info.name,'@cvit/text');
const files = info.files.map(file=>file.path);
assert.deepEqual(files.filter(p=>p.startsWith('dist/')).sort(),
    ['dist/engine.js','dist/engine_bg.wasm','dist/index.d.ts','dist/index.js']);
for (const file of files) {
    assert.match(file,/^(dist\/|docs\/[\w-]+\.md$|examples\/(README.md|index.html|demo.js|demo.css)$|[A-Z_]+\.md$|LICENSE$|package\.json$)/);
}
assert.ok(info.size<100000,'compressed package exceeds 100 kB');
const archive=resolve(output,info.filename);
writeFileSync(consumer+'/package.json','{"private":true,"type":"module"}');
npm(['install','--offline','--no-audit','--no-fund','--ignore-scripts',archive],consumer);
writeFileSync(consumer+'/check.mjs',`import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createText} from '@cvit/text';
const engine=await createText(await readFile(new URL(import.meta.resolve('@cvit/text/engine.wasm'))));
assert.equal(engine.ratio('🌊','🌊'),1);
assert.deepEqual(engine.charOpcodes('🌊a','🌊b'),[['equal',0,1,0,1],['replace',1,2,1,2]]);
assert.deepEqual(engine.wordOpcodes(['hello'],[]),[['delete',0,1,0,0]]);
`);
execFileSync(process.execPath,['check.mjs'],{cwd:consumer});
console.log(archive, info.size, info.integrity, files);
