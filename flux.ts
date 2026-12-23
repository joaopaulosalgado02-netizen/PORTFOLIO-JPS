import * as T from 'three'
export const U = {
  time: { value: 0 },
  action: { value: 0 },
  dark: { value: 0 },
  hit: { value: new T.Vector3(0, 0, 0) },
  width: { value: 820 },
}
export const header = `
 uniform float time,action,dark,width;
 uniform vec3 hit;
 const float pi=3.14159265;
 mat2 rot(float a){
  float c=cos(a),s=sin(a);
  return mat2(c,s,-s,c);
 }

`
export function material(v: string, f: string) {
  return new T.ShaderMaterial({ uniforms: U, vertexShader: header + v, fragmentShader: header + f })
}

import { random } from './particles'
export function flux(spots: number[]) {
  const g = new T.BufferGeometry()
  const rng = random()
  const total = 112000
  const pos = [],
    dest = []
  for (let i = 0; i < total; i++) {
    const u = (i % 700) / 700,
      v = Math.floor(i / 700) / 160
    const index = spots[Math.floor(rng() * spots.length)]
    pos.push(u, v, rng())
    dest.push(
      ((index % 780) - 390) * 0.00925,
      (201 - Math.floor(index / 780)) * 0.00925,
      (rng() - 0.5) * 0.56,
    )
  }
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('target', new T.Float32BufferAttribute(dest, 3))
  const mat = material(
    `
  attribute vec3 target;
  varying float intensity,alpha,m,shine;
  void main(){
   float s=position.z, t=time*.38;
   float a=position.x*2.*pi;
   float b=position.y*2.*pi;
   float j=fract(s*443.22);
   float scatter=.004+.33*pow(s,13.);
   float u=a+t+.42*sin(b*2.+t)+scatter*(j-.5);
   float v=b+.85*sin(3.*a-t*1.3)+.46*cos(b*2.+a*3.+t);
   float rr=2.13+.46*sin(3.*u+.48*cos(2.*v)+t)+.89*cos(v)+.095*sin(5.*v+3.*u+t);
   float z=1.22*sin(v)+.98*cos(2.*u+v+t*.37);
   vec3 p=vec3(rr*cos(u),rr*sin(u),z);
   p.yz=rot(.48+.17*sin(u+t))*p.yz;
   p.xz=rot(-.36+.28*sin(2.*u+t))*p.xz;
   p+=scatter*vec3(sin(j*72.),cos(s*93.),cos(j*47.));
   p*=.932;
   float f=smoothstep(.0,1.,clamp(action*1.35-j*.35,0.,1.));
   vec3 dest=target;
   dest.z+=.12*sin(time*2.+dest.x*1.6);
   vec3 q=mix(p,dest,f);
   q.xy=rot(sin(f*pi)*1.3)*q.xy;
   q+=sin(f*pi)*vec3(cos(u*6.+s),sin(v*9.),cos(u*4.))*.89;
   q.xy*=min(1.,3.82/max(.01,length(q.xy)));
   vec4 view=modelViewMatrix*vec4(q,1.);
   vec2 d=view.xy-hit.xy;
   float force=hit.z*exp(-dot(d,d)*1.7);
   view.xy+=force*(rot(force*1.4)*d*2.);
   view.z+=force*.7;
   gl_Position=projectionMatrix*view;
   float depth=smoothstep(-13.8,-10.2,view.z);
   intensity=.08+.85*depth+.2*force;
   m=.5+.5*sin(v*2.+u*.85+sin(b*3.)+t);
   shine=.5+.5*sin(q.x*1.85+q.y*1.06-time*2.6);
   float size=1.15+1.65*depth+2.32*pow(j,16.);
   gl_PointSize=max(1.,size*width/780.);
   alpha=(.28+.63*depth)*(1.-s*.26)*mix(1.,.92,f);
 }`,
    `
 varying float intensity,alpha,m,shine;
 void main(){
   float r=length(gl_PointCoord-.5)*2.;
   if(r>1.)discard;
   vec3 fire=mix(vec3(.85,.16,.018),vec3(1.,.44,.047),intensity);
   vec3 ink=mix(vec3(.07,.055,.035),vec3(.33,.11,.036),intensity);
   vec3 col=mix(ink,fire,smoothstep(.23,.71,m));
   col=mix(col,vec3(1.,.83,.46),smoothstep(.87,1.15,intensity)*m*m);
   col=mix(col,mix(vec3(.85,.135,.009),vec3(1.,.56,.13),m)*(.22+.53*intensity),dark);
   vec3 logo=mix(vec3(.25,.043,.005),vec3(1.,.31,.008),.14+.74*m+.20*shine);
   logo=mix(logo,vec3(.93,.15,.012)+vec3(.16,.26,.043)*m+vec3(.08,.17,.044)*pow(shine,6.),dark);
   col=mix(col,logo,smoothstep(.54,1.,action));
   gl_FragColor=vec4(col,alpha*(1.-smoothstep(.48,1.,r)));
 }`,
  )
  mat.transparent = true
  mat.depthWrite = false
  const points = new T.Points(g, mat)
  points.frustumCulled = false
  return {
    object: points,
    update(t: number, a: number) {
      points.rotation.set(-0.07 + 0.15 * Math.sin(t * 0.38), 0.13 * Math.sin(t * 0.53), -0.15 * (1 - a))
      mat.blending = document.documentElement.classList.contains('dark')
        ? T.AdditiveBlending
        : T.NormalBlending
    },
  }
}
