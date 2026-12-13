// Independent JS control. Compare Unicode scalar values and list tokens directly.
export function compare(a,b,ratioOnly=false) {
    if (typeof a === 'string' && /[\uD800-\uDBFF]/.test(a)) a = Array.from(a);
    if (typeof b === 'string' && /[\uD800-\uDBFF]/.test(b)) b = Array.from(b);
    const positions = new Map();
    for (let j=0; j<b.length; j++) {
        let indices = positions.get(b[j]);
        if (!indices) positions.set(b[j], indices=[]);
        indices.push(j);
    }
    if (b.length>=200) {
        for (const [key,indices] of positions) {
            if (indices.length>Math.floor(b.length/100)+1) positions.delete(key);
        }
    }
    const tasks=[[0,a.length,0,b.length]], blocks=[];
    const lengths=new Uint32Array(b.length+1), stamps=new Uint32Array(b.length+1);
    let matched=0, clock=0, budget=4000000;
    while(tasks.length) {
        const [lo,hi,left,right]=tasks.pop();
        let x=lo,y=left,best=0;
        clock++;
        for(let i=lo;i<hi;i++) {
            const js=positions.get(a[i]);
            clock++;
            if ((budget-=1+(js?.length??0))<0) return null;
            if(!js) continue;
            let row=0,end=0;
            for(let p=js.length-1;p>=0;p--) {
                const j=js[p];
                if(j<left) break;
                if(j>=right) continue;
                const n=stamps[j]===clock-1 ? lengths[j]+1 : 1;
                stamps[j+1]=clock;
                lengths[j+1]=n;
                if(n>=row) { row=n; end=j+1; }
            }
            if(row>best) { best=row; x=i+1-row; y=end-row; }
        }
        while(x>lo && y>left && a[x-1]===b[y-1]) { x--;y--;best++; }
        while(x+best<hi && y+best<right && a[x+best]===b[y+best]) best++;
        if(!best) continue;
        if(ratioOnly) matched+=best;
        else blocks.push([x,y,best]);
        if(x>lo && y>left) tasks.push([lo,x,left,y]);
        if(x+best<hi && y+best<right) tasks.push([x+best,hi,y+best,right]);
    }
    if(ratioOnly) return 2*matched/(a.length+b.length);
    blocks.sort((a,b)=>a[0]-b[0]);
    blocks.push([a.length,b.length,0]);
    const edits=[];
    let i=0,j=0;
    for(const [x,y,n] of blocks) {
        if(i<x || j<y) edits.push([i===x?'insert':j===y?'delete':'replace',i,x,j,y]);
        if(n) {
            const last=edits.at(-1);
            if(last?.[0]==='equal') { last[2]+=n; last[4]+=n; }
            else edits.push(['equal',x,x+n,y,y+n]);
        }
        i=x+n;j=y+n;
    }
    return edits;
}

export function ratio(x,y) {
    if(x===y) return 1;
    return compare(x,y,true);
}
