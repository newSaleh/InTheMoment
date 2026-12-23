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
  uniform sampler2D uOcc; uniform vec3 uS[48]; uniform int uN,uPlace; uniform vec2 uRes,uView,uC; uniform vec3 uM;
  uniform vec4 uRad; uniform vec2 uIds; uniform vec3 uOx,uLod,uCol; uniform float uOy,uT,uCup,uSoft,uRain,uSun;${noise}
  #define E uSoft
  float bx(vec2 p,vec2 h){vec2 d=abs(p)-h;return max(d.x,d.y);}
  float op(float d){return smoothstep(E,-E,d);}          // 1 where open
  float tri(vec2 p,float r){p.x=abs(p.x);return max(p.x*.866+p.y*.5,-p.y)-r*.5;}
  vec3 win(vec2 q){
    float sp=1.78,id=clamp(floor(q.x/sp+.5),uIds.x,uIds.y); q.x-=sp*id; vec3 c=vec3(0);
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
    if(uCup>.0&&id==0.){                                  // a cup on the sill, before three o'clock
      float sill=uPlace==0?-1.06:uPlace==4?-1.04:uPlace==5?-.96:uPlace==1?-1.08:uPlace==2?-1.14:-1.03;
      vec2 p=q-vec2(uPlace==2?.36:.30,sill); float w=.088+.05*p.y+.06*p.y*p.y*3.;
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
      vec2 b=q*vec2(.125,.25)+.5; vec2 k=e*vec2(.125,.25);
      float t=textureLod(uOcc,b+k*uRad.x+vec2(uOx.x,uOy),uLod.x).r;
      t*=textureLod(uOcc,b+k*uRad.y+vec2(uOx.y,uOy*.7),uLod.y).g;
      t*=textureLod(uOcc,b+k*uRad.z+vec2(uOx.z,uOy*.4),uLod.z).b;
      s+=w*t*uS[i].z;
    }
    o=vec4(s*uCol,1);
  }`;

  // The wall itself, painted once per place and size: albedo in rgb, height in a.
  const FW = `#version 300 es
  precision highp float; out vec4 o; uniform vec2 uRes,uView; uniform int uPlace;${noise}
  float vor(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y);float d=length(g+h2(i+g)-f);if(d<a){b=a;a=d;}else b=min(b,d);}return b-a;}
  float flecks(vec2 p,float s){vec2 g=p*s,i=floor(g);float m=0.;vec2 r=h2(i);if(r.x<.20){float a=r.y*6.283;vec2 f=fract(g)-.5;f=mat2(cos(a),-sin(a),sin(a),cos(a))*f;m=smoothstep(.42,.30,abs(f.x))*smoothstep(.055,.02,abs(f.y+.12*f.x*f.x));}return m;}
  void main(){
    vec2 p=(gl_FragCoord.xy/uRes*2.-1.)*uView+20.; vec3 c; float h;
    float lo=fbm(p*.9),mi=fbm(p*4.+9.),hi=fbm(p*26.);float gr=vn(p*190.);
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
      float id=h1(i+2.),pk=fbm(p*vec2(15.,21.)+id*30.); h=.34*m+.26*pk+.10*hi+.10*id;
      c=mix(vec3(.70,.60,.46),vec3(.86,.78,.64),id*.55+lo*.45); c*=.86+.22*pk; c=mix(vec3(.55,.47,.36),c,m);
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
    o=vec4(sqrt(c),clamp(h,0.,1.));
  }`;

  const FC = `#version 300 es
  precision highp float; out vec4 o; uniform sampler2D uL,uWall; uniform vec2 uRes,uPx,uDir; uniform vec3 uAmb,uBou; uniform float uExp,uSeed,uBW,uFade,uBump;
  float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
  void main(){
    vec2 u=gl_FragCoord.xy/uRes; vec4 w=texture(uWall,u); vec3 a=w.rgb*w.rgb;
    float hx=texture(uWall,u+vec2(uPx.x,0)).a-texture(uWall,u-vec2(uPx.x,0)).a, hy=texture(uWall,u+vec2(0,uPx.y)).a-texture(uWall,u-vec2(0,uPx.y)).a;
    float bump=clamp(1.-dot(vec2(hx,hy),uDir)*uBump,.45,1.6);
    vec3 L=texture(uL,u).rgb, b1=textureLod(uL,u,4.5).rgb, b2=textureLod(uL,u,7.).rgb;
    float vg=1.-.42*pow(length((u-.5)*vec2(1.05,1.)*1.25),2.2);
    vec3 c=a*(uAmb*(.8+.4*w.a)*vg + L*bump + (b1*.05+b2*.16)*uBou);
    c+=b1*.010+b2*.006;
    c*=uExp*uFade;
    if(uBW>.5){float g=dot(c,vec3(.34,.50,.16))*1.35;g*=pow(g/.42+1e-4,.34);g=1.-exp(-g*2.5);g=pow(g,.4545);g=smoothstep(.02,1.02,g)*.55+g*.45;g+=(h(gl_FragCoord.xy+uSeed)+h(gl_FragCoord.yx+uSeed*17.+91.)-1.)*.085*(1.1-g);c=vec3(g*.985+.012,g*.97+.012,g*.94+.012);}
    else{float l=dot(c,vec3(.3,.5,.2))+1e-4;c*=pow(l/.42,.34);c=1.-exp(-c*1.55);c=pow(c,vec3(.4545));c=mix(c,smoothstep(0.,1.,c),.30);c+=(h(gl_FragCoord.xy+uSeed)-.5)*.022;}
    o=vec4(c,1);
  }`;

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
  const P = { leaf: prog(VL, FB), wood: prog(VW, FB), bird: prog(VB, FB), light: prog(VQ, FL), wall: prog(VQ, FW), comp: prog(VQ, FC) };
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
    s.wt = tex(w, h, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, false); s.wf = fbo(s.wt);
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

  function viewOf(w, h) { const a = w / h, v = a >= 1 ? 1.5 : Math.max(1.5, .92 / a); return [v * a, v]; }

  // scene: {species, seed, frac, place, T, wind, birds, sources:[{col,d,el,rad,lit,dim}], amb, bou, exp, cup, fade}
  function draw(sc, opt = {}) {
    const w = opt.w || canvas.width, h = opt.h || canvas.height, q = opt.q || .5;
    const s = target(opt.name || 'main', w, h, Math.round(w * q), Math.round(h * q), !!opt.name), fr = opt.frame, view = fr ? [fr.v * w / h, fr.v] : viewOf(w, h);
    grow(sc.species, sc.seed, sc.frac); occlude(sc.T, sc.wind, sc.birds);
    gl.bindVertexArray(none); gl.disable(gl.BLEND);
    if (s.wallFor !== sc.place) {
      s.wallFor = sc.place; gl.bindFramebuffer(gl.FRAMEBUFFER, s.wf); gl.viewport(0, 0, w, h); gl.useProgram(P.wall.p);
      gl.uniform2f(P.wall.u.uRes, w, h); gl.uniform2f(P.wall.u.uView, ...view); gl.uniform1i(P.wall.u.uPlace, sc.place); gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, s.lf); gl.viewport(0, 0, s.lw, s.lh); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT);
    const L = P.light.u; gl.useProgram(P.light.p); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, occ); gl.uniform1i(L.uOcc, 0);
    gl.uniform2f(L.uRes, s.lw, s.lh); gl.uniform2f(L.uIds, ...(fr ? fr.ids : [-1, 1])); gl.uniform2f(L.uView, ...view); gl.uniform1i(L.uPlace, sc.place); gl.uniform1f(L.uT, sc.T); gl.uniform1f(L.uCup, sc.cup); gl.uniform1f(L.uRain, sc.rain || 0);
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
    gl.uniform3f(C.uAmb, ...sc.amb); gl.uniform3f(C.uBou, ...sc.bou); gl.uniform1f(C.uExp, sc.exp); gl.uniform1f(C.uSeed, opt.seed ?? (sc.T * 7.3 % 10)); gl.uniform1f(C.uBW, opt.bw ? 1 : 0); gl.uniform1f(C.uBump, [4.2, 4.6, 3.4, 2.2, 4.2, 3.4][sc.place]); gl.uniform1f(C.uFade, sc.fade ?? 1);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (!opt.name) return;
    const px8 = new Uint8ClampedArray(w * h * 4), row = w * 4; gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(px8.buffer));
    const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), im = x.createImageData(w, h);
    for (let y = 0; y < h; y++) im.data.set(px8.subarray((h - 1 - y) * row, (h - y) * row), y * row);
    x.putImageData(im, 0, 0); return c;
  }
  return { draw, gl, occF };
};
