struct Scene { size: vec2f, time: f32, tilt: f32, turn: f32, hue: f32 }
@group(0) @binding(0) var<uniform> u: Scene;
@vertex fn vertex(@builtin(vertex_index) n: u32) -> @builtin(position) vec4f {
  let q=vec2f(f32((n<<1u)&2u),f32(n&2u));
  return vec4f(q*2.-1.,0.,1.);
}
fn rot(a:f32)->mat2x2f {return mat2x2f(cos(a),sin(a),-sin(a),cos(a));}
fn field(v:vec3f)->f32{
 let a=rot(0.39+u.time*0.19)*v.xy;
 let b=rot(-0.49+u.tilt+0.20*sin(u.time*0.52))*vec2f(a.y,v.z);
 let c=rot(0.3+u.turn+0.25*sin(u.time*0.35))*vec2f(a.x,b.y);
 let p=vec3f(c.x,b.x,c.y);
 let r=length(p.xy);
 let t=atan2(p.y,p.x)*1.5;
 let q=rot(t)*vec2f(r-0.925,p.z);
 let s=vec2f(abs(q.x)-0.427,q.y);
 return length(s)-0.318;
}
fn normal(p:vec3f)->vec3f {
 let h=vec2f(0.0015,0.);
 return normalize(vec3f(field(p+h.xyy)-field(p-h.xyy),field(p+h.yxy)-field(p-h.yxy),field(p+h.yyx)-field(p-h.yyx)));
}
fn band(x:f32,w:f32)->f32{return 1.-smoothstep(0.0,w,abs(x));}
fn spectrum(t:f32)->vec3f {
 return 0.53+0.47*cos(6.28318*(t+vec3f(.02,.35,.64)));
}
fn coat(p:vec3f,n:vec3f,d:vec3f)->vec3f {
 let r=reflect(d,n);
 let f=1.-clamp(dot(n,-d),0.,1.);
 let x=0.78*r.y-0.38*r.x+0.23*r.z+0.10*sin(p.x*3.+r.z*5.+u.time*0.45);
 let h=r.x+0.29*r.z+0.1*p.y;
 let k=0.5+0.5*sin(2.4*p.x+4.*p.y+u.time*0.56);
 let col=spectrum(.18+.21*h+.17*p.y+.23*f+u.hue);
 var l=vec3f(.009,.013,.028)+vec3f(.05,.07,.15)*(.5+.5*r.y);
 l+=vec3f(.7,.82,.99)*band(x-.37,.35)*.77;
 l+=vec3f(1.05,1.04,1.01)*band(x-.52,.11);
 l+=vec3f(.17,.18,.26)*band(x+.13,.15);
 l+=vec3f(.82,.88,1.)*band(x+.19,.026);
 l+=vec3f(.08,.14,.95)*band(x+.54,.31);
 l+=vec3f(.23,.70,1.)*band(x+.43,.085);
 l+=vec3f(.92,.97,.99)*band(h+.7,.13)*smoothstep(-.4,.42,r.z);
 l+=vec3f(.96,.97,1.)*band(h-.68,.028);
 l+=spectrum((x+.93)*1.48+u.hue+.02*p.y)*band(x+.83,.24)*1.25;
 l+=spectrum((h-.14)*1.22+.2+u.hue)*band(h-.25,.31)*smoothstep(.15,.83,-r.z);
 l+=col*band(x-.05,.08)*(.2+.75*k);
 l=mix(l,l*col*1.45,.29+.35*f);
 l+=pow(f,3.)*vec3f(.75,.83,1.);
 let occ=clamp(field(p+n*.26)/.26,.0,1.)*.65+.35;
 return l*occ;
}
@fragment fn fragment(@builtin(position) pos:vec4f) -> @location(0) vec4f {
 let uv=(pos.xy-u.size*.5)/u.size.y*3.48;
 let eye=vec3f(uv.x,-uv.y,3.);
 let dir=normalize(vec3f(uv.x,-uv.y,-11.));
 var t=1.;
 for(var i=0;i<136;i++){
  let p=eye+t*dir;
  let sd=field(p);
  if(sd<.0007){
    let n=normal(p);
    let rgb=coat(p,n,dir);
    return vec4f(pow(clamp(rgb,vec3f(0.),vec3f(1.)),vec3f(.79)),1.);
  }
  t+=sd*clamp(length(p.xy)*.78,.24,.55);
  if(t>5.3){break;}
 }
 return vec4f(0.);
}
