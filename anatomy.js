import * as T from 'three';

// Shared relief atlas. Staggered plates catch raking light on the head and flanks.
export function scaleRelief() {
  const c=document.createElement('canvas'); c.width=c.height=4096;
  const ctx=c.getContext('2d');ctx.fillStyle='#535353';ctx.fillRect(0,0,4096,4096);
  for(let row=-1;row<=96;row++) for(let col=-1;col<=64;col++){
    const x=(col+(row&1)*.5)*64,y=row*4096/96;
    const grain=Math.sin(col*17.2+row*41.9)*15;
    const g=ctx.createLinearGradient(x,y-24,x+8,y+28);
    g.addColorStop(0,'#626262');g.addColorStop(.6,'rgb('+[155+grain,155+grain,155+grain].join(',')+')');g.addColorStop(1,'#393939');
    ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(x-32,y-17);ctx.quadraticCurveTo(x,y-33,x+32,y-17);ctx.quadraticCurveTo(x+32,y+10,x,y+29);ctx.quadraticCurveTo(x-31,y+12,x-32,y-17);ctx.fill();
  }
  const tex=new T.CanvasTexture(c);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4;return tex;
}

// Elliptical cross-sections form the brow, cheekbones and tapering muzzle.
export function skull(sections){
 const xyz=[],uv=[],idx=[],n=32;
 sections.forEach(([x,y,width,height],i)=>{
 for(let k=0;k<=n;k++){const a=k/n*Math.PI*2;xyz.push(x,y+height*Math.sin(a),width*Math.cos(a));uv.push(i/(sections.length-1),k/n);
 if(i&&k){const b=i*(n+1)+k;idx.push(b-n-2,b-1,b,b-n-2,b,b-n-1)}}});
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g;
}
export function sky(scene){
 const material=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{clock:{value:0}},vertexShader:'varying vec3 dir; void main(){dir=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=p.xyww;}',fragmentShader:`
 varying vec3 dir;uniform float clock;
 float hash(vec2 p){return fract(sin(dot(p,vec2(45.73,73.17)))*43758.54);}
 float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
 void main(){vec3 d=normalize(dir);float h=max(.0,d.y);vec2 p=d.xz/(h+.16)*2.+clock*.012;float f=0.,w=.5;for(int i=0;i<6;i++){f+=w*noise(p);p=p*2.07+3.5;w*=.5;}vec3 c=mix(vec3(.81,.81,.72),vec3(.29,.48,.65),sqrt(h));c=mix(c,mix(vec3(.59,.62,.63),vec3(.99,.96,.85),smoothstep(.45,.77,f)),smoothstep(.43,.68,f)*smoothstep(-.02,.16,d.y));gl_FragColor=vec4(c,1.);}`});
 const dome=new T.Mesh(new T.SphereGeometry(1,32,18),material);dome.frustumCulled=false;dome.renderOrder=-10;scene.add(dome);return material.uniforms.clock;
}
