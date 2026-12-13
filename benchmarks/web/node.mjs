import {readFileSync} from 'node:fs';
import {run} from './run.js';
const bytes=readFileSync(new URL('../../dist/engine_bg.wasm',import.meta.url));
console.log(process.version,bytes.length,JSON.stringify(await run(bytes)));
