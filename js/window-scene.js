/* النافذة الماطرة: رسم المدينة والزجاج */
const WINDOW_FS=`
precision highp float;
uniform vec2 R;uniform float T,RAIN,DROPS,WIND,FIRE,FLASH;uniform sampler2D FOG,SHARP,SOFT;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
/* المدينة خلف الزجاج: لوحة حادة وأخرى ضبابية، و b يمزج بينهما */
vec3 city(vec2 p,float b){
  vec2 uv=p*min(R.x,R.y*.8)/R+.5;
  uv=clamp(vec2(uv.x,1.-uv.y),.001,.999);
  vec3 c=mix(texture2D(SHARP,uv).rgb,texture2D(SOFT,uv).rgb,smoothstep(.04,.8,b));
  c+=FLASH*vec3(.3,.4,.52)*(.3+vn(p*3.))*smoothstep(-.15,.5,p.y);
  return c;
}
/* قطرات منزلقة: xy انحراف العدسة، z القناع، w الأثر */
vec4 slide(vec2 p,float s,float seed){
  vec2 a=vec2(1.,.34),g=p*s/a;
  float col=floor(g.x);g.y+=T*.16+h(vec2(col,seed))*9.;
  vec2 id=floor(g),f=fract(g)-.5;float n=h(id+seed);
  if(n>DROPS*.75+.08)return vec4(0.);
  float ph=fract(T*(.07+n*.11)+n*7.),y=.42-.84*smoothstep(0.,1.,ph);
  float x=(h(id+2.)-.5)*.5+sin((f.y+n*6.)*7.)*.035+WIND*.12*(y);
  vec2 d=(f-vec2(x,y))*a;
  float m=smoothstep(.13,.09,length(d*vec2(1.,.85)));
  float tr=smoothstep(.07,.02,abs(f.x-x))*step(y,f.y)*smoothstep(.5,y,f.y);
  return vec4(d*m*4.,m,tr);
}
vec3 beads(vec2 p,float s,float seed){
  vec2 g=p*s,id=floor(g),f=fract(g)-.5;float n=h(id+seed);
  vec2 o=vec2(h(id+3.),h(id+8.))*.5-.25,d=f-o;
  float life=fract(T*.03*(1.+n)+n*9.);
  float r=(.08+.17*h(id+5.))*smoothstep(1.,.75,life)*smoothstep(0.,.02,life);
  float m=smoothstep(r,r*.7,length(d))*step(.55-DROPS*.35,n);
  return vec3(d*m,m);
}
void main(){
  vec2 uv=gl_FragCoord.xy/R,p=(gl_FragCoord.xy-.5*R)/min(R.x,R.y*.8);
  float clear=texture2D(FOG,vec2(uv.x,1.-uv.y)).r;
  vec4 s1=slide(p,5.,1.),s2=slide(p+.37,8.,2.);
  vec3 b1=beads(p,17.,3.),b2=beads(p,31.,5.);
  float m=max(max(s1.z,s2.z),max(b1.z,b2.z)),trail=max(s1.w,s2.w);
  float wipe=clamp(clear+trail*.8,0.,1.);
  vec3 c=city(p,mix(.42,.0,wipe));
  c=mix(c,c*.8+vec3(.035,.058,.07),(1.-wipe)*.25);
  /* خيوط المطر في الخارج */
  vec2 q=p;q.x+=q.y*(WIND*.4+.04);
  for(int i=0;i<2;i++){
    float s=38.+float(i)*26.;vec2 g=vec2(q.x*s,q.y*s*.09+T*(2.4+float(i)));
    float n=h(vec2(floor(g.x),float(i)));g.y+=n*7.;
    float on=step(1.-RAIN*.6,h(floor(g)+float(i)));
    c+=vec3(.2,.29,.35)*on*smoothstep(.16,0.,abs(fract(g.x)-.5))*smoothstep(0.,.45,fract(g.y))*smoothstep(.95,.5,fract(g.y))*(.32+FLASH);
  }
  if(m>0.){
    vec2 off=s1.xy*.35+s2.xy*.25+b1.xy*.13+b2.xy*.08;
    vec3 lens=city(p-off*2.2,.1)*1.3;
    float len=length(off)*14.;
    lens*=1.-.45*smoothstep(.1,.9,len);
    lens+=vec3(.55,.7,.8)*pow(max(0.,dot(normalize(off+1e-4),normalize(vec2(-.4,.8)))),6.)*smoothstep(.15,.6,len)*.35;
    lens+=vec3(.05,.09,.12);
    lens+=vec3(.8,.9,1.)*smoothstep(.035,.0,abs(len-.35))*step(off.y,0.)*.22;
    lens+=vec3(1.)*smoothstep(.3,0.,abs(len-.62))*smoothstep(.2,.9,dot(normalize(off+1e-4),normalize(vec2(-.5,.75))))*.35;
    c=mix(c,lens,m);
  }
  /* وهج الموقد منعكساً على الزجاج */
  float fl=.75+.25*vn(vec2(T*5.,1.))+.1*sin(T*13.);
  c+=vec3(.5,.2,.05)*FIRE*fl*exp(-2.6*distance(uv*vec2(R.x/R.y,1.),vec2(R.x/R.y,-.05)));
  for(int i=0;i<14;i++){
    float fi=float(i),t=fract(T*(.05+.05*h(vec2(fi,1.)))+h(vec2(fi,2.)));
    vec2 e=vec2(.98-h(vec2(fi,3.))*.3+sin(t*9.+fi)*.02,t*.45);
    c+=vec3(1.,.5,.15)*FIRE*(1.-t)*smoothstep(.006,0.,distance(uv*vec2(1.,R.y/R.x),e*vec2(1.,R.y/R.x)));
  }
  /* إطار النافذة */
  c*=1.-.55*pow(length(uv-.5),2.2);
  c+=(h(gl_FragCoord.xy+fract(T))-.5)/190.;
  gl_FragColor=vec4(c,1.);
}`;
/* رسم المدينة بدقة الشاشة */
function paintCity(w,h){
  const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),u=w/400;
  let seed=7;const R=(a=0,b=1)=>a+(seed=(seed*16807)%2147483647)/2147483647*(b-a);
  const grad=(y0,y1,stops)=>{const g=x.createLinearGradient(0,y0,0,y1);stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s));return g};
  const glow=(px,py,r,col,a)=>{const g=x.createRadialGradient(px,py,0,px,py,r);g.addColorStop(0,`rgba(${col},${a})`);g.addColorStop(1,`rgba(${col},0)`);x.fillStyle=g;x.fillRect(px-r,py-r,2*r,2*r)};
  const hor=h*.64;
  x.fillStyle=grad(0,hor,['#06101f','#123052','#3c5566','#8a6a50']);x.fillRect(0,0,w,h);
  for(let i=0;i<60;i++){x.save();x.translate(R(0,w),R(0,hor*.7));x.scale(3,1);glow(0,0,R(20,60)*u,i%3?'8,18,32':'110,135,160',i%3?.3:.07);x.restore()}
  glow(w*.76,h*.17,70*u,'200,220,240',.22);x.fillStyle='#e8eef2';x.beginPath();x.arc(w*.76,h*.17,11*u,0,7);x.fill();
  const layer=(base,col,minH,maxH,lit,size)=>{
    for(let px=-10*u;px<w;){
      const bw=R(22,54)*u,bh=R(minH,maxH)*h,top=base-bh;
      x.fillStyle=col;x.fillRect(px,top,bw,h-top);
      if(R()<.3)x.fillRect(px+bw*.45,top-R(8,22)*u,1.2*u,24*u);
      x.fillStyle='rgba(150,185,210,.12)';x.fillRect(px,top,bw,u);
      const s=size*u;
      for(let wy=top+s*2;wy<base-s;wy+=s*2.6)for(let wx=px+s*1.4;wx<px+bw-s*1.6;wx+=s*2.3)if(R()<lit){
        x.fillStyle=R()<.75?`rgba(255,${R(170,215)|0},110,${R(.5,1)})`:`rgba(160,210,235,${R(.35,.8)})`;x.fillRect(wx,wy,s,s*1.4)}
      px+=bw+R(0,3)*u;
    }
  };
  layer(hor,'#1c3146',.05,.2,.13,1.5);
  /* قبة ومئذنتان */
  const dx=w*.6,dy=hor-h*.07,dr=44*u;
  x.fillStyle='#112338';x.fillRect(dx-dr*1.25,dy,dr*2.5,h*.1);
  x.beginPath();x.moveTo(dx-dr,dy);x.bezierCurveTo(dx-dr*1.3,dy-dr*.9,dx-dr*.25,dy-dr*1.15,dx,dy-dr*1.65);x.bezierCurveTo(dx+dr*.25,dy-dr*1.15,dx+dr*1.3,dy-dr*.9,dx+dr,dy);x.fill();
  x.fillRect(dx-u,dy-dr*2,2*u,dr*.4);
  for(const m of [dx-dr*1.7,dx+dr*1.7]){const t=hor-h*.22;x.fillStyle='#112338';x.fillRect(m-4*u,t,8*u,h-t);x.fillRect(m-7*u,t+22*u,14*u,4*u);
    x.beginPath();x.moveTo(m-5*u,t);x.quadraticCurveTo(m-5*u,t-9*u,m,t-16*u);x.quadraticCurveTo(m+5*u,t-9*u,m+5*u,t);x.fill();glow(m,t+18*u,16*u,'110,220,170',.55)}
  glow(dx,dy,90*u,'255,185,95',.2);
  layer(hor+h*.045,'#0b1a29',.04,.15,.2,2.2);
  layer(hor+h*.11,'#060f19',.02,.1,.16,3);
  /* الشارع المبتل وانعكاساته */
  const road=hor+h*.11;x.fillStyle=grad(road,h,['#0b1620','#04080d']);x.fillRect(0,road,w,h-road);
  x.globalCompositeOperation='lighter';
  for(let i=0;i<70;i++){
    const px=R(0,w),len=R(.03,.22)*h,col=['255,175,80','255,210,150','90,175,200','235,70,55'][R(0,4)|0];
    for(let y=0;y<len;y+=3*u){x.fillStyle=`rgba(${col},${.34*(1-y/len)*R(.3,1)})`;x.fillRect(px+R(-3,3)*u,road+y,R(2,9)*u,1.4*u)}
  }
  for(let i=0;i<9;i++){
    const px=(i+R(.1,.9))*w/9,py=road-R(8,46)*u;
    glow(px,py,R(18,42)*u,'255,170,80',.55);x.fillStyle='#ffe8c0';x.beginPath();x.arc(px,py,2.4*u,0,7);x.fill();
  }
  for(let i=0;i<14;i++){const px=R(0,w),py=road+R(4,50)*u,col=i%2?'255,60,45':'255,240,210';glow(px,py,13*u,col,.7);glow(px+11*u,py,13*u,col,.7)}
  /* توهج إضافي للأضواء */
  x.filter='none';
  for(let i=0;i<45;i++)glow(R(0,w),hor+R(-.02,.2)*h,R(5,15)*u,['255,185,90','255,215,150','120,200,210'][R(0,3)|0],.75);
  return c;
}
/* ضبابية تعمل على كل المتصفحات: تصغير متكرر ثم تكبير */
function soften(src){
  let c=src;
  const size=(w,h)=>{const n=document.createElement('canvas');n.width=w;n.height=h;const x=n.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(c,0,0,w,h);c=n};
  for(const d of [2,4,8,14])size(Math.ceil(src.width/d),Math.ceil(src.height/d));
  for(const d of [8,4,2])size(Math.ceil(src.width/d),Math.ceil(src.height/d));
  return c;
}
