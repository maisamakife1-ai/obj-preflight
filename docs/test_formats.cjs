// Run with node docs/test_formats.cjs
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const test=require('node:test');
const load=(file,name)=>vm.runInThisContext(fs.readFileSync(__dirname+'/'+file+'.js','utf8')+'\n'+name);
const parseScene=load('gltf','readGLTF'),geo=load('geometry','Geo');
const data=Buffer.alloc(40);
data.set(new Uint8Array(new Float32Array([0,0,0,1,0,0,0,1,0]).buffer));
data.set([0,1,2],36);
const scene={asset:{version:'2.0'},scenes:[{nodes:[0]}],nodes:[{translation:[2,0,0],children:[1]},{mesh:0,scale:[-1,1,1]}],
 meshes:[{primitives:[{attributes:{POSITION:0},indices:1}]}],
 buffers:[{byteLength:40}],bufferViews:[{buffer:0,byteLength:36},{buffer:0,byteOffset:36,byteLength:3}],
 accessors:[{bufferView:0,componentType:5126,count:3,type:'VEC3',min:[0,0,0],max:[1,1,0]},{bufferView:1,componentType:5121,count:3,type:'SCALAR'}]};
function glb(){
 const text=JSON.stringify(scene), json=Buffer.from(text.padEnd(Math.ceil(text.length/4)*4));
 const b=Buffer.alloc(28+json.length+data.length);
 [0x46546c67,2,b.length,json.length,0x4e4f534a].forEach((v,i)=>b.writeUInt32LE(v,4*i));
 b.set(json,20);b.writeUInt32LE(data.length,20+json.length);b.writeUInt32LE(0x004e4942,24+json.length);b.set(data,28+json.length);return b;
}
function file(name,b){return Object.assign(new Blob([b]),{name});}
const json=g=>file('test.gltf',JSON.stringify(g));
test('nested transforms and mirrored winding in GLB',async()=>{
 const m=geo.parse(await parseScene(file('test.glb',glb())));
 assert.deepEqual(m.v,[[2,0,0],[1,0,0],[2,1,0]]);
 assert.deepEqual(m.f,[[0,2,1]]);
});
test('embedded and paired binary glTF',async()=>{
 const g=structuredClone(scene);
 g.buffers[0].uri='test.bin';
 const s=await parseScene(json(g),[file('test.bin',data)]);
 g.buffers[0].uri='data:application/octet-stream;base64,'+data.toString('base64');
 assert.equal(await parseScene(json(g)),s);
});
test('missing or ambiguous companion buffers explain how to import a paired glTF',async()=>{
 const g=structuredClone(scene);
 g.buffers[0].uri='test.bin';
 const guidance=/Select the matching local \.bin alongside the \.gltf, or export GLB/;
 await assert.rejects(parseScene(json(g),[]),guidance);
 await assert.rejects(parseScene(json(g),[file('test.bin',data),file('test.bin',data)]),guidance);
});
test('reject remote, out of bounds, cycles and truncated GLB',async()=>{
 const g=structuredClone(scene);
 g.buffers[0].uri='https://invalid.example/test.bin';
 await assert.rejects(parseScene(json(g)));
 g.buffers[0].uri='data:application/octet-stream;base64,'+data.toString('base64');
 g.accessors[0].count=20;
 await assert.rejects(parseScene(json(g)));
 g.accessors[0].count=3;g.nodes[0].children=[0];
 await assert.rejects(parseScene(json(g)));
 await assert.rejects(parseScene(file('test.glb',glb().subarray(0,24))));
});
test('weld duplicate triangle across split indices without modifying input',()=>{
 const m=geo.parse('v 0 0 0\nv 1 0 0\nv 0 1 0\nv 0 0 0\nf 1 2 3\nf 4 2 3');
 const r=geo.repair(m);
 assert.equal(m.f.length,2);assert.equal(r.f.length,1);assert.equal(r.v.length,3);
});
test('non-indexed triangle primitives use sequential positions and reject incomplete triangles',async()=>{
 const g=structuredClone(scene);
 delete g.meshes[0].primitives[0].indices;
 g.buffers[0].uri='data:application/octet-stream;base64,'+data.toString('base64');
 const m=geo.parse(await parseScene(json(g)));
 assert.deepEqual(m.v,[[2,0,0],[1,0,0],[2,1,0]]);
 assert.deepEqual(m.f,[[0,2,1]]);
 g.accessors[0].count=2;
 await assert.rejects(parseScene(json(g)),/Check triangle layout or split this model\./);
});
if(process.env.WRITE_FIXTURE)fs.writeFileSync('/tmp/test.glb',glb());
function textured(){
  const g=structuredClone(scene);
  g.buffers[0]={byteLength:64,uri:'quad.bin'};
  g.bufferViews.push({buffer:0,byteOffset:40,byteLength:24});
  g.accessors.push({bufferView:2,componentType:5126,count:3,type:'VEC2'});
  const p=g.meshes[0].primitives[0];
  p.attributes.TEXCOORD_0=2;p.material=0;
  g.materials=[{pbrMetallicRoughness:{baseColorTexture:{index:0},roughnessFactor:0.42}}];
  g.images=[{uri:'tile.png'}];g.textures=[{source:0}];
  return g;
}
const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=','base64');
const companions=[file('tile.png',png),file('quad.bin',Buffer.concat([data,Buffer.from(new Float32Array([0,0,1,0,0,1]).buffer)]))];
const pack=(f,files=companions)=>parseScene(f,files,(g,b,s)=>packScene(g,b,s,files,async()=>[1,1]));
test('pack a paired scene twice with exact PNG bytes, UVs, transforms and materials',async()=>{
  const g=textured(),source=json(g);
  let packed=await pack(source);
  for(let i=0;i<2;i++){
    const b=Buffer.from(await packed.arrayBuffer()),end=20+b.readUInt32LE(12);
    const doc=JSON.parse(b.subarray(20,end));
    assert.deepEqual(doc.materials,g.materials);
    assert.deepEqual(doc.nodes,g.nodes);
    assert.equal(doc.meshes[0].primitives[0].material,0);
    assert.equal(doc.meshes[0].primitives[0].attributes.TEXCOORD_0,1);
    assert(!JSON.stringify(doc).includes('"uri"'));
    const v=doc.bufferViews[doc.images[0].bufferView];
    assert.deepEqual(b.subarray(end+8+v.byteOffset,end+8+v.byteOffset+v.byteLength),png);
    const glbFile=file('packed.glb',b);
    assert.equal(await parseScene(glbFile),await parseScene(source,companions));
    if(!i)packed=await pack(glbFile,[]);
  }
});
test('GLB packing rejects missing, remote, ambiguous, oversized and malformed references',async()=>{
  for(const uri of ['https://example.invalid/a.png','../tile.png','absent.jpg','data:image/svg+xml;base64,AA==']){
    const g=textured();g.images[0].uri=uri;
    await assert.rejects(pack(json(g)));
  }
  await assert.rejects(pack(json(textured()),[...companions,companions[0]]));
  for(const breakIt of [g=>g.textures[0].source=9,g=>g.accessors[2].count=4,
    g=>g.nodes[0].extensions={},g=>g.accessors[2].count=16777216,
    g=>delete g.meshes[0].primitives[0].attributes.TEXCOORD_0]){
    const g=textured();breakIt(g);await assert.rejects(pack(json(g)));
  }
});

function grid(side=9){
  const xyz=[],uv=[],ids=[];
  for(let y=0;y<side;y++)for(let x=0;x<side;x++){
    const j=side*y+x;
    xyz.push([x,y,0]);uv.push([x/(side-1),y/(side-1)]);
    if(x&&y)ids.push(j-side-1,j-side,j,j-side-1,j,j-1);
  }
  return {xyz,uv,ids};
}
test('reduction keeps the border, winding and both mirrored UV charts',async()=>{
  const {xyz,uv,ids}=grid();
  const charts=[uv,uv.map(([u,v])=>[1-u,v])];
  const reduced=await simplifyPrimitive(ids,xyz,charts,.5);
  assert.deepEqual(await simplifyPrimitive(ids,xyz,charts,.5),reduced);
  assert(reduced.length<ids.length&&reduced.length>=ids.length/2);
  xyz.forEach(([x,y],i)=>{if(!x||!y||x===8||y===8)assert(reduced.includes(i))});
  let sum=0;
  for(let i=0;i<reduced.length;i+=3){
    const [a,b,c]=reduced.slice(i,i+3).map(j=>xyz[j]);
    const d=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]);
    assert(d>0);sum+=d;
  }
  assert.equal(sum,128);
});
test('isolated triangles, singular UV charts and the 100% setting stay intact',async()=>{
  const {xyz,ids}=grid();
  assert.deepEqual(await simplifyPrimitive(ids,xyz,[],1),ids);
  assert.deepEqual(await simplifyPrimitive(ids,xyz,[xyz.map(()=>[0,0])],.25),ids);
  assert.deepEqual(await simplifyPrimitive([0,1,10],xyz,[],.1),[0,1,10]);
});
test('two materials stay assigned, texture payload and per-vertex UVs survive reduction',async()=>{
  const {xyz,uv,ids}=grid();
  const g=textured(),chunks=[new Float32Array(xyz.flat()),new Uint16Array(ids),new Float32Array(uv.flat())];
  let offset=0;
  g.bufferViews=chunks.map(({byteLength},i)=>{
    const byteOffset=offset;offset+=byteLength;g.accessors[i].count=i===1?ids.length:xyz.length;
    return {buffer:0,byteOffset,byteLength};
  });
  g.accessors[1].componentType=5123;
  g.buffers[0].byteLength=offset;
  g.materials.push({name:'Second',doubleSided:true});
  g.meshes[0].primitives.push({...g.meshes[0].primitives[0],material:1});
  const files=[companions[0],file('quad.bin',new Blob(chunks))];
  const run=ratio=>parseScene(json(g),files,(doc,b,s)=>packScene(doc,b,s,files,async()=>[1,1],ratio));
  await assert.rejects(run(NaN));await assert.rejects(run(0));await assert.rejects(run(1.01));
  const out=Buffer.from(await (await run(.5)).arrayBuffer());
  const end=20+out.readUInt32LE(12),doc=JSON.parse(out.subarray(20,end)),start=end+8;
  assert.deepEqual(doc.materials,g.materials);
  assert.deepEqual(doc.meshes[0].primitives.map(p=>p.material),[0,1]);
  const v=doc.bufferViews[doc.images[0].bufferView];
  assert.deepEqual(out.subarray(start+v.byteOffset,start+v.byteOffset+v.byteLength),png);
  for(const p of doc.meshes[0].primitives){
    assert(doc.accessors[p.indices].count<ids.length);
    const pos=doc.accessors[p.attributes.POSITION],tex=doc.accessors[p.attributes.TEXCOORD_0];
    assert.equal(pos.count,tex.count);
    for(let i=0;i<pos.count;i++)for(let k=0;k<2;k++){
      const read=(a,n)=>out.readFloatLE(start+doc.bufferViews[a.bufferView].byteOffset+4*(i*n+k));
      assert.equal(read(pos,3)/8,read(tex,2));
    }
  }
});

const stl=load('optimize','stlText');
test('binary and ASCII STL round trip. Reject nonfinite coordinates and truncated facets',async()=>{
  const ascii='solid x\nfacet normal 0 0 1\nouter loop\nvertex 0 0 0\nvertex 1 0 0\nvertex 0 1 0\nendloop\nendfacet\nendsolid x';
  const input=new TextEncoder().encode(ascii);
  const m=geo.parse(stl(input.buffer));
  assert.equal(m.f.length,1);
  const b=await binarySTL(m).arrayBuffer();
  assert.deepEqual(geo.parse(stl(b)).v,m.v);
  assert.throws(()=>stl(b.slice(0,-1)));
  const prefixed=b.slice(0);
  new Uint8Array(prefixed).set(new TextEncoder().encode('solid sample'));
  const parsed=geo.parse(stl(prefixed));
  assert.deepEqual(parsed.v,m.v);
  assert.deepEqual(parsed.f,m.f);
  assert.throws(()=>stl(prefixed.slice(0,-1)));
  new DataView(b).setFloat32(96,Infinity,true);
  assert.throws(()=>stl(b));
  assert.throws(()=>stl(new TextEncoder().encode(ascii.replace('endloop','vertex 0 2 1')).buffer));
  assert.throws(()=>stl(new Uint8Array(84).buffer));
});
test('only dedicated base color images enter compression, larger results are ignored',async()=>{
  const g=textured();
  let calls=0;
  const run=()=>parseScene(json(g),companions,(doc,b,s)=>packScene(doc,b,s,companions,
    async()=>[1,1],1,async bytes=>{calls++;return new Uint8Array(bytes.length+1)}));
  const baseline=await pack(json(g));
  assert.deepEqual(await (await run()).arrayBuffer(),await baseline.arrayBuffer());
  assert.equal(calls,1);
  g.materials[0].normalTexture={index:0};
  await run();
  assert.equal(calls,1);
});
test('scores and reduction targets are bounded by the selected budget',()=>{
  assert.equal(autoTarget(20000,8000),40);
  assert.equal(autoTarget(10,8000),100);
  assert.equal(autoTarget(19,100),100);
  assert.equal(autoTarget(20,100),75);
  assert.equal(autoTarget(100,49),45);
  assert.equal(autoTarget(100000,1),5);
  assert.equal(budgetScore(16000,8000),50);
  assert.equal(budgetScore(5,8000),100);
});

test('reject PNG side and pixel limits before decoding',async()=>{
 const io=load('io','IO');
 for(const [width,height] of [[16385,1],[1,16385],[8000,4001]]){
  const header=Buffer.alloc(45);
  header.set([137,80,78,71,13,10,26,10]);
  header.writeUInt32BE(13,8);
  header.write('IHDR',12);
  header.writeUInt32BE(width,16);
  header.writeUInt32BE(height,20);
  header.write('IDAT',37);
  await assert.rejects(io.image(new Blob([header])),
   {message:'Texture limit is 32 megapixels and 16,384 pixels per side.'},width+'x'+height);
 }
});
