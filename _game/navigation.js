// Build a connected road network once. Distances to a destination are
// reused as the player moves, including when they miss a turn.
export function navigatorFor(paths){
 const nodes=[],distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
 const cells=new Map();
 for(const [id,path] of paths.entries()){
  let prev;
  for(const p of path){
   const node={p,id,links:[]},col=Math.floor(p.x/6),row=Math.floor(p.z/6);
   const connect=other=>{
    const d=distance(p,other.p);
    node.links.push([other,d]);other.links.push([node,d]);
   };
   if(prev)connect(prev);
   for(let x=col-1;x<=col+1;x++)for(let z=row-1;z<=row+1;z++){
    for(const other of cells.get(x+','+z)||[]){
     if((other.id!==id||other===nodes[0])&&distance(p,other.p)<5.8)connect(other);
    }
   }
   const key=col+','+row;
   if(!cells.has(key))cells.set(key,[]);
   cells.get(key).push(node);nodes.push(node);prev=node;
  }
 }
 const nearest=p=>{
  let best=Infinity,result;
  for(const n of nodes){
   const d=(n.p.x-p.x)**2+(n.p.z-p.z)**2;
   if(d<best){best=d;result=n;}
  }
  return result;
 };
 let end;
 return (p,target)=>{
  const direct=distance(p,target);
  if(direct<33)return [target];
  const dest=nearest(target),start=nearest(p);
  if(dest!==end){
   end=dest;
   for(const n of nodes){n.d=Infinity;n.next=null;}
   dest.d=0;
   const pending=new Set([dest]);
   while(pending.size){
    let current;
    for(const n of pending)if(!current||n.d<current.d)current=n;
    pending.delete(current);
    for(const [other,cost] of current.links){
     if(other.d<=current.d+cost)continue;
     other.d=current.d+cost;other.next=current;pending.add(other);
    }
   }
  }
  if(!Number.isFinite(start.d)||distance(p,start.p)+start.d+distance(target,end.p)>direct*2.8)return [target];
  const route=[];
  for(let n=start;n;n=n.next)route.push(n.p);
  route.push(target);
  return route;
 };
}
