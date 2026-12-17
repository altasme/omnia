// Original raymarched glass molecule over water. No textures, no libraries. Authored for Omnia.
export const VERT = `#version 300 es
in vec2 aPos; void main(){ gl_Position = vec4(aPos, 0.0, 1.0); }`;

export const FRAG = `#version 300 es
precision highp float;
uniform vec2 uRes; uniform float uTime; uniform vec2 uMouse; uniform vec2 uOffset; uniform float uScale; uniform float uFade;
out vec4 outColor;

const vec3 EMERALD = vec3(0.0235, 0.3059, 0.2706);
const float WATER_Y = -1.55;
float gobAmt = 0.0; // dark studio panels only appear in reflections and refractions, never in the direct background

mat2 rot(float a){ float c=cos(a), s=sin(a); return mat2(c,-s,s,c); }

// molecule group
vec3 gA = vec3(-0.78,-0.28,0.0); const float rA = 0.98;
vec3 gB = vec3( 1.12, 0.62,0.0); const float rB = 0.60;

float sdCap(vec3 p, vec3 a, vec3 b, float r){ vec3 pa=p-a, ba=b-a; float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.); return length(pa-ba*h)-r; }
float smin(float a, float b, float k){ float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*0.25; }

vec3 groupP(vec3 p){
  p.y -= 0.95 + 0.08*sin(uTime*0.7);
  p.xz *= rot(uTime*0.18 + uMouse.x*0.55);
  p.yz *= rot(-0.12 + uMouse.y*0.25);
  p.xy *= rot(-0.30);
  return p;
}
float bubbles(vec3 p){
  float d = 1e3;
  for(int i=0;i<7;i++){
    float fi=float(i);
    vec3 c = vec3(abs(cos(fi*2.39+uTime*0.07))*(2.0+0.28*fi)+0.5, -0.9+mod(uTime*0.11+fi*0.37,2.6)+0.2*sin(fi*5.1), sin(fi*1.7)*1.3);
    d = min(d, length(p-c)-(0.07+0.035*mod(fi*1.618,3.0)));
  }
  return d;
}
float map(vec3 p){
  vec3 q = groupP(p);
  float d = length(q-gA)-rA;
  d = min(d, length(q-gB)-rB);
  d = smin(d, sdCap(q,gA,gB,0.16), 0.22);
  return min(d, bubbles(p));
}
vec3 calcN(vec3 p){
  const vec2 e = vec2(1.,-1.)*0.0035;
  return normalize(e.xyy*map(p+e.xyy)+e.yyx*map(p+e.yyx)+e.yxy*map(p+e.yxy)+e.xxx*map(p+e.xxx));
}
float march(vec3 ro, vec3 rd, float side, int steps){
  float t=0.02;
  for(int i=0;i<96;i++){
    if(i>=steps) break;
    float d = side*map(ro+rd*t);
    if(d<0.0012) return t;
    t += d*0.9;
    if(t>16.) break;
  }
  return -1.;
}

float waveH(vec2 p){
  float h = 0.0;
  h += 0.060*sin(p.x*1.3 + uTime*0.55 + sin(p.y*0.8)*1.2);
  h += 0.040*sin(p.y*1.9 - uTime*0.45 + p.x*0.6);
  h += 0.022*sin((p.x+p.y)*3.1 + uTime*0.9);
  vec2 c = p - vec2(-0.35, 0.0);
  float r = length(c);
  h += 0.07*sin(r*9.0 - uTime*2.2)*exp(-r*0.9);
  return h;
}
vec3 waterN(vec2 p){
  float e=0.02;
  float h=waveH(p);
  return normalize(vec3(-(waveH(p+vec2(e,0.))-h)/e, 1.0, -(waveH(p+vec2(0.,e))-h)/e));
}
float caustic(vec2 p){
  float t = uTime*0.35;
  vec2 q = p*1.6;
  float c = 0.0;
  for(int i=0;i<3;i++){
    q += vec2(sin(q.y*1.3+t), cos(q.x*1.1-t))*0.55;
    c += abs(sin(q.x*2.0)*sin(q.y*2.0));
  }
  return pow(1.0-clamp(c/3.0,0.,1.), 5.0);
}

vec3 sky(vec3 rd){
  float y = clamp(rd.y, -1., 1.);
  vec3 hor = vec3(0.86,0.94,0.92);
  vec3 top = vec3(0.985,0.995,0.99);
  vec3 c = mix(hor, top, smoothstep(0.0,0.7,y));
  // softboxes: big key upper left, strip right
  float key = exp(-pow(length((rd.xy-vec2(-0.55,0.55))*vec2(1.1,1.6)),2.0)*3.0);
  float strip = smoothstep(0.06,0.0,abs(rd.x-0.62))*smoothstep(-0.1,0.35,rd.y)*smoothstep(0.95,0.5,rd.y);
  c += vec3(1.0)*key*0.35 + vec3(0.9,1.0,0.98)*strip*0.7;
  // dark gobos left and right give the glass its edges
  float gob = smoothstep(0.52,0.86,abs(rd.x)) * smoothstep(-0.2,0.15,rd.y+0.25);
  c = mix(c, vec3(0.02,0.20,0.18), gob*0.82*gobAmt);
  return c;
}
vec3 water(vec3 ro, vec3 rd){
  float t = (WATER_Y-ro.y)/rd.y;
  vec3 p = ro+rd*t;
  vec3 n = waterN(p.xz);
  vec3 r = reflect(rd,n); r.y = abs(r.y);
  float f = 0.03 + 0.97*pow(1.0-max(dot(-rd,n),0.),5.0);
  vec3 deep = vec3(0.01,0.23,0.21);
  vec3 shallow = vec3(0.30,0.62,0.58);
  vec3 body = mix(shallow, deep, smoothstep(0.02,0.30,-rd.y));
  body += vec3(0.55,0.95,0.85)*caustic(p.xz*0.9)*0.55;
  gobAmt = 0.55;
  vec3 col = mix(body, sky(r), clamp(f*1.05,0.,1.));
  vec3 rr0 = reflect(rd,n);
  if(rr0.y>0.0){
    vec3 oc = p-vec3(0.0,0.6,0.0); float bb = dot(oc,rr0); float cc = dot(oc,oc)-4.6*4.6;
    if(bb<0.0 && bb*bb-cc>0.0){
      float tm = march(p+n*0.01, rr0, 1.0, 44);
      if(tm>0.0){
        vec3 qq = p+rr0*tm; vec3 nn = calcN(qq);
        float fr = pow(1.0-max(dot(nn,-rr0),0.),2.0);
        vec3 mc = mix(vec3(0.16,0.58,0.53), sky(reflect(rr0,nn)), fr*0.7);
        col = mix(col, mc, 0.42+0.4*f);
      }
    }
  }
  vec3 L = normalize(vec3(-0.5,0.55,-0.65));
  float glint = pow(max(dot(reflect(rd,n),L),0.),180.0);
  col += vec3(1.0,1.0,0.97)*glint*2.2;
  float haze = exp(-t*0.045);
  return mix(vec3(0.84,0.93,0.91), col, haze);
}
vec3 env(vec3 ro, vec3 rd){
  if(rd.y < -0.0005) return water(ro, rd);
  return sky(rd);
}

void main(){
  vec2 uv = (gl_FragCoord.xy - 0.5*uRes)/uRes.y;
  uv -= uOffset;
  vec3 ro = vec3(0.0, 0.55, 6.2);
  vec3 rd = normalize(vec3(uv*1.0/uScale, -1.65));
  rd.yz *= rot(0.10);
  vec3 col = env(ro, rd);
  gobAmt = 1.0;

  // bounding sphere of the whole scene
  vec3 bc = vec3(0.0,0.1,0.0); float br = 4.6;
  vec3 oc = ro-bc; float b = dot(oc,rd); float c = dot(oc,oc)-br*br; float h = b*b-c;
  if(h>0.0){
    float t = march(ro, rd, 1.0, 90);
    if(t>0.0){
      vec3 p = ro+rd*t; vec3 n = calcN(p);
      float fres = pow(1.0-max(dot(n,-rd),0.),2.2);
      vec3 refl = env(p, reflect(rd,n));
      vec3 rr = refract(rd, n, 1.0/1.45);
      vec3 q = p - n*0.01;
      float t2 = march(q, rr, -1.0, 56); if(t2<0.) t2 = 0.8;
      vec3 p2 = q + rr*t2;
      vec3 n2 = -calcN(p2);
      vec3 tr = vec3(0.);
      for(int k=0;k<3;k++){
        float eta = 1.435 + 0.014*float(k);
        vec3 ro2 = refract(rr, n2, eta);
        if(dot(ro2,ro2)<0.001) ro2 = reflect(rr,n2);
        vec3 e = env(p2, ro2);
        if(k==0) tr.r=e.r; else if(k==1) tr.g=e.g; else tr.b=e.b;
      }
      vec3 absorb = exp(-vec3(1.05,0.32,0.42)*t2*0.62);
      vec3 glass = tr*absorb;
      glass += vec3(0.02,0.10,0.09)*(1.0-exp(-t2*0.6));          // faint body color
      float edge = pow(1.0-abs(dot(n,rd)),2.0);
      glass = mix(glass, refl, clamp(fres*1.0+0.05,0.,1.));
      glass += vec3(0.7,1.0,0.95)*edge*0.06;
      col = glass;
    }
  }
  // drain the water into the brand emerald at the bottom edge so the next section continues it
  float yb = gl_FragCoord.y/uRes.y;
  col = mix(EMERALD, col, smoothstep(0.0, 0.17, yb)*0.97+0.03*0.0);
  col = mix(col, EMERALD, (1.0-smoothstep(0.0,0.17,yb))*uFade);
  col = pow(col, vec3(0.98));
  outColor = vec4(col, 1.0);
}`;
