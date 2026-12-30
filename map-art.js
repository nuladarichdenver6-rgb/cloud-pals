// Map art has no simulation state. A map keeps its palette and skyline across
// replays, camera changes and graphics settings without advancing the game RNG.
const MapArt=(()=>{
 const sets=new Map();
 function family(view,sky,ink,edge,glaze,groups){
   const style={view,sky,ink,edge,glaze};
   for(const key of groups.split(' '))sets.set(key,style);
 }
 family('bloom','#67bafa','#59877b','#49b999','#ffe28a','lily garden orchard bloom gardenlawn meadowf farm eggfarm veggie mudfarm kitehill treehouse lakeside hivein');
 family('pine','#56abcc','#427c80','#309e8d','#d7ee80','jungle junglef swampf dino dinovalley campsite campnight mountf templeland zoorow jeepst');
 family('alpine','#77baf9','#708fcb','#5ba2df','#b3fff5','snowr snowyard ice icefield icef peaks icehole frozenship slope auroraland');
 family('sail','#34bfe6','#4786b4','#259bc1','#ffc068','sea beachparty pirate beachcourt beachparty kitebeach harbor cove piratebay opensea');
 family('reef','#2dabd2','#3c77a1','#39bcbc','#ffb499','aqua waterland slides poolside tubin bathroom sink rainslide reefland wreckland');
 family('dune','#ffb57e','#c17169','#d97856','#ffd279','sand desert desertr canyonf');
 family('crag','#9a83c6','#745889','#bd5260','#ffba62','volcano volcanoisle');
 family('spire','#8b90e7','#6265b1','#9778de','#89f2e0','magic crystal glowcave glowhive dragonup');
 family('orbit','#634dd2','#6754a8','#7662c2','#81eef9','space space17 moon mooncourt skynest spacediner station launch observatory globe saucer');
 family('turret','#8aa7f2','#8585bb','#8878c6','#ffd984','castle castlein fortcastle books library bookhall stacks museumhall courthall booksky');
 family('city','#788ee5','#6762a1','#7461bc','#ff94bf','music show band arcade oldarcade robotdisco dancestage dancehall drumisle pianohall discof labf studio cinema lounge works vending');
 family('sweet','#a7a2fa','#d07693','#f47c97','#fff0ae','candy candyf sweets candyroad candyr bakery tea teatime chocpot icetruck');
 family('cafe','#ffbe94','#bd7769','#d4785f','#ffe7a7','kitchen pasta pizza pizzeria diner sushibar chefroom souppot cheesepot cheese market1');
 family('village','#6eb6f2','#607caa','#4789b1','#ffe091','town village school lessonroom classf chalk hotel roofs roofsup barnin hutin cityst train truckpark');
 family('storm','#748ec7','#516b94','#5481ae','#ffdf87','rain rainy kitestorm stormf');
 family('cloud','#53adff','#688fca','#558ada','#ffdda0','cloudsea cloudline upside fairup sunsetup pillows bedroom laundry none');
 family('fair','#51b5f1','#8d78b2','#ea706c','#ffcf55','toys party fair play playnook stadium ringin sports backpack sewbox album card fiesta toystore toybox tabletop clocks');
 function plan(game,map,index){
   const set=map.set||game.set;
   const key=(set==='open14'||set==='open13')?map.o:set;
   let seed=2166136261;
   for(const ch of game.id+'/'+index+'/'+map.n)seed=Math.imul(seed^ch.charCodeAt(0),16777619)>>>0;
   return {...(sets.get(key)||sets.get('fair')),seed};
 }
 const color=c=>new T.Color(c).convertSRGBToLinear();
 function mesh(points,indices,colors,normals,channels=3){
   const b=new T.BufferGeometry();
   b.setAttribute('position',new T.Float32BufferAttribute(points,3));
   b.setAttribute('color',new T.Float32BufferAttribute(colors,channels));
   if(normals)b.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
   b.setIndex(indices);
   return b;
 }

 // Paint the distant ridges in one pass, after the sky and before terrain.
 // Camera-relative, with no depth writes, collision objects or per-frame work.
 function vista(dome,art,k){
   if(!art||k==='dark'||k==='foggy')return;
   let state=art.seed;
   const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
   const u=dome.material.uniforms,night=k==='night',orbit=art.view==='orbit';
   const strength=night?.16:k==='day'||k==='space'?.48:.25;
   u.top.value.lerp(new T.Color(art.sky),strength+rand()*.15);
   u.low.value.lerp(new T.Color(art.ink),strength*.5);
   u.cl.value.lerp(new T.Color(art.glaze),strength*.18);
   const sky=u.hor.value.clone().convertSRGBToLinear(),ink=color(art.ink);
   const far=sky.clone().lerp(ink,.22),mid=sky.clone().lerp(ink,.42);
   const accent=sky.clone().lerp(color(art.edge),.54),light=sky.clone().lerp(color(art.glaze),.62);
   const p=[],c=[],f=[],tau=Math.PI*2;
   function vertex(x,y,tint){
     c.push(tint.r,tint.g,tint.b,y<=-.19?0:1);
     p.push(Math.sin(x)*115,y*115,-Math.cos(x)*115);
     return p.length/3-1;
   }
   function strip(x,y,w,top,tint,base=tint){
     const i=vertex(x,y,base);
     vertex(x+w,y,base);vertex(x,top,tint);vertex(x+w,top,tint);
     f.push(i,i+1,i+2,i+2,i+1,i+3);
   }
   function peak(x,y,w,h,tint){
     const i=vertex(x-w,y,tint);
     vertex(x+w,y,tint);vertex(x,y+h,tint);
     f.push(i,i+1,i+2);
   }
   function oval(x,y,w,h,tint,n=14){
     const i=vertex(x,y,tint);
     for(let j=0;j<n;j++){
       const a=j*tau/n;
       vertex(x+w*Math.cos(a),y+h*Math.sin(a),tint);
       f.push(i,i+1+j,i+1+(j+1)%n);
     }
   }
   function ridge(layer,shade){
     const start=p.length/3,phase=rand()*tau;
     for(let j=0;j<=112;j++){
       const a=tau*j/112,h=.033*Math.sin(a*7+phase)+.016*Math.cos(a*15+phase);
       const i=vertex(a,h+layer,shade);
       vertex(a,-.19,sky);
       if(i>start)f.push(i-2,i-1,i,i,i-1,i+1);
     }
   }
   ridge(.047,far);
   const angle=rand()*tau;
   for(let j=0;j<19;j++){
     const a=angle+tau*(j+rand()*.45)/19,h=.09+rand()*.115,w=h*.29;
     switch(art.view){
       case 'alpine':case 'crag':case 'spire':
         peak(a,-.045,w*2.4,h+.045,mid);
         peak(a,h-(h+.045)*.28,w*2.4*.28,(h+.045)*.28,art.view==='crag'?light:sky);
         peak(a+w*1.4,-.05,w*1.55,h*.85,accent);break;
       case 'dune':
         strip(a-w,-.04,w*2,h*.66,mid);strip(a-w*.83,h*.66,w*1.66,h*.82,accent);
         strip(a+w*1.1,-.03,w*.65,h*.5,mid);break;
       case 'city':case 'village':case 'turret':case 'cafe':
         for(let b=-1;b<=1;b++){
           const x=a+b*.065,y=h*(b?.46:.72);
           strip(x-.03,-.04,.06,y,mid,far);
           if(art.view!=='city')peak(x,y,.039,art.view==='turret'?.068:.031,accent);
           else if(!b)strip(x-.003,y,.006,y+.04,mid);
           for(let r=-1;r<=1;r++)strip(x+r*.016-.004,y-.026,.008,y-.013,light);
         }break;
       case 'orbit':
         if(j%3===0){
           oval(a,h,.064,.064,accent,24);oval(a-.018,h+.016,.019,.019,far);
           oval(a,h-.008,.107,.009,light,24);
         }else{oval(a,h,.004,.021,light,4);oval(a,h,.015,.005,light,4)}
         break;
       case 'sail':
         strip(a-.003,-.02,.006,h*.77,mid);
         peak(a+.03,.017,.026,h*.56,light);peak(a-.025,.017,.02,h*.4,accent);
         oval(a,.003,.066,.012,mid);break;
       case 'fair':case 'sweet':case 'bloom':case 'pine':
         for(let b=-1;b<=1;b++){
           const x=a+b*.07,y=h*(b?.4:.7);
           strip(x-.006,-.05,.012,y,mid);
           if(art.view==='pine'){peak(x,-.01,.062,y+.07,mid);peak(x,y*.44,.048,y*.56+.099,mid)}
           else if(art.view==='fair'){strip(x-.005,y,.01,y+.04,mid);peak(x+.027,y+.008,.029,.034,b?accent:light)}
           else{
             oval(x,y,.045,.048,b?mid:accent);
             if(art.view==='sweet')oval(x,y,.028,.03,light);
             else oval(x-.024,y-.012,.04,.03,b?mid:accent);
           }
         }break;
       default:
         for(let b=-1;b<=1;b++)oval(a+b*w,h*.4,w*1.34,w*(b?.87:1.6),art.view==='storm'?mid:sky);
         if(art.view==='reef')oval(a+.07,h,.014,.014,light);
     }
   }
   // Silhouettes sit beyond the playfield, in the existing single sky mesh.
   // Stagger the landmarks so every camera direction has a distinct backdrop.
   function beacon(x,y){
     strip(x-.024,.008,.048,y,light,mid);
     strip(x-.025,y-.039,.05,y-.022,accent);
     strip(x-.034,y,.068,y+.014,mid);
     strip(x-.019,y+.014,.038,y+.046,light);
     peak(x,y+.046,.034,.032,accent);
   }
   function wheel(x,y,r){
     for(const sign of [-1,1]){
       const i=vertex(x+sign*.058,0,mid);
       vertex(x+sign*.034,0,mid);vertex(x,y+.02,accent);f.push(i,i+1,i+2);
     }
     for(let i=0;i<10;i++){
       const a=tau*i/10,b=tau*(i+1)/10;
       const k=vertex(x,y,far);
       for(const d of [a,b])for(const s of [r,r-.006])
        vertex(x+s*Math.cos(d),y+s*Math.sin(d),accent);
       f.push(k+1,k+2,k+3,k+2,k+3,k+4);
       vertex(x+r*Math.cos(a+.045),y+r*Math.sin(a+.045),accent);
       f.push(k,k+1,k+5);
       oval(x+r*Math.cos(a),y+r*Math.sin(a)-.009,.012,.014,i%2?light:mid,8)
     }
     oval(x,y,.019,.019,light,10)
   }
   for(let j=0;j<6;j++){
     const x=angle+(j+.48)*tau/6,y=.14+(art.seed>>>(j*4)&7)*.009;
     switch(art.view){
      case 'sail':case 'reef':
       beacon(x,y*.8);
       for(let i=0;i<4;i++)oval(x-.11+.07*i,.015,.045,.014,i%2?accent:light,9);
       break;
      case 'sweet':case 'fair':wheel(x,y,.087);break;
      case 'turret':case 'village':case 'city':case 'cafe':
       strip(x-.04,-.01,.08,y,accent,mid);
       if(art.view==='city'){
        strip(x-.023,y,.046,y+.032,accent);
        strip(x-.003,y+.032,.006,y+.074,mid);
        oval(x,y+.074,.008,.008,light,6);
        for(let n=0;n<3;n++)strip(x-.027,y-.03-n*.034,.054,y-.016-n*.034,light);
       }else{
        peak(x,y,.054,.075,mid);oval(x,y-.036,.023,.023,light,16);
        strip(x-.002,y-.038,.004,y-.018,mid);strip(x,y-.038,.016,y-.034,mid);
        strip(x-.002,y+.068,.004,y+.114,mid);peak(x+.025,y+.081,.024,.031,light);
       }break;
      case 'bloom':case 'pine':case 'alpine':
       peak(x,.012,.135,y-.01,mid);peak(x+.065,.012,.099,y*.7,accent);
       if(art.view==='alpine')peak(x,.62*y,.054,.38*y,light);
       else{
        for(let n=-2;n<=2;n++){
         const a=x+n*.045,t=y-.04*Math.abs(n);
         strip(a-.004,t-.06,.008,t+.03,mid);
         if(art.view==='pine'){peak(a,t-.018,.031,.076,accent);peak(a,t+.022,.02,.046,light)}
         else for(let b=-1;b<=1;b++)oval(a+.022*b,t+.024-.014*Math.abs(b),.023,.025,b?accent:light,8)
        }
       }break;
      case 'dune':case 'spire':case 'crag':
       for(let n=-1;n<=1;n++){
        const a=x+n*.063,t=y*(n?.62:1);
        peak(a,.003,.079,t,accent);
        const i=vertex(a,t+.003,light);
        vertex(a-.079,.003,mid);vertex(a+.009,.003,mid);f.push(i,i+1,i+2)
       }break;
      case 'orbit':case 'storm':case 'cloud':
       if(art.view==='storm')for(let i=-1;i<=1;i++)strip(x+.024*i,.06,.005,y,accent,far);
       else if(art.view==='orbit'){
        oval(x,y,.042,.042,mid,18);oval(x+.011,y+.01,.021,.021,light,12);
        for(let i=-1;i<=1;i+=2)strip(x+(i<0?-.117:.05),y-.013,.067,y+.013,accent);
        break
       }else{
        oval(x,y-.079,.017,.013,mid,8);
        oval(x,y,.052,.067,accent,16);oval(x,y,.026,.067,light,16)
       }
       for(let i=-1;i<=1;i++)oval(x+i*.048,y-(art.view==='storm'?0:.134),.055,i?.02:.04,sky,10)
     }
   }
   ridge(-.014,mid);
   const geo=mesh(p,f,c,null,4);
   const band=new T.Mesh(geo,new T.MeshBasicMaterial({
     vertexColors:true,side:T.DoubleSide,fog:false,depthWrite:false,
     blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,
     blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneMinusSrcAlphaFactor
   }));
   band.renderOrder=-4.5;band.frustumCulled=false;dome.add(band);
 }

 // Trim just the render footprint. The continuous collision pads on adjoining
 // road pieces are intentional. Clip T joints along the fully covered axis.
 function footprint(W,x,y,z,w,d){
   let l=x-w/2,r=x+w/2,b=z-d/2,t=z+d/2;
   if(W.G.id==='golf'||W.G.id==='paint'){
     for(const s of W.solids){
       if(s.top!==y||s.r||s.g===W.NIL)continue;
       const x0=s.x-s.hx,x1=s.x+s.hx,z0=s.z-s.hz,z1=s.z+s.hz;
       if(l>=x1||r<=x0||b>=z1||t<=z0)continue;
       if(z0<=b+.001&&z1>=t-.001){
         if(x0<=l+.001&&x1<r)l=x1;
         else if(x1>=r-.001&&x0>l)r=x0;
       }else if(x0<=l+.001&&x1>=r-.001){
         if(z0<=b+.001&&z1<t)b=z1;
         else if(z1>=t-.001&&z0>b)t=z0;
       }
     }
   }
   return [(r+l)/2-x,(b+t)/2-z,(r-l)/2-.012,(t-b)/2-.012];
 }
 // A single watertight shell replaces the four intersecting solid slices.
 // Each contour reuses vertices, with hard breaks only on the enamel stripes.
 function deck(W,g,w,d,r,round,base,o){
   const {x,y,z}=g.position,art=W.art;
   const [dx,dz,hx,hz]=round?[0,0,w/2,d/2]:footprint(W,x,y,z,w,d);
   const radius=Math.min(hx,hz),corner=Math.min(Math.max(.04,r),hx-.012,hz-.012);
   const step=Math.min(.105,radius*.14),thin=o.thin;
   const n=round?(radius>4?52:radius>1.6?36:24):corner>.85?6:corner>.25?4:2;
   const contour=[];
   for(let k=0;k<(round?1:4);k++){
     for(let i=0;i<(round?n:n+1);i++){
       const a=round?i*2*Math.PI/n:(k+i/n)*Math.PI/2;
       contour.push([Math.cos(a),Math.sin(a),k===0||k===3?1:-1,k<2?1:-1]);
     }
   }
   const face=color(base),warm=color(art.glaze),body=color(art.edge);
   const milk=color('#fff7df'),rim=face.clone().lerp(milk,.68),shade=face.clone().lerp(body,.16).multiplyScalar(.82);
   const under=body.clone().multiplyScalar(.62),p=[],c=[],f=[],norm=[];
   function point(x,y,z,t,nx,ny,nz){
     p.push(x+dx,y,z+dz);c.push(t.r,t.g,t.b);norm.push(nx,ny,nz);
     return p.length/3-1;
   }
   const count=contour.length;
   // Enamel ticks are part of the flat rim, never decals competing for depth.
   function stripe(i,j){
     const x=p[i*3],z=p[i*3+2],z1=p[j*3+2];
     const span=Math.abs(z1-z),sign=Math.sign(z1-z);
     const marks=Math.min(10,Math.max(1,Math.floor(span/3.2))),unit=span/marks;
     const outside=Math.sign(x-dx)*(edge-step*1.35);
     for(let k=0;k<marks;k++){
       for(const [a,b,tint] of [[0,.16,rim],[.16,.34,body],[.34,.46,rim],[.46,.64,body],[.64,1,rim]]){
         const start=p.length/3;
         for(const at of [a,b]){
           const local=z-dz+(k+at)*unit*sign;
           const slant=at===0||at===1?0:Math.min(.14,.09*unit);
           for(const r of [0,.5,1])point(x-dx+outside*r,0,local-(r===.5?slant:0),tint,0,1,0);
         }
         for(let m=start;m<start+2;m++)f.push(m,m+3,m+1,m+1,m+3,m+4);
       }
     }
   }
   const mark=!round&&W.G.type==='race'&&o.trim&&hz-corner>1.2&&hx>2&&corner>.65;
   function ring(inset,height,t,tilt,join=true,pattern=false){
     const start=p.length/3,curve=round?radius-inset:Math.max(.012,corner-inset);
     const ca=Math.cos(tilt),sa=Math.sin(tilt);
     for(let i=0;i<count;i++){
       const [a,b,sx,sz]=contour[i],j=start+i,k=start+(i+1)%count;
       point((hx-inset-curve)*sx+curve*a,height,(hz-inset-curve)*sz+curve*b,t,a*sa,ca,b*sa);
       if(join&&!(pattern&&(i===count/2-1||i===count-1)))f.push(j-count,k-count,j,j,k-count,k);
     }
     return start;
   }
   function cap(start,height,t,dir){
     const center=point(0,height,0,t,0,dir,0);
     for(let i=0;i<count;i++){
       const a=start+i,b=start+(i+1)%count;
       if(dir>0)f.push(center,b,a);else f.push(center,a,b);
     }
   }
   const edge=step*(mark?6:o.trim?3.7:2.5);
   cap(ring(edge,0,face,0,false),0,face.clone().lerp(milk,.08),1);
   const line=ring(edge,0,o.trim?warm:rim,0,false);
   ring(step*1.35,0,o.trim?milk:rim,0,true,mark);
   ring(step,0,face,0);
   ring(step*.27,-step*.26,face.clone().lerp(milk,.36),.76);
   ring(0,-step,face,Math.PI/2);
   // Inset piping and a contrasting lip. Leave the playable rim at y=0.
   const enamel=art.seed%2?warm:rim;
   ring(0,-.206,shade,Math.PI/2);
   ring(step*.42,-.256,body,2.15);
   ring(step*.42,-.256,enamel,1.55,false);
   ring(step*.18,-.317,enamel,1.25);
   ring(step*.68,-.35,shade,2.2);
   ring(step*.68,-.35,milk,1.57,false);
   ring(step*.68,-.43,milk,1.57);
   ring(step*.68,-.43,body.clone().lerp(warm,.26),1.57,false);
   ring(step*1.65,thin?-.72:-.89,body.clone().lerp(face,.21),1.68);
   if(!thin){
     ring(step*1.65,-.89,warm,1.6,false);
     ring(step*1.85,-1.04,warm,1.6);
     ring(step*1.85,-1.04,body.clone().multiplyScalar(.88),1.6,false);
     ring(step*2.48,-1.27,under,1.86);
   }
   const bottom=thin?-.88:-1.5;
   cap(ring(step*3.2,bottom,under,2.85),bottom,under,-1);
   if(mark){stripe(line+count/2-1,line+count/2);stripe(line+count-1,line)}
   Pals.add(mesh(p,f,c,norm),Pals.mat('#ffffff'),0,0,0,g);
 }
 // Fit the four wooden crossings to the two circular landings. Evaluate the
 // actual polygon chords so the ends don't protrude through the island tops.
 function bridge(W,g,w,d){
   const {x,z}=g.position,p=[],c=[],f=[],norm=[],wood=color('#e8b57a'),side=color('#ac6849');
   const islands=W.solids.filter(s=>s.r).sort((a,b)=>Math.abs(a.x-x)-Math.abs(b.x-x)).slice(0,2).sort((a,b)=>a.x-b.x);
   function end(s,v,sign){
     const step=Math.PI*2/52,a=Math.asin((v+z-s.z)/s.r),mid=(Math.floor(a/step)+.5)*step;
     return s.x-x+sign*(s.r*Math.cos(step/2)-(v+z-s.z)*Math.sin(mid))/Math.cos(mid);
   }
   function vertex(u,y,v,cl,nx,ny,nz){
     p.push(u,y,v);c.push(cl.r,cl.g,cl.b);norm.push(nx,ny,nz);
   }
   const rows=[-d/2,d/2];
   for(const s of islands)for(let i=-13;i<=13;i++){
     const v=s.z-z+s.r*Math.sin(i*Math.PI/26);
     if(Math.abs(v)<d/2)rows.push(v);
   }
   rows.sort((a,b)=>a-b);
   const bounds=v=>[Math.max(-w/2,end(islands[0],v,1)-.05),Math.min(w/2,end(islands[1],v,-1)+.05)];
   const planks=6,grain=[wood,wood.clone().lerp(color('#ffdf9a'),.36),wood.clone().lerp(side,.17)];
   for(let i=1;i<rows.length;i++){
     const v=rows[i-1],u=rows[i];
     if(u-v<.00001)continue;
     const [a,b]=bounds(v),[l,r]=bounds(u);
     for(let k=0;k<planks;k++){
       const j=p.length/3;
       for(const t of [k/planks,(k+1)/planks]){
         const tone=t===k/planks?side:grain[k%3];
         vertex(a+(b-a)*t,0,v,tone,0,1,0);vertex(l+(r-l)*t,0,u,tone,0,1,0);
       }
       f.push(j,j+1,j+2,j+2,j+1,j+3);
     }
     const j=p.length/3;
     vertex(a,-.55,v,side,0,-1,0);vertex(b,-.55,v,side,0,-1,0);
     vertex(l,-.55,u,side,0,-1,0);vertex(r,-.55,u,side,0,-1,0);
     f.push(j,j+1,j+2,j+1,j+3,j+2);
   }
   for(const v of [-d/2,d/2]){
     const j=p.length/3;
     for(const y of [0,-.55])for(const x of bounds(v))vertex(x,y,v,side,0,0,Math.sign(v));
     if(v>0)f.push(j,j+2,j+1,j+1,j+2,j+3);
     else f.push(j,j+1,j+2,j+1,j+3,j+2);
   }
   Pals.add(mesh(p,f,c,norm),Pals.mat('#ffffff'),0,0,0,g);
 }

 // Outline the union of the fairway rectangles. Shared boundaries and
 // repeated corners never produce a second run of bumpers.
 function golfRail(parent,rects,zOffset,paint){
   const axis=i=>[...new Set(rects.flatMap(q=>[q[i],q[i+2]]))].sort((a,b)=>a-b);
   const X=axis(0),Z=axis(1);
   const inside=(x,z)=>rects.some(([a,b,c,d])=>x>a&&x<c&&z>b&&z<d);
   const posts=new Set();
   function rail(x,z,X,Z){
     const length=Math.hypot(X-x,Z-z),n=Math.max(1,Math.round(length/.73));
     for(let i=0;i<n;i++){
       const t=(i+.5)/n;
       const bar=Pals.add(new T.CylinderGeometry(.19,.19,length/n,10,1,true),
         Pals.mat(i%2?'#fff8e7':paint),x+(X-x)*t,.15,zOffset+z+(Z-z)*t,parent);
       if(x===X)bar.rotation.x=Math.PI/2;else bar.rotation.z=Math.PI/2;
     }
     for(const [u,v] of [[x,z],[X,Z]]){
       const key=u+','+v;
       if(posts.has(key))continue;
       posts.add(key);
       const cap=Pals.add(new T.SphereGeometry(.221,10,6),Pals.mat('#fff8e7'),u,.15,zOffset+v,parent);
       cap.scale.y=1.14;
     }
   }
   for(const x of X)for(let i=1;i<Z.length;i++){
     const z=(Z[i-1]+Z[i])/2;
     if(inside(x-.01,z)!==inside(x+.01,z))rail(x,Z[i-1],x,Z[i]);
   }
   for(const z of Z)for(let i=1;i<X.length;i++){
     const x=(X[i-1]+X[i])/2;
     if(inside(x,z-.01)!==inside(x,z+.01))rail(X[i-1],z,X[i],z);
   }
 }

 // One curved awning and a flush tiled stripe. The arch follows local race
 // coordinates, including the offset at the end of a winding course.
 function finish(W,y,z){
   const {edge,glaze}=W.art,g=Pals.group(0,y,z,W.deco);
   const checks=[],idx=[],cols=[],up=[];
   for(let j=0;j<2;j++)for(let i=0;i<16;i++){
     const tint=color((i+j)%2?'#443354':'#fff9eb'),v=checks.length/3;
     for(const dz of [0,1])for(const dx of [0,1]){
       checks.push((i+dx-8)*.625,.045,(j+dz-1)*.52);
       up.push(0,1,0);cols.push(tint.r,tint.g,tint.b);
     }
     idx.push(v,v+2,v+1,v+1,v+2,v+3);
   }
   Pals.add(mesh(checks,idx,cols,up),Pals.mat('#ffffff'),0,0,0,g);
   const V=T.Vector3;
   const path=new T.CatmullRomCurve3([new V(-5.2,0,0),new V(-5.2,3.9,0),
     new V(-4.6,5.12,0),new V(-2.45,5.95,0),new V(0,6.16,0),
     new V(2.45,5.95,0),new V(4.6,5.12,0),new V(5.2,3.9,0),new V(5.2,0,0)]);
   const arch=new T.TubeGeometry(path,48,.365,10,false),paint=[];
   for(let i=0;i<=48;i++){
     const h=Math.min(i,48-i),tint=color(h<2||h===9?glaze:h<10?edge:['#fff7e6',edge,edge,glaze][Math.floor((h-10)/2)%4]);
     for(let j=0;j<=10;j++)paint.push(tint.r,tint.g,tint.b);
   }
   arch.setAttribute('color',new T.Float32BufferAttribute(paint,3));
   Pals.add(arch,Pals.mat('#ffffff'),0,0,0,g);
   for(const side of [-1,1]){
     const post=Pals.add(new T.CylinderGeometry(.43,.58,.38,16),Pals.mat(edge),side*5.2,.19,0,g);
     post.castShadow=false;
     // The stripe follows the arch feet, just outside the running lane.
     for(const y of [.48,.74])Pals.add(new T.CylinderGeometry(.385,.396,.09,14),Pals.mat(glaze),side*5.2,y,0,g);
     const pennant=new T.ConeGeometry(.36,1.03,3);
     Pals.add(pennant,Pals.mat(glaze),side*6,4.1,0,g).rotation.z=-side*Math.PI/2;
   }
   Pals.add(Pals.shape('star',.25),Pals.mat('#ffb232'),0,6.22,.31,g).scale.setScalar(.94);
   Pals.add(Pals.shape('star',.12),Pals.mat('#fff09a'),0,6.22,.56,g).scale.setScalar(.7);
 }

 // World-space prints use the existing ground pass. They fade before the
 // small strokes get down to a pixel and never move with the camera.
 function printStyle(art,mode){
   if(!art)return new T.Vector4();
   const shape=['bloom','pine','sweet'].includes(art.view)?1:
     ['alpine','orbit','spire','crag'].includes(art.view)?2:
     ['sail','reef','storm'].includes(art.view)||mode===0?3:
     ['dune','city','turret'].includes(art.view)?4:5;
   return new T.Vector4(shape,(art.seed%97)/97,((art.seed>>>8)%89)/89,mode===2?.11:.24);
 }
 const groundPrint=`
   if(stamp.x>.5&&q<42.){
     vec2 uv=p.xz*.175+stamp.yz;
     uv.x+=mod(floor(uv.y),2.)*.5;
     vec2 cell=floor(uv);
     vec2 d=abs(fract(uv)-.5);
     float mark=0.;
     if(stamp.x<1.5){
       vec2 v=vec2(max(d.x,d.y)-.095,min(d.x,d.y));
       mark=1.-smoothstep(.002,.005,dot(v,v));
     }else if(stamp.x<2.5){
       float sparkle=max(d.x,d.y)*.29+min(d.x,d.y);
       mark=1.-smoothstep(.035,.065,sparkle);
     }else if(stamp.x<3.5){
       float ripple=abs(d.y-.062+d.x*d.x*.55);
       mark=(1.-smoothstep(.006,.026,ripple))*(1.-smoothstep(.12,.22,d.x));
     }else if(stamp.x<4.5){
       mark=1.-smoothstep(.009,.033,abs(d.x+d.y-.145));
     }else{
       vec2 petal=d-vec2(.07);
       mark=1.-smoothstep(.001,.003,dot(petal,petal));
     }
     float fade=(1.-smoothstep(18.,42.,q))*(.6+.4*mod(cell.x+cell.y,2.));
     k=mix(k,mix(c,vec3(1.),.42),mark*fade*stamp.w);
   }`;

 // Static map batches only. Keep the source indices and cull remote stretches
 // of a long route independently. Never simplify a sculpted or animated mesh.
 const spheres=new Map();
 function simplify(part,far){
   const geo=part.geometry;
   if(!Pals.isStockOrb(geo))return;
   const a=part.matrixWorld.elements;
   const size=Math.sqrt(Math.max(a[0]**2+a[1]**2+a[2]**2,a[4]**2+a[5]**2+a[6]**2,a[8]**2+a[9]**2+a[10]**2));
   const segments=size<.18?8:size<.55?10:size<1.5?14:far?16:20;
   if(geo.parameters.widthSegments<=segments)return;
   if(!spheres.has(segments)){
     const geo=new T.SphereGeometry(1,segments,Math.ceil(segments*.65));
     geo.keep=true;spheres.set(segments,geo);
   }
   part.geometry=spheres.get(segments);
 }
 function shade(geo,art,far){
   const {position,normal,color:paint}=geo.attributes;
   const n=normal.array,c=paint.array,v=position.array;
   const rgb=new Uint8Array(c.length),norm=new Int16Array(n.length);
   const bounce=color(art.ink),mix=far?.11:.048;
   for(let i=0;i<n.length;i+=3){
     const up=n[i+1]*.5+.5;
     const light=(far?.77:.86)+up*(far?.25:.16);
     const tint=(1-up)*mix*(.65+.35*Math.min(1,Math.max(0,1-v[i+1]*.15)));
     for(let j=0;j<3;j++){
       const h=i+j,fill=j===0?bounce.r:j===1?bounce.g:bounce.b;
       norm[h]=Math.round(n[h]*32767);
       rgb[h]=Math.round(Math.min(1,Math.max(0,c[h]*light+tint*fill))*255);
     }
   }
   geo.setAttribute('normal',new T.BufferAttribute(norm,3,true));
   geo.setAttribute('color',new T.BufferAttribute(rgb,3,true));
 }
 function scenery(g,material,art,far){
   g.updateMatrixWorld(true);
   const parts=[];
   let count=0,min=Infinity,max=-Infinity;
   g.traverseVisible(o=>{
     if(!o.isMesh||o.material.transparent&&o.material.opacity<.35)return;
     simplify(o,far);
     const z=o.matrixWorld.elements[14];
     min=Math.min(z,min);max=Math.max(z,max);
     count+=(o.geometry.index||o.geometry.attributes.position).count;
     parts.push(o);
   });
   const partition=count>90000&&max-min>110;
   const cells=new Map();
   for(const o of parts){
     const key=partition?Math.floor((o.matrixWorld.elements[14]-min)/64):0;
     if(!cells.has(key))cells.set(key,[]);
     cells.get(key).push(o);
   }
   const chunks=[];
   for(const list of cells.values()){
     const geo=Pals.joined(g,list);
     shade(geo,art,far);
     const batch=new T.Mesh(geo,material);
     batch.receiveShadow=!far;chunks.push(batch);
   }
   Pals.free(g);
   for(const batch of chunks)g.add(batch);
 }
 // Two team routes borrow river art without using river movement. Supply
 // dimensions to the scenery alone and keep the banks outside the path.
 function landscape(W,name){
   if(!['junglef','canyonf','icef'].includes(name)||Number.isFinite(W.s.hw))return W;
   const hw=W.solids.reduce((a,s)=>Math.max(a,Math.abs(s.x)+s.hx+Math.abs(s.amp||0)),0)+1;
   const low=W.segs.reduce((y,s)=>Math.min(y,s.y),0);
   return {...W,s:{...W.s,hw,low}};
 }
 return {plan,vista,deck,bridge,golfRail,finish,printStyle,groundPrint,scenery,landscape};
})();
