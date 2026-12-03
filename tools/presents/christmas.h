// The Christmas presents (founder, 3 Dec 2026: Christmas-only surprises,
// "high quality render like our gift box"): a snow globe, and a Christmas
// cracker (whole, its two torn halves, and the paper crown inside).
// Included by scenes.h; rendered by bake-christmas.sh.

// a turned shape: prof(v) → (radius, height), round the y axis
static void lathe(const M4&M,std::function<V(F)>prof,std::function<V(F,F)>col,int m,int nu=72,int nv=40){
  grid(nu,nv,M,[=](F u,F v){V p=prof(v);F a=u*2*M_PI;return V(p.x*cosf(a),p.y,p.x*sinf(a));},col,m);
}
static std::function<V(F,F)> one(V c){return [=](F,F){return c;};}

// ── a snow globe ──
// a little pine, its foot at o, `h` tall: tiers of needles under snow, a gold star
static void globeTree(V o,F h,Rng&r){
  V g0=hex(0x16402c),g1=hex(0x2a6447);
  const int tiers=4;
  for(int i=0;i<tiers;i++){F t=(F)i/tiers;F y0=o.y+h*(.12f+t*.62f),R=h*(.36f-t*.07f),tall=h*.34f;
    lathe(trans(V(o.x,y0,o.z)),[=](F v){F rr=R*(1-v)*(1+.08f*sinf(v*40));return V(rr,tall*v-(1-v)*(1-v)*.04f*h,0);},[=](F u,F v){return mix(g0,g1,.5f+.5f*sinf(u*90+v*7));},LEAF,48,12);
    // snow lying on the tier's slope
    for(int k=0;k<14;k++){F a=r.f()*6.28f,q=.25f+r.f()*.55f;sphere(V(o.x+cosf(a)*R*(1-q)*.95f,y0+tall*q+.004f,o.z+sinf(a)*R*(1-q)*.95f),h*.028f,hex(0xf7f4ef),DIFF,8,6,V(1.3f,.55f,1.3f));}
    // baubles, red and gold
    for(int k=0;k<5;k++){F a=r.f()*6.28f,q=.08f+r.f()*.25f;V c=k%2?hex(0xb3141f):V(1.4f,1.0f,.45f);sphere(V(o.x+cosf(a)*R*(1-q),y0+tall*q,o.z+sinf(a)*R*(1-q)),h*.03f,c,k%2?SATIN:GOLD,10,8);}
  }
  capsule(V(o.x,o.y,o.z),V(o.x,o.y+h*.16f,o.z),h*.05f,h*.045f,hex(0x4a2e1e),DIFF);
  // the star: five points, gold
  V c(o.x,o.y+h*1.0f,o.z);F R=h*.09f,rr=h*.04f;
  for(int k=0;k<10;k++){F a0=k*M_PI/5-M_PI/2,a1=(k+1)*M_PI/5-M_PI/2;F ra=k%2?rr:R,rb=k%2?R:rr;
    V p0=c+V(ra*cosf(a0),-ra*sinf(a0),0),p1=c+V(rb*cosf(a1),-rb*sinf(a1),0);flat(c+V(0,0,.02f*h),p0,p1,V(1.5f,1.05f,.5f),GOLD);flat(c-V(0,0,.02f*h),p1,p0,V(1.5f,1.05f,.5f),GOLD);}
}
// a small cottage, its foot centred at o
static void globeHouse(V o,F s){
  V wall=hex(0x7a2a22),snow=hex(0xf7f4ef),win=V(2.6f,1.7f,.7f);
  rbox(trans(o+V(0,s*.3f,0)),V(s*.42f,s*.3f,s*.32f),.01f,wall,DIFF,[](V){return true;},false,10);
  // its roof, two slopes deep in snow
  for(int sd=-1;sd<=1;sd+=2){V a=o+V(-s*.5f,s*.6f,sd*s*.4f),b=o+V(s*.5f,s*.6f,sd*s*.4f),c=o+V(s*.5f,s*.92f,0),d=o+V(-s*.5f,s*.92f,0);flat(a,b,c,snow,DIFF);flat(a,c,d,snow,DIFF);}
  flat(o+V(-s*.42f,s*.6f,-s*.32f),o+V(-s*.42f,s*.6f,s*.32f),o+V(-s*.42f,s*.92f,0),wall,DIFF);flat(o+V(s*.42f,s*.6f,s*.32f),o+V(s*.42f,s*.6f,-s*.32f),o+V(s*.42f,s*.92f,0),wall,DIFF);
  // a lit window and a door, facing us
  for(F x:{-.2f,.2f})grid(2,2,M4(),[=](F u,F v){return o+V(s*(x-.08f+u*.16f),s*(.32f+v*.16f),s*.321f);},one(win),DIFF);
}
static Cam snowGlobe(){
  lightsWarm();light(V(-.2f,.6f,1),24,V(1.1f,1.0f,.92f));
  Rng r(12);
  F gy=1.62f,gr=1.0f; // the globe's middle, and how big
  // the base: turned walnut, a gold band, a darker foot
  LAY=1;
  lathe(M4(),[=](F v){F y=v*.72f;F rr=1.12f-.06f*smooth(.0f,.12f,v)+.02f*sinf(v*M_PI)-.26f*smooth(.55f,1,v);return V(rr,y,0);},[=](F u,F v){return mix(hex(0x2e1910),hex(0x5a3320),.5f+.5f*sinf(v*60+sinf(u*20)*.8f));},SATIN,96,40);
  lathe(trans(V(0,.13f,0)),[=](F v){return V(1.125f+.01f*sinf(v*M_PI),v*.07f,0);},one(V(1.45f,1.02f,.5f)),GOLD,96,6);
  lathe(trans(V(0,.6f,0)),[=](F v){return V(.9f+.02f*sinf(v*M_PI),v*.05f,0);},one(V(1.45f,1.02f,.5f)),GOLD,96,6);
  // inside: a mound of snow, the tree, the cottage, a few drifts
  LAY=2;
  F floorY=gy-.62f;
  grid(64,20,M4(),[=](F u,F v){F a=u*2*M_PI,q=v*.78f;F y=floorY+.16f*(1-q*q/.6f)+.03f*sinf(a*3+q*9)*q;return V(q*cosf(a),y,q*sinf(a));},one(hex(0xf2eee8)),DIFF);
  globeTree(V(-.22f,floorY+.12f,-.08f),1.0f,r);
  globeHouse(V(.36f,floorY+.08f,.18f),.36f);
  // (no snow in the water: it's live, drawn over the picture: blocks/giftbox/globeSnow.js)
  // the glass, full of water
  LAY=3;GLASS_IOR=1.36f;GLASS_SPLIT=.004f;
  sphere(V(0,gy,0),gr,V(1),GLASS,96,64);
  return{V(0,2.3f,9.4f),V(0,1.32f,0),20.5f,1.05f};
}

// ── a Christmas cracker ── PART: 0 whole, 1 its left half, 2 its right half, 3 the crown
static Cam cracker(int part){
  lightsWarm();light(V(-.1f,.6f,1),26,V(1.2f,1.05f,.95f));
  V red=hex(0x9e1420),deep=hex(0x5e0a12),gold=V(1.45f,1.02f,.5f),inside=hex(0xf2e6d2);
  // the radius along it, x from -1.75 to 1.75: the tube, the twisted necks, the frilled ends
  auto lerp=[](F a,F b,F t){return a+(b-a)*t;};
  auto rad=[=](F x)->F{F a=fabsf(x);F tube=.34f,neck=.13f,frill=.36f;if(a<1.0f)return tube;if(a<1.22f)return lerp(tube,neck,smooth(1.0f,1.22f,a));return lerp(neck,frill,smooth(1.22f,1.72f,a));};
  // crinkled paper: a little ripple round it and along it
  auto skin=[=](F x,F th){F a=fabsf(x);F crinkle=a>1.0f?.06f*sinf(th*22+x*9):.006f*sinf(th*12+x*9)+.004f*sinf(x*23);return rad(x)*(1+crinkle);};
  auto colOf=[=](F x,F th){F a=fabsf(x);// gold bands by the necks, a gold star print on the tube
    if(fabsf(a-.82f)<.05f||fabsf(a-.92f)<.02f)return gold;V c=mix(deep,red,.6f+.4f*sinf(th*22+x*9)*(a>1?1:.3f));
    if(a<.74f){F u=x*3.2f,v=th*1.7f;F fx=fabsf(u-floorf(u)-.5f),fy=fabsf(v-floorf(v)-.5f);if(powf(fx,.7f)+powf(fy,.7f)<.34f)return gold;}return c;};
  auto isGold=[=](F x,F th){V c=colOf(x,th);return c.x>1.2f;};
  // a part of the tube from x0 to x1; a torn edge at x1 (or x0) when `torn`
  auto tube=[&](F x0,F x1,int torn){const int nu=240,nv=110;
    vector<V>P((nu+1)*(nv+1));
    for(int j=0;j<=nv;j++)for(int i=0;i<=nu;i++){F th=(F)i/nu*2*M_PI;F t=(F)j/nv;F jag=.07f*fabsf(sinf(th*7))+.03f*sinf(th*19);F a=x0,b=x1;if(torn==1)b=x1+jag;if(torn==-1)a=x0-jag;F x=a+(b-a)*t;F rr=skin(x,th);P[j*(nu+1)+i]=V(x,rr*cosf(th),rr*sinf(th));}
    for(int j=0;j<nv;j++)for(int i=0;i<nu;i++){V a=P[j*(nu+1)+i],b=P[j*(nu+1)+i+1],c=P[(j+1)*(nu+1)+i+1],d=P[(j+1)*(nu+1)+i];F th=(i+.5f)/nu*2*M_PI,x=(a.x+c.x)*.5f;V col=colOf(x,th);int m=isGold(x,th)?FOIL:SATIN;flat(a,b,c,col,m);flat(a,c,d,col,m);
      // its card lining, a hair inside (seen at a torn end)
      V in=V(1,.96f,.96f);flat(a*in,c*in,b*in,inside,DIFF);flat(a*in,d*in,c*in,inside,DIFF);}
  };
  LAY=1;
  if(part==0)tube(-1.75f,1.75f,0);
  if(part==1)tube(-1.75f,.02f,1);
  if(part==2)tube(-.02f,1.75f,-1);
  if(part==3){// a paper crown, gold foil, folded flat and opening
    const int nu=240,nv=20;F R=.52f;
    grid(nu,nv,mul(rotX(-.42f),rotZ(.08f)),[=](F u,F v){F a=u*2*M_PI;F tri=fabsf(fmodf(u*9,1.f)-.5f)*2;F h=.16f+.2f*(1-tri);F y=v*h;F rr=R*(1+.015f*sinf(a*40));return V(rr*cosf(a),y,rr*sinf(a));},[=](F u,F v){return V(1.45f,1.0f,.46f)*(.92f+.08f*sinf(u*300));},FOIL);
  }
  return part==3?Cam{V(0,1.6f,7),V(0,.14f,0),12,1.05f}:Cam{V(0,1.7f,9.2f),V(0,0,0),13.5f,1.05f};
}
