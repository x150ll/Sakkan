/* مشاهد البحر والصحراء والأهوار. كلها ترسم لحظياً وتتفاعل مع الصوت واللمس */
const COMMON = `
precision highp float;
uniform vec2 R;uniform float T,A,B,FLASH;uniform vec3 TAP;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+17.1;a*=.5;}return s;}
float stars(vec2 p,float s){vec2 g=p*s,i=floor(g),f=fract(g)-.5;float n=h(i);
  vec2 o=vec2(h(i+3.),h(i+7.))*.6-.3;
  return step(.9,n)*smoothstep(.09,0.,length(f-o))*(.6+.4*sin(T*(1.+n*2.)+n*60.));}
vec2 screen(){return (gl_FragCoord.xy-.5*R)/min(R.x,R.y*.8);}
void finish(vec3 c){vec2 uv=gl_FragCoord.xy/R;c*=1.-.45*pow(length(uv-.5),2.4);c+=(h(gl_FragCoord.xy+fract(T))-.5)/200.;gl_FragColor=vec4(c,1.);}
`;

const SEA_FS = COMMON + `
vec3 sky(vec2 p){
  vec3 c=mix(vec3(.09,.2,.27),vec3(.008,.02,.055),smoothstep(0.,.75,p.y));
  c+=stars(p,38.)*smoothstep(.04,.3,p.y)+stars(p+3.,75.)*.5*smoothstep(.04,.3,p.y);
  vec2 m=vec2(.14,.46);float d=length(p-m);
  c+=vec3(.55,.68,.75)*exp(-d*9.)*.5;
  float disc=smoothstep(.068,.064,d);
  c=mix(c,vec3(.93,.94,.88)*(.82+.25*fbm(p*28.)),disc);
  float cl=smoothstep(.45,.85,fbm(vec2(p.x*1.6+T*.008,p.y*6.)));
  c=mix(c,vec3(.07,.13,.18)+vec3(.25,.3,.3)*exp(-d*4.),cl*.6*smoothstep(.0,.15,p.y)*smoothstep(.7,.3,p.y));
  return c;
}
float waves(vec2 w){return fbm(w*vec2(.8,2.2)+vec2(T*.09,-T*.35))+.45*fbm(w*vec2(2.6,6.)+vec2(-T*.3,-T*.5));}
void main(){
  vec2 p=screen();float hz=.02;vec3 c;
  if(p.y>hz)c=sky(p-vec2(0.,hz));
  else{
    float d=hz-p.y,z=.22/(d+.012);vec2 w=vec2(p.x*z,z*1.6);
    float e=.08,n0=waves(w),nx=waves(w+vec2(e,0.))-n0,nz=waves(w+vec2(0.,e))-n0;
    float tap=0.;
    if(TAP.z<4.){float r=length((p-TAP.xy)*vec2(1.,2.6));tap=sin(r*75.-TAP.z*11.)*exp(-r*7.-TAP.z*1.2)*smoothstep(TAP.z*.5+.02,TAP.z*.5-.05,r);}
    vec3 refl=sky(vec2(p.x+nx*.5+tap*.03,d+nz*.35+tap*.03));
    c=mix(vec3(.008,.04,.058),refl,clamp(.25+.6*smoothstep(.45,0.,d),0.,1.));
    float path=exp(-pow((p.x-.14+nx*.3)/(.05+d*.55),2.));
    float spark=smoothstep(.04,.12,nz+nx*.5+tap*.1);
    c+=vec3(.75,.85,.82)*path*(spark*.8+.07);
    /* الموجة على الشاطئ تتقدم مع صوت البحر نفسه */
    float shore=-.56+A*.17+.025*sin(p.x*5.+T*.4)+.04*(fbm(vec2(p.x*4.,T*.12))-.5);
    float land=smoothstep(shore+.006,shore-.006,p.y);
    float wet=smoothstep(-.34,-.56,p.y);
    vec3 sand=mix(vec3(.085,.074,.06),vec3(.035,.04,.042),wet)*(.82+.36*vn(p*220.));
    sand+=vec3(.2,.27,.29)*wet*path*.35;
    c=mix(c,sand,land);
    float edge=exp(-abs(p.y-shore)*55.)*(.4+.8*fbm(vec2(p.x*28.,p.y*40.+T)));
    float lace=smoothstep(.55,.75,fbm(p*vec2(55.,95.)+vec2(0.,T*.25)))*smoothstep(shore+.11,shore,p.y)*(1.-land);
    c+=vec3(.55,.66,.68)*(edge+lace*.3)*(.45+A*.7);
    c=mix(c,vec3(.09,.2,.27),exp(-d*38.)*.8);
  }
  {
    vec2 o=vec2(-.27+.02*sin(T*.05),hz+.004+.003*sin(T*.9));vec2 q=p-o;
    q.y-=q.x*.04*sin(T*.7);
    float hull=step(abs(q.x),.055+q.y*1.6)*step(-.014,q.y)*step(q.y,.002);
    float mast=step(abs(q.x-.006),.0016)*step(0.,q.y)*step(q.y,.07);
    float sail=step(.008,q.x)*step(q.x,.008+(.066-q.y)*.55)*step(.008,q.y)*step(q.y,.066);
    c=mix(c,vec3(.012,.022,.033),max(max(hull,mast),sail*.9));
    vec2 lamp=o+vec2(-.028,.012);
    c+=vec3(1.,.66,.28)*(smoothstep(.006,.002,length(p-lamp))+exp(-length(p-lamp)*55.)*.5);
    float below=lamp.y-p.y-.02;
    c+=vec3(.9,.55,.2)*step(0.,below)*exp(-below*16.)*smoothstep(.012,0.,abs(p.x-lamp.x+.008*sin(p.y*240.+T*3.)))*.6;
  }
  finish(c);
}`;

const DESERT_FS = COMMON + `
float dune(float x,float base,float amp,float f,float s){return base+amp*(vn(vec2(x*f+s,s))-.5)+amp*.35*(vn(vec2(x*f*3.+s,1.))-.5);}
void main(){
  vec2 p=screen();
  vec3 c=mix(vec3(.13,.16,.2),vec3(.006,.014,.04),smoothstep(-.15,.7,p.y));
  vec2 pole=vec2(.3,.85);float a=T*.004;mat2 rot=mat2(cos(a),-sin(a),sin(a),cos(a));
  vec2 q=rot*(p-pole);
  float band=exp(-pow(dot(q-vec2(-.2,-.55),normalize(vec2(.7,.7)))*3.2,2.));
  c+=vec3(.09,.12,.15)*band*fbm(q*7.)*1.4;
  c+=stars(q,30.)*1.+stars(q+5.,62.)*.6+stars(q+9.,120.)*band*.9;
  /* شهاب بين حين وآخر */
  float sh=fract(T/13.),id=floor(T/13.);
  if(sh<.09){vec2 s0=vec2(h(vec2(id,1.))-.5,.45+.3*h(vec2(id,2.))),dir=normalize(vec2(-1.,-.5));vec2 r=p-s0-dir*sh*5.;
    float al=dot(r,-dir),ac=abs(dot(r,vec2(-dir.y,dir.x)));c+=vec3(.8,.9,1.)*smoothstep(.003,0.,ac)*step(0.,al)*exp(-al*16.)*(1.-sh/.09);}
  float fl=.72+.4*A+.14*(vn(vec2(T*7.,0.))-.5);
  vec2 F=vec2(0.,-.43);
  for(int i=0;i<3;i++){
    float fi=float(i),y=dune(p.x,-.06-fi*.13,.17-fi*.02,1.5+fi*.5,3.+fi*9.);
    float m=smoothstep(y+.003,y-.003,p.y);
    vec3 col=vec3(.052,.062,.082)*(1.-fi*.28)+vec3(.1,.13,.17)*exp(-(y-p.y)*26.)*(1.-fi*.3);
    col*=.9+.2*vn(vec2(p.x*150.,p.y*420.));
    c=mix(c,col,m);
  }
  float ground=smoothstep(-.1,-.3,p.y);
  float dist=length((p-F)*vec2(1.,2.1));
  c+=vec3(.75,.33,.08)*exp(-dist*4.6)*fl*ground*(.85+.3*vn(p*190.));
  c+=vec3(.3,.12,.03)*exp(-length(p-F-vec2(0.,.08))*5.)*fl;
  /* اللهب */
  vec2 f=(p-F)/vec2(.12,.25);
  float n=fbm(vec2(f.x*2.2,f.y*2.-T*2.6))-.5;
  float shape=1.-length(vec2((f.x+n*.7*f.y)/(1.-.75*clamp(f.y,0.,1.)),(f.y-.35)*1.5));
  float flame=smoothstep(0.,.45,shape+n*.8)*step(-.02,f.y)*(.8+.35*A);
  vec3 fc=mix(vec3(.85,.18,.02),vec3(1.,.62,.12),smoothstep(.1,.55,shape));
  fc=mix(fc,vec3(1.,.93,.7),smoothstep(.5,.85,shape));
  c=mix(c,fc,clamp(flame,0.,1.));
  /* الحطب والأحجار */
  for(int i=0;i<2;i++){float s=i==0?1.:-1.;vec2 d=p-F-vec2(0.,.008);float an=s*.28;d=mat2(cos(an),sin(an),-sin(an),cos(an))*d;
    float log_=smoothstep(.004,-.004,length(vec2(max(abs(d.x)-.11,0.),d.y))-.017);
    c=mix(c,vec3(.05,.022,.01)+vec3(.55,.16,.02)*smoothstep(.55,.8,vn(d*vec2(70.,160.)+T*.3))*fl,log_);}
  for(int i=0;i<34;i++){
    float fi=float(i),t=fract(T*(.12+.16*h(vec2(fi,1.)))+h(vec2(fi,2.)));
    vec2 e=F+vec2((h(vec2(fi,3.))-.5)*.12+sin(t*7.+fi)*.05*t,.03+t*(.35+.35*h(vec2(fi,4.))));
    c+=vec3(1.,.55,.15)*smoothstep(.0065,0.,length(p-e))*(1.-t)*1.4;
  }
  /* لمسة على الشاشة تطلق دفقة شرر */
  if(TAP.z<2.){for(int i=0;i<22;i++){float fi=float(i),an=h(vec2(fi,8.))*6.283,sp=.05+.16*h(vec2(fi,9.));
    vec2 e=TAP.xy+vec2(cos(an),sin(an))*sp*(1.-exp(-TAP.z*3.))+vec2(0.,TAP.z*TAP.z*-.05);
    c+=vec3(1.,.66,.25)*smoothstep(.008,0.,length(p-e))*(1.-TAP.z/2.);}}
  finish(c);
}`;

const MARSH_FS = COMMON + `
float arch(vec2 p,vec2 o,float w,float ht){vec2 d=(p-o)/vec2(w,ht);return step(0.,d.y)*step(dot(vec2(d.x*d.x,d.y),vec2(1.,1.)),1.);}
vec3 world(vec2 p){
  vec3 c=mix(vec3(.93,.62,.36),vec3(.36,.52,.56),smoothstep(0.,.3,p.y));
  c=mix(c,vec3(.07,.17,.25),smoothstep(.25,.85,p.y));
  vec2 s=vec2(-.16,.11);float d=length(p-s);
  c+=vec3(1.,.66,.33)*exp(-d*7.)*.55;c=mix(c,vec3(1.,.91,.68),smoothstep(.062,.056,d));
  c=mix(c,c*.74+vec3(.14,.09,.06),smoothstep(.45,.8,fbm(vec2(p.x*1.4-T*.006,p.y*8.)))*smoothstep(.02,.2,p.y)*smoothstep(.6,.25,p.y));
  c=mix(c,vec3(.19,.25,.25),step(p.y,.018+.028*vn(vec2(p.x*14.,2.))+.02*vn(vec2(p.x*60.,3.))));
  /* المضيف: بيت القصب */
  float m=arch(p,vec2(.23,0.),.13,.13);
  c=mix(c,vec3(.14,.14,.13)+vec3(.06,.035,.01)*step(.6,fract(p.x*55.)),m);
  c=mix(c,vec3(.04,.035,.03),arch(p,vec2(.23,0.),.035,.075));
  for(int i=0;i<4;i++){float x=.23+(float(i)-1.5)*.08;c=mix(c,vec3(.1,.11,.1),step(abs(p.x-x),.004)*step(0.,p.y)*step(p.y,.155));}
  return c;
}
/* طبقة قصب: n عدد السيقان في الوحدة */
float reeds(vec2 p,float base,float n,float ht,float seed,float side){
  float m=0.,id0=floor(p.x*n);
  for(int k=-2;k<=2;k++){
    float id=id0+float(k),r=h(vec2(id,seed)),x=(id+.2+.6*h(vec2(id,seed+1.)))/n;
    float height=ht*(.45+.75*r)*smoothstep(side-.18,side+.2,abs(x));
    float t=(p.y-base)/max(height,.001);
    if(t<0.||t>1.||height<.02)continue;
    float sway=(sin(T*.8+id*1.7)*.35+sin(T*1.9+id)*.12+(r-.5))*(.02+B*.045)*t*t;
    float dx=abs(p.x-x-sway);
    m=max(m,smoothstep(.0035*(1.-t*.7)+.0012,.0035*(1.-t*.7),dx));
    if(r>.55)m=max(m,step(length(vec2(dx*3.2,(t-.93)*height)),.028));
  }
  return m*smoothstep(base,base+ht*.3,p.y);
}
void main(){
  vec2 p=screen();float hz=-.04;vec3 c;
  if(p.y>hz)c=world(p-vec2(0.,hz));
  else{
    float d=hz-p.y;vec2 w=vec2(p.x/(d+.06),1./(d+.06));
    float rip=(fbm(w*vec2(1.2,2.4)+vec2(T*.06,-T*.12))-.5)*.05*smoothstep(0.,.3,d);
    if(TAP.z<5.){float r=length((p-TAP.xy)*vec2(1.,2.8));rip+=sin(r*70.-TAP.z*10.)*.022*exp(-r*5.-TAP.z*.8)*smoothstep(TAP.z*.35+.03,TAP.z*.35-.05,r);}
    c=world(vec2(p.x+rip,d+rip*.8))*mix(.82,.45,smoothstep(0.,.8,d))+vec3(0.,.012,.018);
    c+=vec3(1.,.75,.45)*exp(-pow((p.x+.16+rip*2.)/(.04+d*.2),2.))*smoothstep(.0,.03,abs(rip)*2.)*.6;
  }
  /* ضباب الفجر */
  float mist=fbm(vec2(p.x*2.2-T*.025,p.y*9.+T*.008));
  c=mix(c,vec3(.78,.66,.55),exp(-pow((p.y-hz)*9.,2.))*smoothstep(.3,.75,mist)*.75);
  /* سرب طيور */
  for(int i=0;i<6;i++){float fi=float(i);
    vec2 o=vec2(mod(T*.035+fi*.045+.3*h(vec2(floor(T/40.),1.)),1.8)-.9,.36+.05*sin(fi*2.3)+fi*.012+.008*sin(T*.7+fi));
    vec2 q=p-o;float wing=abs(q.x)*(.35+.35*sin(T*6.+fi*1.3));
    c=mix(c,vec3(.08,.1,.12),smoothstep(.0035,.0015,abs(q.y-wing))*step(abs(q.x),.017));}
  {
    float x=mod(T*.012+.25,1.7)-.85;vec2 q=p-vec2(x,hz-.095+.002*sin(T*1.3));
    float k=q.x/.13;float deck=-.008+.03*pow(abs(k),3.);
    float hull=step(abs(k),1.)*step(q.y,deck)*step(deck-.017*(1.-k*k*.7),q.y);
    float man=step(length((q-vec2(.035,.075))*vec2(1.,1.)),.011)+step(abs(q.x-.035+(q.y-.03)*.1),.012*(1.-clamp(q.y/.09,0.,.6)))*step(-.008,q.y)*step(q.y,.066);
    vec2 pa=q-vec2(.055,.05),ba=vec2(.045,-.085);float pole=step(length(pa-ba*clamp(dot(pa,ba)/dot(ba,ba),-.4,1.)),.0022);
    c=mix(c,vec3(.035,.045,.048),clamp(hull+man+pole,0.,1.));
    float wake=step(abs(q.y+.03+.003*sin(q.x*140.+T*4.)),.0022)*step(abs(k+.4),1.1);
    c+=vec3(.5,.36,.22)*wake*.35;
  }
  c=mix(c,vec3(.12,.15,.14),reeds(p,-.3,38.,.3,3.,.3));
  c=mix(c,vec3(.06,.08,.07),reeds(p,-.6,28.,.55,7.,.27));
  c=mix(c,vec3(.018,.026,.022),reeds(p,-1.1,19.,1.05,11.,.34));
  finish(c);
}`;
