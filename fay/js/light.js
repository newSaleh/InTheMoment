// The renderer. Leaves are drawn as an occluder at three depths; then, for every point on the
// wall, the visible disc of the source is integrated through window and leaves. That is what makes
// round coins of light under a full sun, and crescents during an eclipse.
const Light = canvas => {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'default' });
  if (!gl) return null;
  const HF = !!gl.getExtension('EXT_color_buffer_float') || !!gl.getExtension('EXT_color_buffer_half_float');
  const OW = 2048, OH = 1024, K = 2 * Math.PI / 600;

  const bend = `
  uniform float uT,uW; const float K=${K};
  vec2 sway(vec2 r,float ph,float amp){
    float n1=floor(190.+70.*fract(ph*1.7)), n2=floor(330.+110.*fract(ph*2.9));
    float g=.35+uW;
    float a=amp*(uW*.045+g*(.022*sin(K*n1*uT+ph)+.010*sin(K*n2*uT+ph*2.3)))*min(1.6,.25+length(r)*.62);
    float c=cos(a),s=sin(a); return vec2(c*r.x-s*r.y,s*r.x+c*r.y);
  }`;
  const VL = `#version 300 es
  layout(location=0) in vec2 aV; layout(location=1) in vec4 aA; layout(location=2) in vec4 aB; layout(location=3) in vec2 aC;
  uniform float uX;${bend}
  void main(){
    float ph=aB.z, n=floor(520.+620.*fract(ph*3.1));
    float fl=(.05+.22*uW)*sin(K*n*uT+ph*5.)+(.03+.10*uW)*sin(K*floor(n*1.73)*uT+ph);
    float a=aB.x+fl, tw=mix(1.,cos(ph*1.3+fl*2.4),.55);
    vec2 v=aV*vec2(1.,aB.w*tw)*aB.y; float c=cos(a),s=sin(a);
    vec2 p=aA.xy+sway(aA.zw,aC.x,aC.y)+vec2(c*v.x-s*v.y,s*v.x+c*v.y);
    gl_Position=vec4((p.x+uX)/4.,p.y/2.,0,1);
  }`;
  const VW = `#version 300 es
  layout(location=0) in vec2 aV; layout(location=1) in vec4 aA; layout(location=2) in vec4 aB; layout(location=3) in vec2 aC;
  uniform float uX;${bend}
  void main(){
    vec2 a=sway(aA.xy,aC.x,aC.y),b=sway(aA.zw,aC.x,aC.y),d=normalize(b-a+1e-5),n=vec2(-d.y,d.x);
    float w=mix(aB.z,aB.w,aV.x);
    vec2 p=aB.xy+mix(a,b,aV.x)+n*w*aV.y+d*w*.5*(aV.x*2.-1.);
    gl_Position=vec4((p.x+uX)/4.,p.y/2.,0,1);
  }`;
  const VB = `#version 300 es
  layout(location=0) in vec2 aV; uniform vec3 uP; uniform float uF,uX;
  void main(){ vec2 v=aV; v.y+=abs(v.x)*uF-.25*abs(v.x)*abs(v.x); v*=uP.z; gl_Position=vec4((uP.x+v.x+uX)/4.,(uP.y+v.y)/2.,0,1);} `;
  const FB = `#version 300 es
  precision mediump float; uniform float uV; out vec4 o; void main(){o=vec4(uV,uV,uV,1);}`;
  const VQ = `#version 300 es
  void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`;
  const noise = `
  float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
  vec2 h2(vec2 p){float n=h1(p);return vec2(n,h1(p+n+7.1));}
  float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
  float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.7;a*=.5;}return s;}`;

  const FL = `#version 300 es
  precision highp float; precision highp int; out vec4 o;
  uniform sampler2D uOcc; uniform vec3 uS[48]; uniform int uN; PLACE uniform vec2 uRes,uView,uC; uniform vec3 uM;
  uniform vec4 uRad; uniform vec2 uIds; uniform vec3 uOx,uLod,uCol; uniform float uOy,uT,uCup,uSoft,uRain,uSun;${noise}
  #define E uSoft
  float bx(vec2 p,vec2 h){vec2 d=abs(p)-h;return max(d.x,d.y);}
  float op(float d){return smoothstep(E,-E,d);}          // 1 where open
  float tri(vec2 p,float r){p.x=abs(p.x);return max(p.x*.866+p.y*.5,-p.y)-r*.5;}
  vec3 win(vec2 q){
    float sp=1.78,id=clamp(floor(q.x/sp+.5),uIds.x,uIds.y); q.x-=sp*id; vec3 c=vec3(0);
    //<<
    if(uPlace==0){                                        // Najd: clay openings, a row of triangles above
      float a=op(bx(q-vec2(0,-.36),vec2(.54,.70)));
      a*=1.-op(abs(q.x)-.022); a*=1.-op(abs(q.y+.13)-.018); a*=1.-op(abs(q.y+.66)-.014);
      vec2 t=q-vec2(0,.55); float k=clamp(floor(t.x/.37+.5),-1.,1.); t.x-=.37*k; a+=op(tri(t,.19));
      t=q-vec2(0,.87); k=clamp(floor(t.x/.37),-1.,0.)+.5; t.x-=.37*k; a+=op(tri(t,.19));
      t=q-vec2(0,1.19); a+=op(tri(t,.19));
      c=vec3(a);
    }else if(uPlace==1){                                  // Yemen: the qamariya, coloured glass in gypsum
      float a=op(bx(q-vec2(0,-.52),vec2(.56,.56)));
      a*=1.-op(abs(q.x)-.03); a*=1.-op(abs(abs(q.x)-.29)-.012); a*=1.-op(abs(q.y+.42)-.014);
      c=vec3(a);
      vec2 p=q-vec2(0,.30); float r=length(p),th=atan(p.y,p.x);
      if(p.y>-.08&&r<.80){
        const vec3 R=vec3(1.,.07,.04),B=vec3(.05,.16,1.),G=vec3(.03,.72,.22),A=vec3(1.,.56,.05),T=vec3(.05,.72,.85);
        float base=op(-p.y+.025);
        c+=A*op(r-.13)*base;
        float n=5.,u=th/3.14159*n,k=floor(u); float f=abs(fract(u)-.5);
        float dr=max(abs(r-.265)-.095+.10*f*f*4.,(f-.43)*r*.62);
        vec3 col=mod(k,2.)<.5?R:G; if(k==2.)col=B;
        c+=col*op(dr)*base;
        n=9.;u=th/3.14159*n;k=floor(u);vec2 e=vec2(cos((k+.5)/n*3.14159),sin((k+.5)/n*3.14159));
        float dc=length(p-e*.475)-.066; float m=mod(k,3.); c+=(m<.5?B:m<1.5?A:R)*op(dc)*base;
        n=16.;u=th/3.14159*n;k=floor(u);f=abs(fract(u)-.5);
        c+=(mod(k,2.)<.5?T:A)*op(max(abs(r-.635)-.045,(f-.40)*r*.196))*base;
      }
    }else if(uPlace==2){                                  // Amman: twin arches and an oculus, in stone
      vec2 t=vec2(abs(q.x)-.36,q.y); float a=op(max(bx(t-vec2(0,-.36),vec2(.285,.78)),-1.));
      float y=max(t.y-.42,0.); a=max(a,op(length(vec2(t.x,y))-.285)*step(.40,t.y));
      a*=1.-op(abs(t.x)-.012); a*=1.-op(abs(q.y+.30)-.012);
      a+=op(length(q-vec2(0,1.0))-.17)*(1.-op(abs(q.x)-.01))*(1.-op(abs(q.y-1.0)-.01));
      c=vec3(a);
    }else if(uPlace==6){                                  // Hail: a tall opening under a rosette pierced in gypsum
      float a=op(bx(q-vec2(0,-.48),vec2(.50,.60)));
      a*=1.-op(abs(q.x)-.030); a*=1.-op(abs(q.y+.30)-.016);
      vec2 p=q-vec2(0,.62); float r=length(p),th=atan(p.y,p.x);
      float f=abs(fract(th/6.28318*8.)-.5); a+=op(max(abs(r-.235)-.115+.62*f*f,(f-.40)*r*.74));      // eight petals
      a+=op(r-.062); f=abs(fract(th/6.28318*16.+.5)-.5); a+=op(max(abs(r-.445)-.040,(f-.30)*r*.39));       // and a ring of beads around them
      vec2 t=vec2(abs(q.x)-.44,q.y-.24); a+=op(tri(t,.13));
      c=vec3(clamp(a,0.,1.));
    }else if(uPlace==7){                                  // Hijaz: the roshan, a bay of carved wood: lattice above, a sash left open, fretwork below
      float a=op(bx(q-vec2(0,-.02),vec2(.72,1.02))); vec2 t=q; t.x=abs(q.x);
      a*=1.-op(abs(t.x-.245)-.024); a*=1.-op(abs(q.y-.44)-.030); a*=1.-op(abs(q.y+.44)-.030);
      if(q.y>.44){ vec2 u=vec2(q.x+q.y,q.x-q.y)/.118; vec2 f=abs(fract(u)-.5); a*=op((.13-min(.5-f.x,.5-f.y))*.118); a*=1.-op(q.y>.86+.075*abs(cos(q.x*12.8))?-.02:.02);  // diamonds, under a scalloped fringe
      }else if(q.y<-.44){ vec2 u=vec2(q.x,q.y)/.122+vec2(.5,.1); vec2 f=fract(u)-.5; float r=length(f); a*=op(min(abs(r-.30)-.105,max(r-.10,-1.))*.122);  // rings in rows
      }else if(t.x>.245){ a*=op((abs(fract(q.y/.082)-.5)-.29)*.082); }   // louvres at both sides
      c=vec3(a);
    }else if(uPlace==8){                                  // Cairo: mashrabiya, turned beads on thin rods, with a small open niche
      float a=op(bx(q-vec2(0,-.02),vec2(.70,1.0))); float n=max(bx(q-vec2(0,-.52),vec2(.215,.30)),-1.); n=min(n,length(vec2(q.x,max(q.y+.22,0.)))-.215);
      vec2 u=q/.118+.5; vec2 f=(fract(u)-.5)*.118; float s=min(length(f)-.036,min(abs(f.x),abs(f.y))-.0115); vec2 d=(fract(u+.5)-.5)*.118; if(q.y>.30)s=min(s,abs(abs(d.x)+abs(d.y)-.034)-.007);   // beads; a finer weave above
      float g=1.-op(s); g*=1.-op(abs(q.y-.30)-.022); a*=q.y<.09&&abs(q.x)<.26?mix(g*(1.-op(abs(n)-.018)),1.,op(n+.018)):g;
      c=vec3(a);
    }else if(uPlace==9){                                  // Kuwait: iron bars in a teak frame, and a fanlight
      float a=op(bx(q-vec2(0,-.42),vec2(.54,.62))); a*=1.-op(abs(fract(q.x/.135)-.5)*.135-.0115); a*=1.-op(abs(q.y+.42)-.016); a*=1.-op(abs(q.x)-.024);
      vec2 p=q-vec2(0,.30); float r=length(p),th=atan(p.y,p.x);
      if(p.y>-.03){ float f=abs(fract(th/3.14159*7.)-.5); float d=max(r-.54,-p.y); d=max(d,(f-.5)*r*.449+.014); d=max(d,.017-abs(r-.27)); d=max(d,.085-r); a+=op(d); }
      c=vec3(clamp(a,0.,1.));
    }else if(uPlace==10){                                 // Morocco: a horseshoe arch, stars of eight points in coloured glass, ironwork below
      float a=op(bx(q-vec2(0,-.50),vec2(.47,.58))); a*=1.-op(abs(q.x)-.020); a*=1.-op(abs(q.y+.50)-.014);
      vec2 t=vec2(abs(q.x)-.235,abs(q.y+.50)-.27); a*=1.-op(abs(length(t)-.125)-.0095); a*=1.-op(abs(length(t)-.050)-.0085); a*=1.-op(max(abs(t.x)-.0075,.125-length(t)));
      c=vec3(a); vec2 p=q-vec2(0,.52);
      if(q.y>.105&&length(p)<.60){ float base=op(length(p)-.565)*op(.135-q.y);
        const vec3 R=vec3(1.,.09,.05),B=vec3(.06,.20,1.),G=vec3(.05,.70,.26),A=vec3(1.,.62,.10);
        vec2 u=p/.283+.5,k=floor(u); vec2 f=abs(fract(u)-.5)*.283; float st=min(max(f.x,f.y),(f.x+f.y)*.7071)-.083; float m=mod(k.x+2.*k.y+20.,4.);
        c+=(m<.5?A:m<1.5?B:m<2.5?R:G)*op(st)*base; c+=vec3(.95,.90,.78)*op(max(.017-st,-.1))*op(.013-abs(f.x-f.y)*.7071)*base*.85; }
    }else if(uPlace==11){                                 // Palestine: three pointed arches, and a curtain with cross-stitch on its hem
      float k=clamp(floor(q.x/.485+.5),-1.,1.); vec2 t=q; t.x-=.485*k; float up=k==0.?.16:0.,y=t.y-.36-up;
      float d=y<0.?bx(t-vec2(0,-.36+up*.5),vec2(.198,.72+up*.5)):max(length(vec2(abs(t.x)+.15,y))-.348,-1.); float a=op(d);
      a*=1.-op(abs(t.x)-.011); a*=1.-op(abs(t.y-.36-up)-.013); if(t.y>-.40)a*=1.-op(abs(t.y+.02)-.010); c=vec3(a);
      if(t.y<-.42&&t.y>-1.12){ float fold=.66+.10*sin(t.x*44.+sin(t.y*5.+uT*.105)*.8); vec3 cl=vec3(1.,.95,.86)*fold;
        vec2 g=vec2(t.x,t.y+.78)/.0440,i=floor(g+.5); float x=abs(i.x),v=abs(i.y),on=0.;
        if(v<4.5)on=(x+v==4.||(x==v&&x==3.)||x+v<1.5)?1.:0.;                                                 // the star of eight points
        else if(v<6.5)on=(mod(x+v,2.)<.5)?1.:0.;                                                             // between two borders
        vec2 f=abs(g-i); cl=mix(cl,vec3(.50,.015,.025)*fold,on*op((max(f.x,f.y)-.46)*.044)); c*=cl; }
    }else if(uPlace==4){                                  // New York: a tall double-hung sash
      float a=op(bx(q-vec2(0,-.02),vec2(.53,1.02)));
      a*=1.-op(abs(q.x)-.013); a*=1.-op(abs(q.y-.02)-.036); c=vec3(a);
    }else if(uPlace==5){                                  // Seattle: small panes over one large one
      float a=op(bx(q-vec2(0,-.02),vec2(.68,.94)));
      a*=1.-op(abs(q.y-.30)-.028); if(q.y>.30){a*=1.-op(abs(abs(q.x)-.34)-.013);a*=1.-op(abs(q.x)-.013);a*=1.-op(abs(q.y-.61)-.013);}
      c=vec3(a);
    }else{                                                // Tokyo: a lattice of thin cedar bars
      float a=op(bx(q-vec2(0,-.05),vec2(.80,.98)));
      float k=q.x/.145; a*=1.-op(abs(fract(k)-.5)*.145-.019);
      a*=1.-op(abs(abs(q.y+.05)-.52)-.022); c=vec3(a);
    }
    //>>
    if(uCup>.0&&id==0.){                                  // a cup on the sill, before three o'clock
      float sill=uPlace==0?-1.06:uPlace==4?-1.04:uPlace==5?-.96:uPlace==6?-1.08:uPlace==7?-1.04:uPlace==8?-1.02:uPlace==9?-1.04:uPlace==10?-1.08:uPlace==11?-1.08:uPlace==1?-1.08:uPlace==2?-1.14:-1.03;
      vec2 p=q-vec2(uPlace==2?.36:uPlace==11?.02:uPlace==8?.0:.30,sill); float w=.088+.05*p.y+.06*p.y*p.y*3.;
      float d=max(abs(p.x)-w,abs(p.y-.105)-.095);
      d=min(d,abs(length((p-vec2(.128,.115))*vec2(1.,.86))-.045)-.011);
      d=min(d,max(abs(p.x)-.17+p.y*.6,abs(p.y-.008)-.012));
      float s=p.y-.21; 
      if(s>0.&&s<.95){float x=p.x+.05*sin(s*7.-uT*.9)+(vn(vec2(s*3.-uT*.45,uT*.21))-.5)*.22*s*1.6;
        float n=vn(vec2(p.x*9.,s*5.-uT*.75)); c*=1.-uCup*.5*smoothstep(.035+.10*s,.0,abs(x))*(1.-s/.95)*(.35+n);}
      c*=1.-uCup*op(d);
    }
    if(uRain>.01&&c.x+c.y+c.z>.004){                      // water on the glass: each drop is a small lens
      vec2 g=q+vec2(id*7.3+31.,17.); vec2 u=g/.082,i=floor(u); vec2 r=h2(i);
      if(h1(i+3.1)<.62*uRain){float R=.016+.022*r.y*r.y,l=length((fract(u)-.5-(r-.5)*.5)*.082*vec2(1.,.86))/R; c*=l<1.?mix(1.9,.22,smoothstep(.35,.98,l)):1.;}
      float w=.135,k=floor(g.x/w); vec2 s=h2(vec2(k,5.)); if(s.x<.75*uRain){
        float n=9.+floor(26.*s.y),y=1.35-fract(h1(vec2(k,9.))+uT*n/600.)*2.9,x=(fract(g.x/w)-.5)*w+.022*sin(q.y*9.+s.x*40.)+.014*sin(q.y*23.+s.y*9.);
        float dy=q.y-y,R=.028+.014*s.y,l=length(vec2(x,dy*(dy>0.?.55:1.)))/R; c*=l<1.?mix(2.1,.16,smoothstep(.3,.98,l)):1.;
        if(dy>0.&&dy<.75)c*=1.-.5*smoothstep(.012,.003,abs(abs(x)-.015))*(1.-dy/.75);}
    }
    return c;
  }
  float ridge(vec2 p,float e){                            // Aja, the granite range by the town: it climbs over the light as the sun goes down
    float k=1.-abs(2.*vn(vec2(p.x*1.25+4.6,1.))-1.); float y=-1.02+.50*(1.-e)*(1.-e)+.52*k*k+.17*(1.-abs(2.*vn(vec2(p.x*3.4,2.))-1.))+.055*vn(vec2(p.x*11.,3.))+.018*vn(vec2(p.x*31.,4.));
    return smoothstep(-E*1.4,E*1.4,p.y-y);
  }
  float dhow(vec2 p){                                     // the harbour outside: the mast of a boum, its long yard, and the ropes, rocking on the water
    p.x=mod(p.x+1.78,3.56)-1.78; float a=.020*sin(6.28318*uT/600.*92.)+.010*sin(6.28318*uT/600.*151.),c=cos(a),s=sin(a); p=vec2(c*p.x-s*(p.y+1.4),s*p.x+c*(p.y+1.4)-1.4);
    float o=1.-op(p.y<1.12?abs(p.x-.10+.05*p.y)-.040+.012*p.y:1.); float d=(p.y-.42)*.80-(p.x-.05)*.60,e=(p.x-.05)*.80+(p.y-.42)*.60; o*=1.-op(max(abs(d)-.030+.012*abs(e),abs(e)-1.35));
    for(int i=0;i<4;i++){ vec2 b=vec2(i==0?-1.15:i==1?-.55:i==2?.62:1.25,-1.2),t=vec2(.045,1.08); vec2 v=t-b; float k=abs((p.x-b.x)*v.y-(p.y-b.y)*v.x)/length(v); o*=1.-.9*op(p.y<1.08?k-.0085:1.); }
    return o;
  }
  float esc(vec2 p){                                      // the fire escape outside: a landing, its rail, and the stair
    p.x=mod(p.x+1.78,3.56)-1.78; float s=1.-op(abs(p.y+.60)-.030);
    if(p.y>-.60&&p.y<-.10)s*=1.-op(abs(fract(p.x/.125)-.5)*.125-.0095);
    s*=1.-op(abs(p.y+.10)-.017); s*=1.-op(abs(p.y+.52)-.008);
    float d=p.y-(p.x*.82+.34); if(p.y>-.58){ s*=1.-op(abs(d)-.032); s*=1.-op(abs(d-.27)-.032);
      if(d>0.&&d<.27)s*=1.-op(abs(fract(p.y/.150)-.5)*.150-.019);
      s*=1.-op(abs(d-.80)-.013); if(d>.27&&d<.80)s*=1.-op(abs(fract(p.x/.42)-.5)*.42-.009); }
    return s;
  }
  void main(){
    vec2 p=(gl_FragCoord.xy/uRes*2.-1.)*uView, d=p-uC;
    vec2 q=vec2((d.x-uM.x*d.y)/uM.y,d.y/uM.z);
    if(abs(q.y+.0)>1.75||abs(q.x)>2.75){o=vec4(0,0,0,1);return;}
    float a=6.2831*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
    float ca=cos(a*.0),sa=sin(a*.0); vec3 s=vec3(0); float jr=.94+.12*fract(a);
    for(int i=0;i<uN;i++){
      vec2 e=uS[i].xy*jr;
      vec3 w=win(q+e*uRad.w);
      if(w.x+w.y+w.z<.004)continue;
      if(uPlace==4)w*=esc(q+e*uRad.w*1.35+vec2(.35+uSun*.30,.02));
      if(uPlace==9)w*=dhow(q+e*uRad.w*1.3+vec2(.30+uSun*.35,0));
      if(uPlace==6)w*=ridge(q+e*uRad.w*1.35+vec2(uSun*.55,0),uOy/.16+.5);
      vec2 b=q*vec2(.125,.25)+.5; vec2 k=e*vec2(.125,.25);
      float t=textureLod(uOcc,b+k*uRad.x+vec2(uOx.x,uOy),uLod.x).r;
      t*=textureLod(uOcc,b+k*uRad.y+vec2(uOx.y,uOy*.7),uLod.y).g;
      t*=textureLod(uOcc,b+k*uRad.z+vec2(uOx.z,uOy*.4),uLod.z).b;
      s+=w*t*uS[i].z;
    }
    float gl=vn(q*vec2(5.2,2.6)+3.)*.6+vn(q*vec2(17.,6.5)+9.)*.4; s*=.80+.40*gl;   // old glass is never quite flat, and draws threads of light
    if(uPlace==1||uPlace==2||uPlace==4||uPlace==5||uPlace==9||uPlace==10||uPlace==12||uPlace==13||uPlace==14||uPlace==18){ vec2 w=q*vec2(2.3,1.5)+vec2(vn(q*vec2(2.1,1.3)+4.),vn(q*vec2(1.7,2.2)+11.))*1.6; float n=1.-abs(2.*vn(w)-1.),n2=1.-abs(2.*vn(w*2.3+5.)-1.); s*=.90+.42*pow(n,7.)+.20*pow(n2,8.); }
    o=vec4(s*uCol,1);
  }`;

  // The wall itself, painted once per place and size: albedo in rgb, height in a.
  const FW = `#version 300 es
  precision highp float; out vec4 o; uniform vec2 uRes,uView; PLACE ${noise}
  float tri(vec2 p,float r){p.x=abs(p.x);return max(p.x*.866+p.y*.5,-p.y)-r*.5;}
  float vor(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y);float d=length(g+h2(i+g)-f);if(d<a){b=a;a=d;}else b=min(b,d);}return b-a;}
  float flecks(vec2 p,float s){vec2 g=p*s,i=floor(g);float m=0.;vec2 r=h2(i);if(r.x<.20){float a=r.y*6.283;vec2 f=fract(g)-.5;f=mat2(cos(a),-sin(a),sin(a),cos(a))*f;m=smoothstep(.42,.30,abs(f.x))*smoothstep(.055,.02,abs(f.y+.12*f.x*f.x));}return m;}
  void main(){
    vec2 p=(gl_FragCoord.xy/uRes*2.-1.)*uView+20.; vec3 c; float h;
    float lo=fbm(p*.9),mi=fbm(p*4.+9.),hi=fbm(p*26.);float gr=vn(p*190.);
    //<<
    if(uPlace==0){
      float w=fbm(p*2.+mi); h=.5*mi+.28*hi+.2*w+.05*gr;
      c=mix(vec3(.62,.42,.27),vec3(.80,.60,.42),lo*.7+w*.5-.1); c*=.84+.26*hi+.07*gr;
      float cr=smoothstep(.022,.0,vor(p*1.5+mi*.7))*smoothstep(.50,.72,fbm(p*.7+3.)); c*=1.-.35*cr; h-=.35*cr;
      float s=flecks(p,17.)+flecks(p+5.3,23.); c=mix(c,vec3(.90,.74,.50),.42*min(s,1.)); h+=.055*s;
    }else if(uPlace==1){
      float tr=fbm(vec2(p.x*1.4+p.y*.5,p.y*5.+lo*3.)); h=.42*tr+.30*mi+.18*hi+.04*gr;
      c=mix(vec3(.76,.70,.61),vec3(.90,.86,.78),lo*.6+tr*.55); c*=.92+.13*hi;
    }else if(uPlace==2){
      float ch=.44,row=floor(p.y/ch),len=.92; vec2 g=vec2(p.x/len+.5*mod(row,2.)+.21*h1(vec2(row,3.)),p.y/ch); vec2 i=floor(g),f=fract(g);
      vec2 e=min(f,1.-f)*vec2(len,ch); float j=min(e.x,e.y)+.006*(mi-.5); float m=smoothstep(.006,.022,j);
      float id=h1(i+2.),pk=fbm(p*vec2(15.,21.)+id*30.); h=.15*m+.27*pk+.12*hi+.09*id;
      c=mix(vec3(.70,.60,.46),vec3(.86,.78,.64),id*.55+lo*.45); c*=.84+.24*pk+.05*hi; c=mix(vec3(.60,.52,.41)*(.82+.3*hi),c,m);
    }else if(uPlace==6){                                    // red granite of Aja, rough stones in a clay mortar
      vec2 g=p*vec2(1.02,1.62)+.16*vec2(mi,lo)+vec2(0,.12*sin(p.x*2.1)); vec2 i=floor(g),f=fract(g); float a=9.,b=9.; vec2 k=i;
      for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 n=vec2(x,y);vec2 d=n+.5+(h2(i+n)-.5)*.62-f;float l=max(abs(d.x),abs(d.y))*.55+length(d)*.45;if(l<a){b=a;a=l;k=i+n;}else b=min(b,l);}
      float j=b-a+.05*(hi-.5),m=smoothstep(.012,.050,j),id=h1(k+2.),id2=h1(k+9.),cr=vn(p*62.),bk=vn(p*88.+7.);
      h=.15*m*smoothstep(0.,.30,j+.12)+.24*hi+.12*mi+.10*id2+.05*cr;
      c=mix(vec3(.70,.38,.28),vec3(.88,.56,.43),id*.55+lo*.55); c*=.84+.26*hi; c=mix(c,vec3(.82,.63,.54),.34*smoothstep(.66,.90,cr)); c=mix(c,vec3(.20,.12,.11),.42*smoothstep(.72,.90,bk));
      c=mix(vec3(.66,.47,.34)*(.80+.3*hi),c,m);
    }else if(uPlace==7){                                    // Jeddah: lime over coral stone, tied with beams of old wood
      float w=fbm(p*vec2(2.2,1.5)+mi),po=smoothstep(.50,.74,fbm(p*2.3+5.)); {vec2 g=p*21.,i=floor(g);vec2 r=h2(i);po*=smoothstep(.0,.05,.10+.22*r.y-length((fract(g)-.5-(r-.5)*.4)*vec2(1.,1.3+r.x)))*step(.45,h1(i+4.));} h=.34*mi+.26*hi+.10*w+.04*gr-.16*po;
      c=mix(vec3(.76,.67,.53),vec3(.93,.86,.72),lo*.6+w*.5-.05); c*=.86+.20*hi; c=mix(c,vec3(.60,.50,.38),.45*smoothstep(.55,.80,fbm(vec2(p.x*5.,p.y*.7)+2.))); c*=1.-.25*po;
      float y=mod(p.y-20.-.115,2.05)-1.025,e=abs(y)-.062+.010*(mi-.5),b=smoothstep(.006,-.006,e),gn=fbm(vec2(p.x*2.,p.y*46.)),kn=fbm(vec2(p.x*9.,p.y*90.));
      h=mix(h-.18*smoothstep(.03,.0,e),.62+.20*gn+.12*kn,b); c=mix(c*(1.-.4*smoothstep(.035,.0,e)),mix(vec3(.25,.15,.09),vec3(.44,.29,.18),gn)*(.7+.5*kn),b);
    }else if(uPlace==8||uPlace==11){                        // Cairo: courses of cream and red stone in turn. Palestine: Jerusalem stone, its face left rough
      float jr=uPlace==11?1.:0.,ch=mix(.40,.50,jr),row=floor(p.y/ch),len=mix(1.02,.84,jr)*(.85+.3*h1(vec2(row,8.))); vec2 g=vec2(p.x/len+.5*mod(row,2.)+.31*h1(vec2(row,3.)),p.y/ch),i=floor(g),f=fract(g);
      vec2 e=min(f,1.-f)*vec2(len,ch); float j=min(e.x,e.y)+.010*(mi-.5)+.004*(hi-.5),m=smoothstep(.003,.014,j),id=h1(i+2.),id2=h1(i+9.),pk=fbm(p*vec2(13.,15.)+id*30.),bo=smoothstep(.022,.15,j+.07*(pk-.5)+.03*(id2-.5));
      h=mix(.16*m+.26*hi+.18*mi+.06*id2,.13*m+bo*(.05+.34*pk)+.16*hi+.10*mi+.08*id2,jr);
      vec3 cr=mix(vec3(.76,.65,.47),vec3(.88,.79,.62),id*.6+lo*.4),rd=mix(vec3(.53,.29,.19),vec3(.66,.40,.28),id*.6+lo*.4),js=mix(vec3(.78,.62,.47),vec3(.93,.81,.67),id*.65+lo*.35);
      c=mix(mod(row,2.)<.5?cr:rd,js,jr); c*=.82+.22*hi+.12*pk; c=mix(c,c*vec3(.72,.66,.58),smoothstep(.58,.82,fbm(p*vec2(1.7,.8)+11.))*.8); c=mix(vec3(.60,.51,.40)*(.8+.3*hi),c,m);
    }else if(uPlace==9){                                    // Kuwait: mud and gypsum worn off the sea rock
      float w=fbm(p*1.6+mi*.6+4.),ex=smoothstep(.640,.672,w+.05*(hi-.5)); float v=vor(p*vec2(3.1,4.2)+mi*.5),rk=smoothstep(.03,.16,v);
      float pl=.52+.16*mi+.18*hi+.04*gr,ro=.24+.17*rk+.22*fbm(p*9.)+.08*hi; h=mix(pl,ro,ex);
      vec3 cp=mix(vec3(.70,.58,.42),vec3(.86,.75,.58),lo*.6+.4*fbm(p*2.6)),ck=mix(vec3(.50,.43,.34),vec3(.72,.65,.54),h1(floor(p*3.))*.4+mi*.6); cp*=.86+.22*hi; ck*=.70+.36*rk; c=mix(cp,ck,ex); c*=1.-.30*smoothstep(.02,.0,abs(w-.645));
    }else if(uPlace==10){                                   // Marrakesh: tadelakt, lime rubbed with a stone until it shines
      float tw=fbm(vec2(p.x*1.1+lo*2.,p.y*2.3+mi)),tr=fbm(vec2(p.x*3.+p.y*1.2,p.y*9.+lo*4.)); h=.30*tw+.20*tr+.10*hi+.03*gr;
      c=mix(vec3(.66,.33,.21),vec3(.86,.52,.36),tw*.8+lo*.35-.1); c*=.88+.16*tr+.06*hi; float cr=smoothstep(.012,.0,vor(p*2.6+mi))*smoothstep(.52,.70,fbm(p*1.1+8.)); c*=1.-.28*cr; h-=.10*cr;
    }else if(uPlace==4){                                    // old brick
      float ch=.150,row=floor(p.y/ch),len=.46; vec2 g=vec2(p.x/len+.5*mod(row,2.)+.02*h1(vec2(row,3.)),p.y/ch),i=floor(g),f=fract(g);
      vec2 e=min(f,1.-f)*vec2(len,ch); float j=min(e.x,e.y)+.010*(mi-.5)+.004*(hi-.5),m=smoothstep(.007,.017,j),id=h1(i+2.),id2=h1(i+9.);
      h=.22*m+.22*hi+.16*mi+.12*id2; c=mix(vec3(.40,.17,.115),vec3(.60,.30,.205),id*.8+lo*.35); c=mix(c,vec3(.30,.15,.12),step(.90,id2)*.7); c*=.80+.34*hi; c=mix(vec3(.37,.30,.25)*(.8+.3*hi),c,m);
    }else if(uPlace==5){                                    // painted boards
      float ch=.335,row=floor(p.y/ch),f=fract(p.y/ch)*ch,m=smoothstep(.004,.013,min(f,ch-f)),gn=fbm(vec2(p.x*1.6+row*7.,p.y*38.)),br=fbm(vec2(p.x*7.,p.y*120.+row));
      h=.36*m+.16*gn+.10*br+.05*mi; c=mix(vec3(.55,.60,.57),vec3(.67,.71,.67),lo*.6+.4*h1(vec2(row,4.))); c*=.90+.12*gn+.05*br; c=mix(vec3(.38,.41,.40),c,m);
    }else{
      h=.22*mi+.20*hi+.10*gr+.1*lo; c=mix(vec3(.55,.51,.38),vec3(.66,.61,.47),lo); c*=.93+.09*hi+.05*gr;
      float s=flecks(p,48.); c=mix(c,vec3(.36,.31,.21),.30*s);
    }
    //>>
    o=vec4(sqrt(c),clamp(h,0.,1.));
  }`;

  const FC = `#version 300 es
  precision highp float; out vec4 o; uniform sampler2D uL,uWall; uniform vec2 uRes,uPx,uDir; uniform vec3 uAmb,uBou; uniform float uExp,uSeed,uBW,uFade,uBump;
  float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
  void main(){
    vec2 u=gl_FragCoord.xy/uRes; vec4 w=texture(uWall,u); vec3 a=w.rgb*w.rgb;
    float hx=texture(uWall,u+vec2(uPx.x,0)).a-texture(uWall,u-vec2(uPx.x,0)).a, hy=texture(uWall,u+vec2(0,uPx.y)).a-texture(uWall,u-vec2(0,uPx.y)).a;
    vec2 q=uPx*3.5; float gx=textureLod(uWall,u+vec2(q.x,0),1.6).a-textureLod(uWall,u-vec2(q.x,0),1.6).a, gy=textureLod(uWall,u+vec2(0,q.y),1.6).a-textureLod(uWall,u-vec2(0,q.y),1.6).a;
    vec2 gr=vec2(hx,hy)+.8*vec2(gx,gy); float bump=clamp(1.-dot(gr,uDir)*uBump*.72,.32,1.75);
    // the light rakes the wall: every grain and edge throws a short shadow of its own
    float sh=0.,j=h(gl_FragCoord.xy+3.); vec2 st=normalize(uDir+1e-4)*uPx*1.15; for(int i=1;i<9;i++){float k=float(i)+j-.5; sh=max(sh,textureLod(uWall,u+st*k,.6).a-w.a-.013*k-.020);} float thrown=1.-.72*smoothstep(0.,.075,sh);
    float ao=clamp(1.+(w.a-textureLod(uWall,u,3.5).a)*1.25+(w.a-textureLod(uWall,u,5.5).a)*.75,.42,1.22);
    vec3 L=texture(uL,u).rgb, b0=vec3(0), b1=vec3(0), b2=vec3(0); vec2 tl=1./vec2(textureSize(uL,0)); for(int i=0;i<8;i++){float t=float(i)*.785+j*.785; vec2 o=vec2(cos(t),sin(t))*(i%2==0?1.:.55)*tl; b0+=textureLod(uL,u+o*7.,2.6).rgb*.125; b1+=textureLod(uL,u+o*18.,4.2).rgb*.125; b2+=textureLod(uL,u+o*85.,6.2).rgb*.125;}
    // the shade is not one grey: the sky cools it from above, the lit floor warms it from below, and it is lighter on the window's side
    float day=clamp((uAmb.r+uAmb.g)*9.,0.,1.), side=(u.x-.5)*sign(uDir.x+1e-4), vg=1.-.40*pow(length((u-.5)*vec2(1.05,1.)*1.25),2.2), top=clamp(1.-dot(gr,vec2(.25,.95))*uBump*.38,.6,1.4);
    vec3 sky=mix(vec3(1.20,1.00,.78),vec3(.86,.98,1.20),smoothstep(-.05,.95,u.y-side*.35)); sky=mix(vec3(1),sky,.35+.65*day);
    vec3 fl=textureLod(uL,vec2(u.x*.8+.1,.34),7.2).rgb*pow(1.-clamp(u.y/.62,0.,1.),1.7);
    vec3 c=a*(uAmb*sky*top*ao*vg*(1.12+.55*side) + L*bump*thrown*mix(1.,ao,.35) + (b1*.08+b2*.23+fl*.22)*uBou*ao*top);
    c+=(b0*.030+b1*.026+b2*.020)*vec3(1.08,.98,.86);          // and light hangs in the air around itself
    c*=uExp*uFade;
    // like film: a long shoulder keeps the grain of the wall inside the brightest light
    float l=dot(c,vec3(.3,.55,.15))+1e-5,m=pow(l,1.32)*1.75,t=m*(1.+m/15.)/(1.+m); c*=t/l; c=mix(vec3(t),c,1.02-.30*smoothstep(.35,.95,t)); float mx=max(c.r,max(c.g,c.b)); if(mx>1.)c=mix(c/mx,vec3(1),clamp((mx-1.)*.25,0.,.5));
    c=pow(max(c,0.),vec3(.4545)); c=mix(c,smoothstep(0.,1.,c),.26); float g0=dot(c,vec3(.3,.55,.15)); c*=mix(vec3(.965,.99,1.06),vec3(1.012,1.,.972),smoothstep(.10,.62,g0));
    // a print is the same picture without its colours: what was dark on the wall stays dark
    if(uBW>.5){float g=dot(c,vec3(.38,.48,.14));g=mix(g,smoothstep(0.,.96,g),.30);g+=(h(gl_FragCoord.xy+uSeed)+h(gl_FragCoord.yx+uSeed*17.+91.)-1.)*.060*(.35+g);c=vec3(g*.985+.010,g*.97+.010,g*.94+.010);}
    else c+=(h(gl_FragCoord.xy+uSeed)-.5)*.022;
    o=vec4(c,1);
  }`;

  // dust in the beam: every speck is lit by the light that passes where it floats
  const VM = `#version 300 es
  uniform sampler2D uL; uniform float uT,uPx,uK,uW; uniform vec2 uDir,uRes; out vec4 vC; const float K=${K};
  float h(float n){return fract(sin(n*91.3458)*47453.5453);}
  void main(){ float i=float(gl_VertexID),a=h(i+1.),b=h(i+7.3),c=h(i+13.7),d=h(i+31.1); float big=step(.93,d);
    float n1=1.+floor(3.*c),n2=2.+floor(5.*a),n3=17.+floor(22.*b);
    vec2 p=vec2(fract(a+uT/600.*(c>.5?n1:-n1)+.03*sin(K*n3*uT+b*6.3)*(1.+uW)),fract(b-uT/600.*(1.+floor(2.*d))+.05*sin(K*n2*9.*uT+a*6.3)));
    vec3 l=textureLod(uL,p-normalize(uDir+1e-4)*(.015+.13*c)*vec2(min(1.,uRes.y/uRes.x),min(1.,uRes.x/uRes.y)),big>.5?3.5:1.5).rgb; float m=dot(l,vec3(.33));
    float tw=.55+.45*sin(K*floor(60.+90.*c)*uT+d*40.); float e=smoothstep(0.,.04,p.y)*smoothstep(1.,.96,p.y)*smoothstep(0.,.03,p.x)*smoothstep(1.,.97,p.x);
    vC=vec4(l/(m+.35)*uK*e*(big>.5?.085:mix(.8,1.5,d)*tw*tw),big); gl_PointSize=uPx*(big>.5?mix(7.,15.,c):mix(1.6,3.6,c*c)); gl_Position=vec4(p*2.-1.,0,1); }`;
  const FM = `#version 300 es
  precision mediump float; in vec4 vC; out vec4 o; void main(){ float r=length(gl_PointCoord-.5)*2.; o=vec4(vC.rgb*(vC.a>.5?smoothstep(1.,.72,r)*(.7+.5*r):exp(-r*r*3.2)*smoothstep(1.,.8,r)),0.); }`;
  function prog(v, f) {
    const p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) {
      const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h);
      if (!gl.getShaderParameter(h, gl.COMPILE_STATUS) && !gl.isContextLost()) throw Error(gl.getShaderInfoLog(h));
      gl.attachShader(p, h);
    }
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw Error(gl.getProgramInfoLog(p));
    const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i).name; u[a.replace('[0]', '')] = gl.getUniformLocation(p, a); }
    return { p, u };
  }
  const P = { leaf: prog(VL, FB), wood: prog(VW, FB), bird: prog(VB, FB), comp: prog(VQ, FC), mote: prog(VM, FM) };
  // Every Arab country has its window and its wall: 12 Iraq, 13 Syria, 14 Lebanon, 15 Oman, 16 Emirates, 17 Qatar, 18 Bahrain, 19 Sudan, 20 Libya, 21 Tunisia,
  // 22 Algeria, 23 Mauritania, 24 Somalia, 25 Djibouti, 26 Comoros. Some walls share a material and differ in its colour.
  const MORE = { light: [`                                 // Iraq: the shanashil, three tall sashes with coloured panes under a fretted eave
      float k=clamp(floor(q.x/.47+.5),-1.,1.); vec2 t=q; t.x-=.47*k; float y=t.y-.52;
      float d=y<0.?bx(t-vec2(0,-.265),vec2(.200,.785)):max(length(vec2(abs(t.x)+.11,y))-.31,-1.); float a=op(d);
      a*=1.-op(abs(t.y+.06)-.026); a*=1.-op(abs(t.y+.56)-.014); vec3 g=vec3(1);
      if(t.y<-.06)a*=1.-op(abs(t.x)-.011);
      else{ const vec3 R=vec3(1.,.10,.05),B=vec3(.07,.22,1.),G=vec3(.06,.72,.26),A=vec3(1.,.60,.10);
        vec2 u=vec2(t.x+t.y,t.x-t.y)/.200,i=floor(u),f=abs(fract(u)-.5); a*=op((max(f.x,f.y)-.455)*.200*.707); float m=mod(i.x+3.*i.y+40.*k+80.,5.); g=m<.5?A:m<1.5?B:m<2.5?R:m<3.5?G:vec3(1.,.93,.80); }
      c=a*mix(g,vec3(1.,.95,.86),.10); if(abs(q.x)<.70)c+=vec3(op(length(vec2((fract(q.x/.140+.5)-.5)*.140,q.y-1.02))-.046)+op(tri(vec2((fract(q.x/.140)-.5)*.140,q.y-1.115),.055)));`,
`                                 // Damascus: a grille with its knots, and over it an arch filled with threes and sixes
      float a=op(bx(q-vec2(0,-.52),vec2(.53,.54))); vec2 f=(fract(q/vec2(.212,.216)+vec2(0.,.42))-.5)*vec2(.212,.216); a*=1.-op(min(length(f)-.030,min(abs(f.x),abs(f.y))-.0105));
      vec2 p=q-vec2(0,.55); float r=length(vec2(p.x,max(p.y,0.))),in1=max(r-.47,-p.y-.36);
      if(in1<.02){ float s=.235,w=9.; for(int j=0;j<3;j++){ float g=float(j)*1.0472; float v=dot(p,vec2(cos(g),sin(g)))/s+.5; w=min(w,abs(fract(v)-.5)*s); }
        a+=op(max(in1,.0175-w)); vec2 z=vec2(abs(p.x),p.y); }
      c=vec3(clamp(a,0.,1.));`,
`                                 // Lebanon: the mandaloun, two pointed arches leaning on one thin column, and a flower of four petals
      vec2 t=vec2(abs(q.x)-.292,q.y); float y=t.y-.36,hw=.246-.030*smoothstep(.05,.02,abs(y))-.022*smoothstep(-1.36,-1.40,y);
      float d=y<0.?bx(t-vec2(0,-.36),vec2(hw,.74)):max(length(vec2(abs(t.x)+.14,y))-.386,-1.); float a=op(d); a*=1.-op(abs(t.y+.44)-.013); a*=1.-op(abs(t.x)-.0105);
      vec2 p=abs(q-vec2(0,.98)); a+=op(min(min(length(p-vec2(.098,0))-.080,length(p-vec2(0,.098))-.080),max(p.x,p.y)-.055));
      c=vec3(clamp(a,0.,1.));`,
`                                 // Oman: turned spindles below, a fan of gypsum petals above
      float a=op(bx(q-vec2(0,-.47),vec2(.56,.60))); float x=(fract(q.x/.160)-.5)*.160,b=.0125+.018*pow(abs(sin(q.y*19.)),6.)+.012*smoothstep(.10,.0,abs(abs(q.y+.47)-.30));
      a*=1.-op(abs(x)-b); a*=1.-op(abs(q.y+.47)-.022);
      vec2 p=q-vec2(0,.32); float r=length(p),th=atan(p.y,p.x);
      if(p.y>-.03){ float n=9.,f=abs(fract(th/3.14159*n)-.5),sc=.60+.035*cos(th*18.); float d=max(r-sc,-p.y); d=max(d,.215-r+.05*f); d=max(d,(f-.5)*r*.349+.012+.055*smoothstep(.45,.62,r)*f*2.*0.); a+=op(d); a+=op(max(r-.150,-p.y)); }
      c=vec3(clamp(a,0.,1.));`,
`                                 // Emirates: gypsum pierced with circles that cross, over two barred leaves
      float a=op(bx(vec2(abs(q.x)-.285,q.y+.54),vec2(.258,.52))); a*=1.-op(abs(fract(q.x/.129+.5)-.5)*.129-.0100); a*=1.-op(abs(q.y+.54)-.015);
      vec2 p=q-vec2(0,.50); float in1=max(length(vec2(p.x,max(p.y,0.)))-.545,-p.y-.42);
      if(in1<.02){ float s=.182; vec2 u=q/s,f=fract(u); float w=9.; for(int j=0;j<4;j++){ vec2 e=vec2(j%2,j/2); w=min(w,abs(length(f-e)-.7071)); } a+=op(max(in1,(.088-w)*s)); }
      c=vec3(clamp(a,0.,1.));`,
`                                 // Qatar: a panel of stars of eight points, and three slender openings
      float k=clamp(floor(q.x/.43+.5),-1.,1.); vec2 t=q; t.x-=.43*k; float a=op(max(bx(t-vec2(0,-.60),vec2(.150,.48)),-1.)); a=max(a,op(max(length(vec2(t.x,t.y+.12))-.150,-t.y-.13))); a*=1.-op(abs(t.y+.62)-.013); a*=1.-op(abs(t.x)-.0095);
      vec2 p=q-vec2(0,.62); float in1=bx(p,vec2(.585,.44));
      if(in1<.02){ float s=.2925; vec2 f=abs(fract(p/s+.5)-.5)*s; float st=min(max(f.x,f.y),(f.x+f.y)*.7071)-.108; a+=op(max(in1,.0145-abs(st)))*(st<0.?1.:.92); a*=1.-op(max(abs(length(f)-.040)-.0095,st)); }
      c=vec3(clamp(a,0.,1.));`,
`                                 // Bahrain: half a circle of coloured glass, and two louvred leaves, one of them left open
      float a=op(bx(q-vec2(0,-.40),vec2(.555,.66))); a*=1.-op(abs(q.x)-.026); a*=1.-op(abs(q.y+.40)-.026);
      if(q.x>.026){ a*=1.-op(abs(q.x-.29)-.262*1.02+.0)*0.; a*=op((abs(fract((q.y+.1*q.x*0.)/.080)-.5)-.225)*.080); a*=op(abs(q.x-.291)-.235); }
      c=vec3(a); vec2 p=q-vec2(0,.36); float r=length(p),th=atan(p.y,p.x);
      if(p.y>-.03){ const vec3 R=vec3(1.,.08,.05),B=vec3(.06,.20,1.),G=vec3(.04,.70,.24),A=vec3(1.,.62,.08);
        float n=7.,u=th/3.14159*n,k=floor(u),f=abs(fract(u)-.5); float d=max(max(r-.565,-p.y),(f-.5)*r*.449+.0125); float m=mod(k,4.); vec3 g=m<.5?R:m<1.5?A:m<2.5?B:G; if(r<.335)g=m<.5?A:m<1.5?G:m<2.5?R:B;
        c+=g*op(max(max(d,.0125-abs(r-.335)),.155-r)); c+=A*op(max(r-.135,-p.y)); }`,
`                                 // Sudan: mud bricks set apart in triangles, and a small square opening under them
      float a=op(bx(q-vec2(0,-.72),vec2(.40,.34))); a*=1.-op(abs(q.x)-.020); a*=1.-op(abs(q.y+.72)-.014);
      if(abs(q.x)<.70&&q.y>-.24&&q.y<1.02){ vec2 g=vec2(q.x/.232+.5,(q.y+.22)/.232),i=floor(g); vec2 f=(fract(g)-.5)*.232; if(mod(i.x+i.y,2.)>.5)f.y=-f.y; f.y+=.025; if(abs(i.x)<2.5+.1)a+=op(tri(f,.150)); }
      c=vec3(clamp(a,0.,1.));`,
`                                 // Ghadames: an arch, two slits, and small openings in the shape of what is painted beside them
      float y=q.y+.10; float d=y<0.?bx(q-vec2(0,-.60),vec2(.300,.50)):length(vec2(q.x,y))-.300; float a=op(d); a*=1.-op(abs(q.x)-.014); a*=1.-op(abs(q.y+.42)-.014);
      vec2 t=vec2(abs(q.x)-.56,q.y); a+=op(bx(t-vec2(0,-.56),vec2(.095,.44))); a+=op(tri(t-vec2(0,.10),.150));
      vec2 z=q-vec2(0,.46); float k=clamp(floor(z.x/.33+.5),-2.,2.); z.x-=.33*k; if(abs(k)<1.5||z.y<0.||true)a+=op((abs(z.x)+abs(z.y)-.112)*.7071)*step(abs(k),2.);
      z=q-vec2(0,.80); k=clamp(floor(z.x/.33),-1.,0.)+.5; z.x-=.33*k; a+=op(tri(z,.150)); a+=op(tri(q-vec2(0,1.08),.150));
      c=vec3(clamp(a,0.,1.));`,
`                                 // Tunisia: wrought iron in scrolls, painted blue, under a low horseshoe
      vec2 p=q-vec2(0,.50); float a=op(bx(q-vec2(0,-.34),vec2(.53,.72))); float ar=max(length(p)-.585,-p.y-.13); a=max(a,op(ar)); a*=1.-op(abs(q.y-.36)-.026);
      if(q.y<.36){ float x=(fract(q.x/.265)-.5)*.265; a*=1.-op(abs(x)-.0105); a*=1.-op(abs(fract((q.y+.70)/.70)-.5)*.70-.0130);
        vec2 f=vec2(abs(x)-.066,(fract((q.y+.35)/.35)-.5)*.35); a*=1.-op(abs(length(f-vec2(0,.070))-.052)-.0082); a*=1.-op(abs(length(f+vec2(0,.070))-.052)-.0082); a*=1.-op(max(length(f-vec2(0,.070))-.017,-1.)); a*=1.-op(max(length(f+vec2(0,.070))-.017,-1.)); }
      else{ float r=length(q-vec2(0,.36)),th=atan(q.y-.36,q.x),f=abs(fract(th/3.14159*9.)-.5); a*=op((f-.5)*r*.349+.0105); a*=1.-op(abs(r-.40)-.011); a*=1.-op(r-.105); }
      c=vec3(clamp(a,0.,1.));`,
`                                 // the M'zab: the wall is almost whole, and the light comes in pieces
      vec2 s=vec2(.36,.385),g=q/s+vec2(.5,.27),i=floor(g); vec2 r=h2(i+vec2(id*5.+11.,23.)),r2=h2(i+vec2(id*9.+3.,41.)); vec2 f=(fract(g)-.5)*s-(r2-.5)*vec2(.10,.10); float a=0.;
      if(abs(i.x)<2.5&&abs(i.y)<3.5&&r.x<.74){ vec2 h=vec2(.062+.062*r.y,.070+.085*fract(r.y*7.3)); float d=bx(f,h); if(r2.x>.62)d=f.y>h.y-h.x?length(vec2(f.x,f.y-h.y+h.x))-h.x:d; if(r2.y>.86)d=length(f)-h.x; a=op(d); }
      c=vec3(a);`,
`                                 // Oualata: three arched slits, round holes above them, a triangle over all
      float k=clamp(floor(q.x/.375+.5),-1.,1.); vec2 t=q; t.x-=.375*k; float up=k==0.?.14:0.,y=t.y-.12-up; float a=op(y<0.?bx(t-vec2(0,-.45+up*.5),vec2(.132,.57+up*.5)):length(vec2(t.x,y))-.132); a*=1.-op(abs(t.y+.46)-.015);
      vec2 z=q-vec2(0,.60); float j=clamp(floor(z.x/.235+.5),-2.,2.); z.x-=.235*j; a+=op(length(z)-.074); a+=op(tri(vec2(abs(q.x)-.235,q.y-.86),.135)); a+=op(length(q-vec2(0,.90))-.095)*(1.-op(min(abs(q.x),abs(q.y-.90))-.0125));
      c=vec3(clamp(a,0.,1.));`,
`                                 // Mogadishu: a pointed arch, its head carved like a flower, slats below and an open middle
      vec2 p=q-vec2(0,.38); float a=op(bx(q-vec2(0,-.42),vec2(.50,.66))); a*=1.-op(abs(abs(q.x)-.19)-.018); a*=1.-op(abs(q.y+.42)-.018); if(abs(q.x)>.19)a*=op((abs(fract((abs(q.x)-.19)/.0775)-.5)-.29)*.0775);
      float in1=max(length(vec2(abs(q.x)+.16,p.y))-.66,.045-p.y);
      if(in1<.02){ vec2 z=p-vec2(0,.275); float r=length(z),th=atan(z.y,z.x),f=abs(fract(th/6.28318*12.)-.5); float w=max(abs(r-.140)-.062+.30*f*f,(f-.41)*r*.52); w=min(w,r-.050); float f2=abs(fract(th/6.28318*24.+.5)-.5); w=min(w,max(.232-r,(f2-.36)*r*.262)); a+=op(max(in1,w)); }
      c=vec3(clamp(a,0.,1.));`,
`                                 // Djibouti: a wide arcade arch, louvred shutters drawn almost shut
      vec2 p=q-vec2(0,.30); float r=length(p),th=atan(p.y,p.x); float a=op(bx(q-vec2(0,-.42),vec2(.64,.66)));
      float x=abs(q.x); if(x>.115){ a*=1.-op(abs(x-.150)-.036)*1.; a*=1.-op(abs(x-.60)-.040); a*=1.-op(abs(q.y+.36)-.034); a*=op((abs(fract(q.y/.094)-.5)-.215)*.094); }
      if(p.y>-.02){ float f=abs(fract(th/3.14159*5.)-.5); a+=op(max(max(r-.64,-p.y+.03),max((f-.5)*r*.628+.016,.20-r)))+op(max(r-.165,-p.y+.03)); }
      c=vec3(clamp(a,0.,1.));`,
`                                 // Comoros: a scalloped arch over a carved lattice with a flower at each crossing
      vec2 p=q-vec2(0,.36); float r=length(p),th=atan(p.y,p.x); float a=op(max(r-.50-.052*abs(cos(th*5.)),-p.y+.02)); a*=1.-op(abs(q.x)-.016)*1.; a*=1.-op(abs(r-.27)-.014);
      float b=op(bx(q-vec2(0,-.40),vec2(.535,.67))); vec2 u=vec2(q.x+q.y,q.x-q.y)/.215,f=(fract(u)-.5)*.215*.7071,e=(fract(u+.5)-.5)*.215*.7071; float fl=length(e)-.036-.011*cos(6.*atan(e.y,e.x)); b*=1.-op(min(min(abs(e.x),abs(e.y))-.0125,fl)); a+=b;
      c=vec3(clamp(a,0.,1.));`],
  wall: [`                                   // Baghdad: pale yellow brick, worn at its edges
      float ch=.128,row=floor(p.y/ch),len=.335; vec2 g=vec2(p.x/len+.5*mod(row,2.)+.03*h1(vec2(row,3.)),p.y/ch),i=floor(g),f=fract(g);
      vec2 e=min(f,1.-f)*vec2(len,ch); float j=min(e.x,e.y)+.012*(mi-.5)+.006*(hi-.5),m=smoothstep(.006,.018,j),id=h1(i+2.),id2=h1(i+9.);
      h=.20*m+.24*hi+.18*mi+.10*id2; c=mix(vec3(.66,.52,.32),vec3(.87,.74,.51),id*.65+lo*.45); c=mix(c,vec3(.62,.42,.27),step(.88,id2)*.55); c*=.80+.30*hi; c=mix(vec3(.58,.50,.38)*(.8+.3*hi),c,m);`,
`                       // Damascus: a course of black stone, a course of white. Beirut: sandstone that drinks the rain
      float br=uPlace==14?1.:0.,ch=mix(.42,.36,br),row=floor(p.y/ch),len=mix(1.10,.78,br)*(.85+.3*h1(vec2(row,8.))); vec2 g=vec2(p.x/len+.5*mod(row,2.)+.31*h1(vec2(row,3.)),p.y/ch),i=floor(g),f=fract(g);
      vec2 e=min(f,1.-f)*vec2(len,ch); float j=min(e.x,e.y)+.010*(mi-.5)+.004*(hi-.5),m=smoothstep(.003,.015,j),id=h1(i+2.),id2=h1(i+9.),pk=fbm(p*vec2(12.,14.)+id*30.),po=smoothstep(.60,.78,fbm(p*vec2(7.,9.)+id*9.));
      h=.15*m+.26*hi+.20*mi+.08*id2-.16*po*br+.10*pk;
      vec3 wh=mix(vec3(.80,.71,.55),vec3(.94,.87,.73),id*.6+lo*.4),bk=mix(vec3(.21,.195,.19),vec3(.36,.33,.31),id*.6+lo*.4),sd=mix(vec3(.66,.46,.26),vec3(.86,.67,.43),id*.6+lo*.45);
      c=mix(mod(row,2.)<.5?wh:bk,sd,br); c*=.82+.22*hi+.12*pk; c=mix(c,c*vec3(.70,.60,.50),br*po*.7); c=mix(c,c*vec3(.72,.66,.58),smoothstep(.58,.82,fbm(p*vec2(1.7,.8)+11.))*.6); c=mix(vec3(.62,.54,.43)*(.8+.3*hi),c,m);`,
`                       // Muscat: lime over sarooj. Doha: gypsum, with a carved frieze
      float tr=fbm(vec2(p.x*1.6+p.y*.4,p.y*3.6+lo*3.)); h=.36*tr+.30*mi+.20*hi+.04*gr; c=uPlace==15?mix(vec3(.78,.71,.60),vec3(.94,.89,.80),lo*.6+tr*.5):mix(vec3(.76,.66,.50),vec3(.92,.85,.71),lo*.6+tr*.5); c*=.90+.15*hi;
      float ex=smoothstep(.655,.690,fbm(p*1.3+mi*.5+7.)); if(uPlace==15){ h-=.12*ex; c=mix(c,vec3(.66,.52,.38)*(.8+.35*hi),ex*.8); }
      else{ float y=abs(p.y-20.-1.33),b=smoothstep(.108,.102,y); vec2 z=vec2(fract(p.x/.20)-.5,(p.y-20.-1.33)/.20); float d=abs(abs(z.x)+abs(z.y)-.36)-.055,d2=length(z)-.10; float cv=smoothstep(.02,-.02,min(d,d2)); h=mix(h,h*.5+.10+.34*cv,b); h-=.30*smoothstep(.012,.0,abs(y-.112)); c*=1.-.20*b*(1.-cv)-.25*smoothstep(.012,.0,abs(y-.112)); }`,
`                       // Dubai and Mogadishu: coral from the sea under lime. Sand coloured in one, white in the other
      float wh=uPlace==24?1.:0.,w=fbm(p*vec2(2.2,1.5)+mi),po=smoothstep(.48,.72,fbm(p*2.1+5.+3.*wh)); {vec2 g=p*mix(24.,19.,wh),i=floor(g);vec2 r=h2(i);po*=smoothstep(.0,.05,.06+.24*r.y-length((fract(g)-.5-(r-.5)*.4)*vec2(1.,1.3+r.x)))*step(.62,h1(i+4.));}
      h=.34*mi+.26*hi+.12*w+.04*gr-.18*po; c=mix(mix(vec3(.66,.53,.37),vec3(.86,.74,.56),lo*.6+w*.5-.05),mix(vec3(.82,.78,.70),vec3(.96,.93,.86),lo*.6+w*.5-.05),wh); c*=.85+.21*hi; c=mix(c,c*vec3(.74,.68,.60),.55*smoothstep(.55,.80,fbm(vec2(p.x*4.,p.y*.6)+2.))); c*=1.-.30*po;`,
`                       // Muharraq: white gypsum. Djibouti: yellow wash. Both worn off the sea stone
      float dj=uPlace==25?1.:0.,w=fbm(p*1.5+mi*.6+4.+9.*dj),ex=smoothstep(.695,.725,w+.05*(hi-.5)); float v=vor(p*vec2(3.1,4.2)+mi*.5),rk=smoothstep(.03,.16,v);
      float pl=.52+.18*mi+.18*hi+.04*gr,ro=.24+.17*rk+.22*fbm(p*9.)+.08*hi; h=mix(pl,ro,ex);
      vec3 cp=mix(mix(vec3(.80,.74,.65),vec3(.94,.90,.82),lo*.6+.4*fbm(p*2.6)),mix(vec3(.74,.50,.22),vec3(.90,.70,.38),lo*.6+.4*fbm(p*2.6)),dj),ck=mix(vec3(.52,.45,.36),vec3(.74,.67,.56),h1(floor(p*3.))*.4+mi*.6); cp*=.86+.22*hi; cp=mix(cp,vec3(.86,.78,.64),dj*.45*smoothstep(.56,.80,fbm(p*vec2(2.6,1.2)+3.))); ck*=.70+.36*rk; c=mix(cp,ck,ex); c*=1.-.30*smoothstep(.02,.0,abs(w-.695));`,
`                                   // Omdurman: jalous, mud laid by hand in courses, with a painted band
      float y=p.y+.05*sin(p.x*1.3)+.04*mi,co=abs(fract(y/.62)-.5)*.62; float w=fbm(p*2.+mi); h=.46*mi+.26*hi+.2*w+.05*gr+.10*smoothstep(.0,.09,.31-co);
      c=mix(vec3(.56,.38,.24),vec3(.78,.57,.39),lo*.7+w*.5-.1); c*=.84+.28*hi+.07*gr; float s=flecks(p,15.)+flecks(p+5.3,21.); c=mix(c,vec3(.80,.64,.42),.45*min(s,1.)); h+=.06*s; float cr=smoothstep(.02,.0,vor(p*1.7+mi*.6))*smoothstep(.54,.74,fbm(p*.7+6.)); c*=1.-.32*cr; h-=.3*cr;
      float b=p.y-20.-1.17; if(b>0.&&b<.36){ float wr=smoothstep(.72,.42,fbm(p*vec2(9.,7.))); float z=abs(fract(p.x/.30)-.5)*.30,tr=smoothstep(.008,-.008,b-.045-(.150-z)*1.75+.008*(hi-.5)),li=smoothstep(.012,.004,abs(b-.020)-.010)+smoothstep(.012,.004,abs(b-.335)-.010); c=mix(c,vec3(.90,.85,.74)*(.86+.2*hi),clamp(tr*step(.045,b)+li,0.,1.)*wr*.9); float d=length(vec2(.15-z,b-.245))-.032; c=mix(c,vec3(.55,.17,.10),smoothstep(.008,-.004,d)*wr); }`,
`                                   // Ghadames: gypsum smoothed by the palm of the hand, and what the women paint on it in red
      float w=fbm(p*1.3+mi*.4),w2=fbm(p*3.1+2.); h=.50*w+.30*w2+.14*hi+.03*gr; c=mix(vec3(.82,.77,.68),vec3(.95,.92,.85),lo*.6+w*.5); c*=.92+.11*hi;
      vec3 rd=vec3(.54,.10,.06); float y=p.y-20.,wr=smoothstep(.80,.40,fbm(p*vec2(8.,8.)+3.)),on=0.; float e=.006+.010*(hi-.5);
      float b=y-1.13; if(b>0.&&b<.32){ float z=abs(fract(p.x/.24)-.5)*.24; on=max(on,smoothstep(e+.004,e-.004,abs(b-.018)-.010)); on=max(on,smoothstep(e+.004,e-.004,abs(b-.300)-.010)); float t=(b-.055)-(.120-z)*1.55; on=max(on,smoothstep(.007,-.007,t+e)*step(.050,b)); on=max(on,smoothstep(.006,-.004,length(vec2(.12-z,b-.222))-.020)); }
      b=-1.10-y; if(b>0.&&b<.32){ float z=abs(fract(p.x/.24)-.5)*.24; on=max(on,smoothstep(e+.004,e-.004,abs(b-.018)-.010)); on=max(on,smoothstep(.006,-.004,abs(z+abs(b-.160)-.095)-.012+e)); on=max(on,smoothstep(.006,-.004,length(vec2(z,b-.160))-.024)); on=max(on,smoothstep(e+.004,e-.004,abs(b-.300)-.010)); }
      c=mix(c,rd*(.8+.4*hi),on*wr*.92);`,
`                                   // Sidi Bou Said: coat over coat of lime, and tiles along the foot of the wall
      float w=fbm(p*1.7+mi*.5),tr=fbm(vec2(p.x*2.2,p.y*5.+lo*3.)); h=.36*w+.22*tr+.20*hi+.04*gr; c=mix(vec3(.84,.83,.80),vec3(.96,.955,.93),lo*.5+w*.5); c*=.92+.10*hi; float cr=smoothstep(.014,.0,vor(p*1.9+mi))*smoothstep(.56,.74,fbm(p*.9+8.)); c*=1.-.25*cr; h-=.12*cr;
      float y=p.y-20.+1.10; if(y<0.){ float s=.30; vec2 g=vec2(p.x,y)/s,i=floor(g); vec2 f=fract(g)-.5,z=abs(f); float gl=smoothstep(.497,.485,max(z.x,z.y)); vec3 bl=vec3(.06,.17,.42),wh=vec3(.86,.85,.78),oc=vec3(.78,.50,.12),gn=vec3(.10,.36,.27);
        float st=min(max(z.x,z.y),(z.x+z.y)*.7071),r=length(f); vec3 t=wh; t=mix(t,bl,smoothstep(.012,-.012,abs(st-.30)-.035)); t=mix(t,oc,smoothstep(.012,-.012,st-.20)); t=mix(t,wh,smoothstep(.012,-.012,r-.125)); t=mix(t,bl,smoothstep(.012,-.012,r-.070)); vec2 cn=.5-z; t=mix(t,gn,smoothstep(.012,-.012,length(cn)-.13)); t=mix(t,wh,smoothstep(.012,-.012,length(cn)-.055)); t*=.84+.10*h1(i)+.14*mi; c=mix(vec3(.55,.52,.46),t,gl); h=.40+.10*gl+.05*mi+.05*lo;
        float ed=smoothstep(-.050,-.044,y); c=mix(c,bl*(.8+.3*hi),ed); h=mix(h,.60,ed); }`,
`                                   // Ghardaia: lime swept on with a branch of the palm
      vec2 z=vec2(p.x+.35*lo,p.y+.22*sin(p.x*.9)+.30*lo); float br=fbm(vec2(z.x*2.6,z.y*7.5)),lu=fbm(p*3.6+3.); h=.22*br+.46*lu+.22*hi+.04*gr; c=mix(vec3(.74,.62,.47),vec3(.93,.84,.69),lo*.55+lu*.45); c*=.84+.20*br+.10*hi;`,
`                                   // Oualata: red clay, and white lines drawn on it with a finger
      float w=fbm(p*1.8+mi*.5); h=.36*w+.30*mi+.24*hi+.05*gr; c=mix(vec3(.50,.25,.15),vec3(.70,.40,.26),lo*.6+w*.5-.05); c*=.84+.26*hi;
      vec2 s=vec2(1.78,1.36),g=vec2(p.x-20.,p.y-20.)/s+vec2(.0,.5)+vec2(.5*0.,0.),i=floor(g); vec2 z=(fract(g)-.5)*s; float r=length(z),th=atan(z.y,z.x),d=9.; if(abs(i.y)>.5)z+=9.; r=length(z);
      d=min(d,abs(r-.30-.055*cos(th*4.))-.0165); d=min(d,abs(r-.205-.050*cos(th*4.+3.1416))-.0140); d=min(d,abs(length(abs(z)-.078)-.050)-.0130); d=min(d,length(z)-.026); vec2 x=vec2(abs(z.x),abs(z.y)); d=min(d,abs(length(x-vec2(.0,.455))-.062)-.0140); d=min(d,abs(length(x-vec2(.455,.0))-.062)-.0140); d=min(d,length(x-vec2(.265,.265)*1.05)-.024);
      float bd=p.y-20.-1.20; float zz=abs(fract(p.x/.26)-.5)*.26; d=min(d,abs(bd)-.0115); d=min(d,abs(bd-.27)-.0115); d=min(d,abs(bd-.055-zz*1.15)-.0110); d=min(d,abs(length(vec2(zz,bd-.180))-.030)-.0085);
      float on=smoothstep(.007,-.005,d+.007*(hi-.5))*smoothstep(.80,.42,fbm(p*vec2(8.,7.)+5.)); c=mix(c,vec3(.93,.88,.79)*(.86+.2*hi),on*.92); h+=.07*on;`,
`                                   // Moroni: black stone from the mountain, set in white lime
      vec2 g=p*vec2(1.55,2.05)+.20*vec2(mi,lo); vec2 i=floor(g),f=fract(g); float a=9.,b=9.; vec2 k=i;
      for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 n=vec2(x,y);vec2 d=n+.5+(h2(i+n)-.5)*.70-f;float l=max(abs(d.x),abs(d.y))*.40+length(d)*.60;if(l<a){b=a;a=l;k=i+n;}else b=min(b,l);}
      float j=b-a+.06*(hi-.5),m=smoothstep(.055,.110,j),id=h1(k+2.),ve=0.; {vec2 q=p*30.+2.*vec2(mi,hi),n=floor(q),r=h2(n); ve=m*smoothstep(.0,.10,.05+.26*r.y-length(fract(q)-.5-(r-.5)*.45))*step(.45,h1(n+4.));} h=.20*m*smoothstep(0.,.35,j)+.26*hi+.16*mi+.08*id-.10*ve;
      c=mix(vec3(.21,.19,.19),vec3(.40,.36,.335),id*.6+lo*.5); c*=.80+.34*hi; c*=1.-.35*ve; c=mix(mix(vec3(.76,.71,.62),vec3(.90,.86,.78),mi)*(.84+.24*hi),c,m);`],
  mat: [0, 1, 1, 2, 3, 2, 4, 5, 6, 7, 8, 9, 3, 4, 10] };
  // each wall has its own small programs, made when it is first seen
  const source = (k, n) => { let t = (k === 'light' ? FL : FW).replace('PLACE', `const int uPlace=${n};`); if (n > 11) { const c = k === 'light' ? MORE.light[n - 12] : MORE.wall[MORE.mat[n - 12]]; t = t.slice(0, t.indexOf('//<<')) + '{' + c + '\n}\n' + t.slice(t.indexOf('//>>')); } return t; };
  const own = {}, forPlace = (k, n) => own[k + n] ??= prog(VQ, source(k, n));
  const none = gl.createVertexArray();

  const tex = (w, h, ifmt, fmt, type, mip, wrap) => {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, ifmt, w, h, 0, fmt, type, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap ? gl.REPEAT : gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  };
  const fbo = t => { const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return f; };

  const occ = tex(OW, OH, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, true, true), occF = fbo(occ);
  const msF = gl.createFramebuffer(), msR = gl.createRenderbuffer();
  gl.bindRenderbuffer(gl.RENDERBUFFER, msR); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, Math.min(4, gl.getParameter(gl.MAX_SAMPLES)), gl.RGBA8, OW, OH);
  gl.bindFramebuffer(gl.FRAMEBUFFER, msF); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, msR);

  const buf = d => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.STATIC_DRAW); return b; };
  const shape = {}; for (const k in Trees.mesh) shape[k] = { b: buf(Trees.mesh[k]), n: Trees.mesh[k].length / 2 };
  const quad = { b: buf([0, -.5, 1, -.5, 1, .5, 0, -.5, 1, .5, 0, .5]), n: 6 };
  const birdB = buf([0, .05, 0, -.10, .45, .02, 0, .05, .45, .02, .5, .09, .45, .02, 1, -.03, .5, .09, 0, .05, 0, -.10, -.45, .02, 0, .05, -.45, .02, -.5, .09, -.45, .02, -1, -.03, -.5, .09, -.05, .2, .05, .2, 0, -.34]);
  const birdV = gl.createVertexArray(); gl.bindVertexArray(birdV); gl.bindBuffer(gl.ARRAY_BUFFER, birdB); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  let grown = null;
  function grow(species, seed, frac) {
    const key = species + seed + frac.toFixed(3); if (grown?.key === key) return;
    if (grown) for (const d of grown.draws) { gl.deleteVertexArray(d.va); gl.deleteBuffer(d.ib); }
    const t = Trees.make(species, seed, frac), draws = [];
    const add = (prg, m, data, L) => {
      if (!data.length) return;
      const va = gl.createVertexArray(); gl.bindVertexArray(va);
      gl.bindBuffer(gl.ARRAY_BUFFER, m.b); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      const ib = buf(data);
      for (const [i, n, o] of [[1, 4, 0], [2, 4, 16], [3, 2, 32]]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 40, o); gl.vertexAttribDivisor(i, 1); }
      draws.push({ prg, va, ib, n: m.n, c: data.length / 10, L, v: m === shape.gap ? 1 : 0 });
    };
    for (const m in t.leaves) t.leaves[m].forEach((d, L) => add(P.leaf, shape[m], d, L));
    t.wood.forEach((d, L) => add(P.wood, quad, d, L));
    draws.sort((a, b) => a.v - b.v); grown = { key, draws };
  }

  function occlude(T, wind, birds) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, msF); gl.viewport(0, 0, OW, OH); gl.colorMask(true, true, true, true); gl.disable(gl.BLEND);
    gl.clearColor(1, 1, 1, 1); gl.clear(gl.COLOR_BUFFER_BIT);
    let cur = null;
    for (const d of grown.draws) {
      if (cur !== d.prg) { cur = d.prg; gl.useProgram(cur.p); gl.uniform1f(cur.u.uT, T); gl.uniform1f(cur.u.uW, wind); }
      gl.colorMask(d.L === 0, d.L === 1, d.L === 2, false); gl.bindVertexArray(d.va); gl.uniform1f(cur.u.uV, d.v);
      for (const x of [-8, 0, 8]) { gl.uniform1f(cur.u.uX, x); gl.drawArraysInstanced(gl.TRIANGLES, 0, d.n, d.c); }
    }
    if (birds.length) {
      gl.useProgram(P.bird.p); gl.uniform1f(P.bird.u.uV, 0); gl.bindVertexArray(birdV); gl.colorMask(false, true, false, false);
      for (const b of birds) for (const x of [-8, 0, 8]) { gl.uniform3f(P.bird.u.uP, b.x, b.y, b.s); gl.uniform1f(P.bird.u.uF, b.f); gl.uniform1f(P.bird.u.uX, x); gl.drawArrays(gl.TRIANGLES, 0, 27); }
    }
    gl.colorMask(true, true, true, true);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, msF); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, occF);
    gl.blitFramebuffer(0, 0, OW, OH, 0, 0, OW, OH, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    gl.bindTexture(gl.TEXTURE_2D, occ); gl.generateMipmap(gl.TEXTURE_2D);
  }

  // sets of buffers per output size: the screen, and prints
  const sets = {};
  function target(name, w, h, lw, lh, offscreen) {
    let s = sets[name];
    if (s && s.w === w && s.h === h && s.lw === lw) return s;
    if (s) { for (const t of [s.lt, s.wt, s.ot]) t && gl.deleteTexture(t); for (const f of [s.lf, s.wf, s.of]) f && gl.deleteFramebuffer(f); }
    s = sets[name] = { w, h, lw, lh, wallFor: -1 };
    s.lt = HF ? tex(lw, lh, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT, true) : tex(lw, lh, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, true); s.lf = fbo(s.lt);
    s.wt = tex(w, h, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, true); s.wf = fbo(s.wt);
    if (offscreen) { s.ot = tex(w, h, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, false); s.of = fbo(s.ot); }
    return s;
  }

  // Points spread evenly over the lit part of the source's disc.
  const vogel = n => Array.from({ length: n }, (_, i) => { const r = Math.sqrt((i + .5) / n), a = i * 2.39996323; return [r * Math.cos(a), r * Math.sin(a)]; });
  const V = { 24: vogel(24), 700: vogel(700) }, arr = new Float32Array(144);
  function disc(lit, dim) { // lit(x,y) -> bool, or null for a full disc
    let pts = V[24];
    if (lit) { const a = V[700].filter(p => lit(p[0], p[1])); const n = Math.min(48, a.length); pts = Array.from({ length: n }, (_, i) => a[Math.floor((i + .5) * a.length / n)]); }
    const w = pts.length ? dim / pts.length : 0;
    pts.forEach((p, i) => { arr[i * 3] = p[0]; arr[i * 3 + 1] = p[1]; arr[i * 3 + 2] = w; });
    return pts.length;
  }

  function viewOf(w, h) { const a = w / h, v = a >= 1 ? 1.5 : Math.max(1.5, .82 / a); return [v * a, v]; }

  // scene: {species, seed, frac, place, T, wind, birds, sources:[{col,d,el,rad,lit,dim}], amb, bou, exp, cup, fade}
  function draw(sc, opt = {}) {
    const w = opt.w || canvas.width, h = opt.h || canvas.height, q = opt.q || .5;
    const s = target(opt.name || 'main', w, h, Math.round(w * q), Math.round(h * q), !!opt.name), fr = opt.frame, view = fr ? [fr.v * w / h, fr.v] : viewOf(w, h);
    grow(sc.species, sc.seed, sc.frac); occlude(sc.T, sc.wind, sc.birds);
    gl.bindVertexArray(none); gl.disable(gl.BLEND);
    if (s.wallFor !== sc.place) {
      s.wallFor = sc.place; gl.bindFramebuffer(gl.FRAMEBUFFER, s.wf); gl.viewport(0, 0, w, h); const W = forPlace('wall', sc.place); gl.useProgram(W.p);
      gl.uniform2f(W.u.uRes, w, h); gl.uniform2f(W.u.uView, ...view); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindTexture(gl.TEXTURE_2D, s.wt); gl.generateMipmap(gl.TEXTURE_2D);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, s.lf); gl.viewport(0, 0, s.lw, s.lh); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT);
    const PL = forPlace('light', sc.place), L = PL.u; gl.useProgram(PL.p); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, occ); gl.uniform1i(L.uOcc, 0);
    gl.uniform2f(L.uRes, s.lw, s.lh); gl.uniform2f(L.uIds, ...(fr ? fr.ids : [-1, 1])); gl.uniform2f(L.uView, ...view); gl.uniform1f(L.uT, sc.T); gl.uniform1f(L.uCup, sc.cup); gl.uniform1f(L.uRain, sc.rain || 0);
    let dir = [0, 0];
    for (const o of sc.sources) {
      const n = disc(o.lit, o.dim ?? 1); if (!n) continue;
      const e = Math.sin(Math.max(0, o.el) * Math.PI / 180), k = o.rad;
      gl.uniform3fv(L.uS, arr); gl.uniform1i(L.uN, n);
      gl.uniform2f(L.uC, fr ? fr.x + o.d * fr.slip : o.d * Math.min(.85, .40 * view[0]), .16 - .30 * e - .04 + (fr ? fr.y : 0));
      gl.uniform3f(L.uM, o.d * .44, 1 + .22 * o.d * o.d, .94 + .20 * e);
      const R = [.105 * k, .034 * k, .010 * k];
      gl.uniform4f(L.uRad, ...R, .014 * k); gl.uniform1f(L.uSoft, Math.max(.007, .006 * k));
      gl.uniform3f(L.uLod, ...R.map(r => Math.max(0, Math.log2(r * 256 * 1.77 / Math.sqrt(o.lit ? 40 : 24)) - .35)));
      gl.uniform1f(L.uSun, o.d); gl.uniform3f(L.uOx, o.d * 2.3 / 8, o.d * 1.25 / 8, o.d * .42 / 8); gl.uniform1f(L.uOy, (e - .5) * .16);
      gl.uniform3f(L.uCol, ...o.col); gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!dir[0] && !dir[1]) dir = [-(o.d || .15) * 1.2 - .2, .55 + .6 * e];
    }
    gl.disable(gl.BLEND); gl.bindTexture(gl.TEXTURE_2D, s.lt); gl.generateMipmap(gl.TEXTURE_2D);
    gl.bindFramebuffer(gl.FRAMEBUFFER, opt.name ? s.of : null); gl.viewport(0, 0, w, h);
    const C = P.comp.u; gl.useProgram(P.comp.p); gl.uniform1i(C.uL, 0); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, s.wt); gl.uniform1i(C.uWall, 1); gl.activeTexture(gl.TEXTURE0);
    gl.uniform2f(C.uRes, w, h); const px = Math.max(1, h / 900); gl.uniform2f(C.uPx, px / w, px / h); gl.uniform2f(C.uDir, ...dir);
    gl.uniform3f(C.uAmb, ...sc.amb); gl.uniform3f(C.uBou, ...sc.bou); gl.uniform1f(C.uExp, sc.exp); gl.uniform1f(C.uSeed, opt.seed ?? (sc.T * 7.3 % 10)); gl.uniform1f(C.uBW, opt.bw ? 1 : 0); gl.uniform1f(C.uBump, [4.2, 4.6, 3.4, 2.2, 4.2, 3.4, 3.6, 3.8, 3.6, 4.4, 2.4, 4.0, 2.7, 3.4, 3.8, 3.8, 3.8, 3.8, 4.0, 4.4, 4.2, 3.6, 4.4, 4.0, 3.8, 4.0, 3.6][sc.place]); gl.uniform1f(C.uFade, sc.fade ?? 1);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (!opt.bw && sc.dust !== 0) {
      const M = P.mote; gl.useProgram(M.p); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.uniform1i(M.u.uL, 0); gl.uniform1f(M.u.uT, sc.T); gl.uniform1f(M.u.uW, sc.wind); gl.uniform1f(M.u.uPx, px * 1.5); gl.uniform1f(M.u.uK, (sc.dust ?? 1) * (sc.fade ?? 1) * .85); gl.uniform2f(M.u.uDir, ...dir); gl.uniform2f(M.u.uRes, w, h);
      gl.drawArrays(gl.POINTS, 0, w > h ? 150 : 95); gl.disable(gl.BLEND);
    }
    if (!opt.name) return;
    const px8 = new Uint8ClampedArray(w * h * 4), row = w * 4; gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(px8.buffer));
    const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), im = x.createImageData(w, h);
    for (let y = 0; y < h; y++) im.data.set(px8.subarray((h - 1 - y) * row, (h - y) * row), y * row);
    x.putImageData(im, 0, 0); return c;
  }
  return { draw, gl, occF, viewOf };
};
