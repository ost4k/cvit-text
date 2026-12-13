import {compare,ratio} from './control.js';
import {createText} from '../../dist/index.js';

export async function run(bytes) {
    const start=performance.now();
    const engine=await createText(bytes);
    const results={load:performance.now()-start};
    const js={charOpcodes:compare,wordOpcodes:compare,ratio};
    const lines=['Після дощу над містом здійнявся туман. Марія зачинила вікно й повернулася до листа. ',
        'The last train left the valley at dawn. She stood on the platform, holding a small blue book. ',
        '«Пам’ятаєш першу подорож?» — запитав він, розгорнувши карту. 🌊 Їжак & <ліс> '];
    const edits=Array.from({length:75},(_,i)=>{
        const a=(lines[i%3]+i+' ').repeat(2);
        return [a,a.slice(0,35)+'вечір '+a.slice(43)];
    });
    const tokenize=s=>s.match(/\S+|\s+/gu)??[];
    const words=edits.map(pair=>pair.map(tokenize));
    const contexts=Array.from({length:1200},(_,i)=>['На світанку '+i+' у долині 🌊 '+i,'Після зливи '+i+' у долині над лісом']);
    const rows=Array.from({length:300},(_,i)=>'Дорога вела до лісу. запис '+i+' про echo '+i%50+'! над містом');
    function resolve(e) {
        return Array.from({length:200},(_,i)=>{
            const needle='echo '+i%50+'!', expected='запис '+i+' про';
            let best=-1,id=-1;
            for(let j=0;j<rows.length;j++){
                const at=rows[j].indexOf(needle);
                if(at===-1) continue;
                const prefix=rows[j].slice(0,at).trim().slice(-40);
                const score=0.7*(e.ratio(expected,prefix)+1)/2+0.3;
                if(score>best) { best=score;id=j; }
            }
            return [id,best];
        });
    }
    const tasks={
        chars:e=>edits.map(([a,b])=>e.charOpcodes(a,b)),
        tokens:e=>words.map(([a,b])=>e.wordOpcodes(a,b)),
        history:e=>JSON.stringify(edits.map(([a,b])=>[e.charOpcodes(a,b),e.wordOpcodes(tokenize(a),tokenize(b))])),
        similarity:e=>contexts.map(([a,b])=>e.ratio(a,b)),
        anchors:resolve
    };
    for(const [name,fn] of Object.entries(tasks)) {
        const expected=JSON.stringify(fn(js));
        if(expected.includes('null')||expected!==JSON.stringify(fn(engine))) throw Error(name+' parity');
        const samples=[[],[]];
        for(let i=0;i<51;i++) for(const n of i%2?[0,1]:[1,0]) {
            const start=performance.now();
            let value;
            for(let j=0;j<4;j++) value=fn(n?engine:js);
            const ms=(performance.now()-start)/4;
            if(!value.length) throw Error(name);
            if(i>=10) samples[n].push(ms);
        }
        results[name]=samples.map(a=>{a.sort((a,b)=>a-b);return [a[20],a[38]].map(v=>+v.toFixed(3))});
    }
    return results;
}
