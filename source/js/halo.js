// The topographic halo of the red relic (Graphite Halo, interactions_library): a contour cloud traced through a warped noise field.
export const HALO=(function(){
 function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
 const G3=[[1,1,0],[-1,1,0],[1,-1,0],[-1,-1,0],[1,0,1],[-1,0,1],[1,0,-1],[-1,0,-1],[0,1,1],[0,-1,1],[0,1,-1],[0,-1,-1]];
 function makeNoise(seed){const r=mulberry32(seed),p=new Uint8Array(256);for(let i=0;i<256;i++)p[i]=i;for(let i=255;i>0;i--){const j=Math.floor(r()*(i+1));[p[i],p[j]]=[p[j],p[i]]}
  const perm=new Uint8Array(512);for(let i=0;i<512;i++)perm[i]=p[i&255];const F3=1/3,G=1/6;
  return function(x,y,z){const s=(x+y+z)*F3,i=Math.floor(x+s),j=Math.floor(y+s),k=Math.floor(z+s);const t=(i+j+k)*G,x0=x-i+t,y0=y-j+t,z0=z-k+t;let i1,j1,k1,i2,j2,k2;
   if(x0>=y0){if(y0>=z0){i1=1;j1=0;k1=0;i2=1;j2=1;k2=0}else if(x0>=z0){i1=1;j1=0;k1=0;i2=1;j2=0;k2=1}else{i1=0;j1=0;k1=1;i2=1;j2=0;k2=1}}
   else{if(y0<z0){i1=0;j1=0;k1=1;i2=0;j2=1;k2=1}else if(x0<z0){i1=0;j1=1;k1=0;i2=0;j2=1;k2=1}else{i1=0;j1=1;k1=0;i2=1;j2=1;k2=0}}
   const x1=x0-i1+G,y1=y0-j1+G,z1=z0-k1+G,x2=x0-i2+2*G,y2=y0-j2+2*G,z2=z0-k2+2*G,x3=x0-1+3*G,y3=y0-1+3*G,z3=z0-1+3*G;const ii=i&255,jj=j&255,kk=k&255;let n=0;
   const c=(gx,xx,yy,zz)=>{let tt=0.6-xx*xx-yy*yy-zz*zz;if(tt<0)return 0;tt*=tt;const g=G3[gx%12];return tt*tt*(g[0]*xx+g[1]*yy+g[2]*zz)};
   n+=c(perm[ii+perm[jj+perm[kk]]],x0,y0,z0);n+=c(perm[ii+i1+perm[jj+j1+perm[kk+k1]]],x1,y1,z1);n+=c(perm[ii+i2+perm[jj+j2+perm[kk+k2]]],x2,y2,z2);n+=c(perm[ii+1+perm[jj+1+perm[kk+1]]],x3,y3,z3);return 32*n}}
 const P={seed:71892,warp:.11,scale:8.5,density:.5,spread:.066,layers:3,rings:5,spin:.35,t:0,bt:0};
 let noise=makeNoise(P.seed);const c=document.createElement('canvas'),ctx=c.getContext('2d');let SZ=0,rotC=1,rotS=0,dial=0;
 function fbm(x,y,z,oct){let a=.5,f=1,s=0;for(let o=0;o<oct;o++){s+=a*noise(x*f,y*f,z+o*17.3);f*=2.03;a*=.5}return s}
 function field(u0,v0,t,qx,qy){const u=u0*rotC-v0*rotS,v=u0*rotS+v0*rotC,w=P.warp,wu=u+w*qx,wv=v+w*qy,r=Math.hypot(wu,wv),th=Math.atan2(v,u);
  const lobe=.5+.5*noise(Math.cos(th)*1.4,Math.sin(th)*1.4,t*.5+40),rc=.335+.03*lobe,bw=P.spread*(.55+1.1*lobe),band=Math.exp(-(((r-rc)/bw)**2)),detail=fbm(wu*P.scale,wv*P.scale,t+3.7,4);
  return band*(.35+.85*lobe)*(.55+.9*(detail+.5))+.18*detail-.04}
 function contours(vals,n,step,lv){const segs=[],lerp=(a,b)=>(lv-a)/(b-a);
  for(let j=0;j<n-1;j++)for(let i=0;i<n-1;i++){const a=vals[j*n+i],b=vals[j*n+i+1],cc=vals[(j+1)*n+i+1],d=vals[(j+1)*n+i];const k=(a>lv?8:0)|(b>lv?4:0)|(cc>lv?2:0)|(d>lv?1:0);if(k===0||k===15)continue;
   const x=i*step,y=j*step,T=[x+lerp(a,b)*step,y],R=[x+step,y+lerp(b,cc)*step],B=[x+lerp(d,cc)*step,y+step],L=[x,y+lerp(a,d)*step];
   switch(k){case 1:case 14:segs.push(L,B);break;case 2:case 13:segs.push(B,R);break;case 3:case 12:segs.push(L,R);break;case 4:case 11:segs.push(T,R);break;case 5:segs.push(L,T,B,R);break;case 6:case 9:segs.push(T,B);break;case 7:case 8:segs.push(L,T);break;case 10:segs.push(T,R,L,B);break}}
  return segs}
 function pencil(segs,lw){const bk=[[],[],[],[]];for(let s=0;s<segs.length;s+=2){const p=segs[s];const pr=.5+.5*noise(p[0]/SZ*9,p[1]/SZ*9,77+P.bt*3.1);bk[Math.min(3,Math.floor(pr*4))].push(segs[s],segs[s+1])}
  const al=[.35,.6,.8,.95];bk.forEach((b,bi)=>{if(!b.length)return;ctx.beginPath();for(let s=0;s<b.length;s+=2){ctx.moveTo(b[s][0],b[s][1]);ctx.lineTo(b[s+1][0],b[s+1][1])}
   ctx.strokeStyle=`rgba(214,220,230,${al[bi]*.16})`;ctx.lineWidth=lw*2.6;ctx.stroke();ctx.strokeStyle=`rgba(236,239,244,${al[bi]*.85})`;ctx.lineWidth=lw;ctx.stroke()})}
 function render(size,t,bt,dialTurn,grid){if(size!==SZ){SZ=size;c.width=c.height=size}P.t=t;P.bt=bt;dial=dialTurn;ctx.clearRect(0,0,SZ,SZ);
  const lw=Math.max(.8,SZ/950),cx=SZ/2,cy=SZ/2,an=t*P.spin+dialTurn;rotC=Math.cos(an);rotS=Math.sin(an);
  const n=grid,step=SZ/(n-1),vals=new Float32Array(n*n),m=Math.ceil(n/5)+1,wx=new Float32Array(m*m),wy=new Float32Array(m*m);
  for(let j=0;j<m;j++)for(let i=0;i<m;i++){const u0=i/(m-1)-.5,v0=j/(m-1)-.5,u=u0*rotC-v0*rotS,v=u0*rotS+v0*rotC;wx[j*m+i]=fbm(u*2.2,v*2.2,t,3);wy[j*m+i]=fbm(u*2.2+5.2,v*2.2+1.3,t+9.1,3)}
  for(let j=0;j<n;j++){const gy=j/(n-1)*(m-1),j0=Math.min(m-2,gy|0),fy=gy-j0;for(let i=0;i<n;i++){const gx=i/(n-1)*(m-1),i0=Math.min(m-2,gx|0),fx=gx-i0,k=j0*m+i0;
   const qx=(wx[k]*(1-fx)+wx[k+1]*fx)*(1-fy)+(wx[k+m]*(1-fx)+wx[k+m+1]*fx)*fy,qy=(wy[k]*(1-fx)+wy[k+1]*fx)*(1-fy)+(wy[k+m]*(1-fx)+wy[k+m+1]*fx)*fy;vals[j*n+i]=field(i/(n-1)-.5,j/(n-1)-.5,t,qx,qy)}}
  // compass rings left out: the halo is the noise-displaced contour cloud alone
  ctx.lineCap='round';ctx.lineJoin='round';for(let L=0;L<P.layers;L++)pencil(contours(vals,n,step,P.density+L*.13),lw*(1-L*.12))}
 return {c,render,P,reseed(s){P.seed=s;noise=makeNoise(s)}};
})();
