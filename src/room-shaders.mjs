
export const vert = /* glsl */ `
  attribute vec2 spec;
  varying vec2 vUv;
  varying vec3 vN,vP;
  varying float vMat;
  void main(){
    vUv=uv;vN=normal;vP=position;vMat=spec.x;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }
`
export const outlineVert = `
 attribute vec2 spec;
 uniform float unit;
 varying float valid;
 void main(){
   float w=spec.y;
   valid=w;
   vec3 n=normal;
   vec3 p=position+n*(w*1.36+min(.038,unit*.64));
   gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
   gl_Position.z+=.00009;
 }
`
export const outlineFrag = `
 varying float valid;
 void main(){if(valid<.0001)discard;gl_FragColor=vec4(.115,.087,.087,1.);}
`
export const frag= /* glsl */ `
varying vec2 vUv;
varying vec3 vN,vP;
varying float vMat;
uniform float colorMix,scalePx,unit;
uniform sampler2D atlas,master,tvFace;
const vec3 ink=vec3(.124,.093,.088),cream=vec3(1.,.961,.906),tan=vec3(.924,.842,.74),red=vec3(1.,.197,.104),blue=vec3(.038,.221,.915);
float hash(vec2 a){vec3 p=fract(vec3(a.xyx)*vec3(.1031,.103,.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float cut(float d,float r){
 float a=min(.35,fwidth(d)*.55+.002);
 return 1.-smoothstep(r-a,r+a,d);
}
float fourPetals(vec2 t,float r){
 vec2 a=abs(t);
 if(a.y>a.x)a=a.yx;
 return cut(length((a-vec2(r*.69,0.))*vec2(.76,1.2)),r*.364);
}
vec3 rug(vec2 pos){
 vec2 p=(pos-.5)*vec2(21.99,15.807);
 vec2 b=vec2(10.995,7.9035)-abs(p);
 float d=min(b.x,b.y),along=b.x<b.y?p.y:p.x;
 vec2 t=fract(p/1.564+.5)-.5;
 float k=(abs(t.x)+abs(t.y));
 vec3 c=mix(red,cream,cut(abs(k-.48),.019));
 c=mix(c,cream,fourPetals(t,.314));
 c=mix(c,red,cut(length(t),.098));
 vec2 q=abs(t)-.5;
 c=mix(c,cream,fourPetals(q,.225));
 c=mix(c,blue,cut(abs(q.x)+abs(q.y),.094));
 c=mix(c,cream,cut(length(abs(t)-.29),.049));
 if(d<1.61){
  c=blue;
  vec2 f=vec2(fract(along/.87+.5)-.5,(d-.854)/.913);
  c=mix(c,cream,fourPetals(f,.473));
  c=mix(c,red,cut(length(f),.137));
  c=mix(c,cream,cut(abs(abs(f.x)-.447)+abs(f.y),.125));
  float j=abs(d-.84);
  if(j>.453)c=cream;
  if(j>.518 && j<.675)c=mix(red,cream,cut(abs(fract(along*3.)-.5),.21));
  if(d<.077||abs(d-1.51)<.048)c=blue;
 }
 return c;
}
void main(){
 int m=int(floor(vMat+.5));
 vec2 screen=gl_FragCoord.xy/scalePx;
 vec3 n=normalize(vN);
 float noise=hash(floor(gl_FragCoord.xy))-.5;
 float l=dot(n,normalize(vec3(.21,.856,.463)));
 float b=dot(n,vec3(.63,.22,-.52));
 float a=screen.x-screen.y*.574;
 float phase=a*.225+.199*sin(vP.z*1.3+vP.x*2.2)+noise*.104;
 float hatch=1.-smoothstep(.058,.158,abs(fract(phase)-.5));
 float dotgrid=length(fract(mat2(.8,-.6,.6,.8)*screen*.308)-.5);
 float dots=1.-smoothstep(.179,.304,dotgrid);
 vec3 c=cream;
 if(m==0 || m==8 || m==15) c=ink;
 if(m==2||m==17)c=blue;
 if(m==3||m==16||m==19)c=red;
 if(m==4)c=tan;
 if(m==5)c=mix(vec3(1.,.92,.811),vec3(1.,.842,.138),colorMix);
 if(m==6)c=mix(vec3(1.,.935,.861),vec3(.978,.595,.292),colorMix);
 if(m==7)c=mix(cream,vec3(.227,.477,1.),colorMix);
 if(m==8)c=mix(ink,vec3(.064,.075,.274),colorMix);
 if(m==9)c=vec3(.71,.623,.56);
 if(m==10)c=vec3(.481,.372,.32);
 if(m==11){if(dotgrid>.303+.084*noise)discard;c=blue;}
 if(m==12){
   vec2 pt=fract(vec2(vP.z,vP.y)*2.148)-.5;
   c=mix(blue,ink,cut(length(pt),.142));
 }
 if(m==13)c=rug(vUv+noise*.0021);
 if(m==14)c=vec3(1.,.943,.866);
 if(m==18)c=vec3(.888,.809,.744);
 if(m==24)c=vec3(.91,.883,.831);
 if(m==25)c=vec3(.24,.225,.272);
 if(m==26)c=vec3(.764,.94,.214);
 if(m==27)c=vec3(.774,.016,.262);
 if(m==28)c=red;
 if(m==29)c=vec3(.082,.164,.037);
 if(m==30)c=mix(vec3(.278,.523,.153),red,colorMix);
 if(m==31)c=vec3(.98,1.,.647);
 if(m==20)c=texture2D(atlas,vUv).rgb;
 if(m==21)c=texture2D(master,vUv).rgb;
 if(m==22){
  c=texture2D(tvFace,vUv).rgb;
  c=mix(blue,cream,smoothstep(.17,.92,c.r));
  c*=.87+.13*step(.35,fract(vUv.y*39.));
 }
 if(m<20 && m!=11 && m!=16 && m!=17){
   float dark=1.-smoothstep(-.47,.38,l+.056*noise);
   float cross=1.-smoothstep(-.55,-.17,l);
   float detail=max(dark,hatch*b*.78);
   if(m==0 || m==8){
     c=mix(c,cream,.34*hatch*smoothstep(.854,1.,l)*(.6+.4*sin(vP.z*8.)));
   } else if(m==19 || m==3 || m==2 || m==12){
     c=mix(c,ink,dark*(.221+.59*hatch)+cross*.11);
     c=mix(c,cream,max(.0,smoothstep(.853,.949,l))*(.069+.42*hatch+.18*dots));
   } else{
     c=mix(c,vec3(.696,.542,.421),dark*.209);
     c=mix(c,ink,dark*(.45*hatch+.127*dots)+cross*.16);
     c=mix(c,blue,(.275+.38*dots)*cross);
   }
 }
 if(m!=0 && m!=8 && m!=15 && m!=11){
   float distress=smoothstep(.414,.515,noise)*.36;
   c=mix(c,cream,distress);
 }
 if(m==1 || m==4 || m==6 || m==7 || m==14 || m==18 || m==19){
   float ambient=0.;
   if(m==14||m==1||m==13){
    ambient=max(ambient,.55*smoothstep(14.75,16.,max(-vP.x,-vP.z))*(1.-smoothstep(.0,.98,vP.y)));
   }
   if(m==1||m==4||m==6||m==7||m==18){
    float corner=max(smoothstep(15.13,16.,-vP.x),smoothstep(15.13,16.,-vP.z));
    ambient=max(ambient,.55*corner*(.31+.69*smoothstep(15.6,16.,min(-vP.x,-vP.z))));
    ambient=max(ambient,.29*(1.-smoothstep(.05,.96,vP.y)));
   }
   float side=1.-smoothstep(-.014,.24,l);
   c=mix(c,ink,ambient*(.42+.58*hatch)+side*.105*hatch);
 }
 c+=noise*.053;
 gl_FragColor=vec4(c,1.);
}
`
