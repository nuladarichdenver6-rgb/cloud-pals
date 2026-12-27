// Shared surfaces for Cloud Pals. Builders have no game state or random inputs.
const ModelArt = (() => {
  const T = window.THREE;
  const tau = Math.PI * 2;

  // A circular profile with a rolled edge. The bands are dyed by the
  // material, so changing an outfit never writes into another pal's buffer.
  function turned(profile, sides, drape = 0) {
    const path = profile.map(([radius, y]) => new T.Vector2(radius, y));
    const geometry = new T.LatheGeometry(path, sides);
    const p = geometry.attributes.position;
    const colors = new Float32Array(3 * p.count);
    for (let i = 0; i < p.count; i++) {
      const row = i % path.length;
      const a = tau * Math.floor(i / path.length) / sides;
      const light = profile[row][2];
      if (drape) {
        const fold = .016 * Math.sin(3*a + .5) + .011 * Math.cos(5*a);
        p.setY(i, p.getY(i) + drape * (fold - .027 * Math.cos(a)));
      }
      colors.set([light, light, .96*light + .04], 3*i);
    }
    if (drape) {
      geometry.computeVertexNormals();
      // LatheGeometry duplicates the UV seam. Average its two normals.
      const n = geometry.attributes.normal, v = new T.Vector3(), w = new T.Vector3();
      for (let i = 0; i < path.length; i++) {
        const j = i + sides * path.length;
        v.fromBufferAttribute(n,i).add(w.fromBufferAttribute(n,j)).normalize();
        n.setXYZ(i,v.x,v.y,v.z);
        n.setXYZ(j,v.x,v.y,v.z);
      }
    }
    geometry.setAttribute('color',new T.BufferAttribute(colors,3));
    geometry.dye = true;
    return geometry;
  }

  // Fuse the two cheek volumes into the same surface as the forehead.
  // Work in unit head space so that sockets, noses and eye spacing are fixed.
  function face(compact) {
    const rows=compact?11:26, sides=compact?20:40;
    const geo=new T.SphereGeometry(1,sides,rows);
    const {position:p,normal:n}=geo.attributes;
    const shade=new Float32Array(p.count*3);
    const v=new T.Vector3(), axis=new T.Vector3();
    for(let i=0;i<p.count;i++){
      v.fromBufferAttribute(p,i);
      const x=v.x,y=v.y,z=v.z;
      const dx=Math.abs(x)-.538,dy=y+.341,dz=z-.236;
      const length=Math.hypot(dx/.407,dy/.414,dz/.45);
      const gap=.42*(length-1);
      // A smooth minimum avoids a crease where the two surfaces meet.
      const weight=Math.max(0,Math.min(1,.5-gap/.24));
      const lift=weight*(.12*(1-weight)-gap);
      if(weight>0){
        axis.set(Math.sign(x)*dx/(.407**2),dy/(.414**2),dz/(.45**2)).normalize();
        v.lerp(axis,weight).normalize();
        p.setXYZ(i,x+lift*v.x,y+lift*v.y,z+lift*v.z);
        n.setXYZ(i,v.x,v.y,v.z);
      }
      const under=Math.max(0,-y),top=Math.max(0,y);
      shade[3*i]=1-.13*under+.075*top+.042*weight;
      shade[3*i+1]=1-.18*under+.04*top-.036*weight;
      shade[3*i+2]=1-.09*under;
    }
    geo.setAttribute('color',new T.BufferAttribute(shade,3));
    geo.dye=true;
    return geo;
  }

  function scarf(compact) {
    const fold = [[.35,-.056,.75],[.45,-.124,.75],[.55,-.098,.9],
      [.588,-.052,1.06],[.597,.016,.96],[.566,.089,1.04],
      [.472,.126,1],[.35,.075,.83],[.35,-.056,.75]];
    if (!compact) fold.splice(4,0,[.596,-.036,1.13],[.593,-.021,.87]);
    return turned(fold,compact ? 16 : 32,1);
  }

  // One continuous drooping cap with a fitted cuff. The centreline can
  // bend past vertical without piling overlapping spheres on the inside.
  function nightcap(compact) {
    const V = T.Vector3;
    const path = new T.CatmullRomCurve3([
      new V(0,.04,0),new V(-.025,.39,-.025),new V(-.28,.692,-.08),
      new V(-.66,.78,-.13),new V(-.94,.662,-.16),new V(-1.11,.45,-.17)
    ]);
    const rows = compact ? 12 : 24, sides = compact ? 12 : 28;
    const geo = new T.TubeGeometry(path,rows,1,sides,false);
    const p = geo.attributes.position, n = geo.attributes.normal, v = new V(), at = new V();
    const rgb = new Float32Array(p.count*3);
    for (let i=0; i<=rows; i++) {
      const u = i/rows;
      path.getPointAt(u,at);
      const r = .592*Math.pow(1-u,.92) + .016;
      const slope = .545*Math.pow(Math.max(.02,1-u),-.08)/path.getLength();
      for (let j=0; j<=sides; j++) {
        const a = tau*j/sides, k = i*(sides+1)+j;
        const pleat = Math.cos(6*a+u*1.7)*Math.sin(Math.PI*u);
        v.fromBufferAttribute(n,k);
        const width = r*(1+.035*pleat);
        p.setXYZ(k,at.x+v.x*width,at.y+v.y*width,at.z+v.z*width);
        v.addScaledVector(geo.tangents[i],slope).normalize();
        n.setXYZ(k,v.x,v.y,v.z);
        const shade = .84+.17*Math.sin(Math.PI*u)+.08*pleat;
        rgb.set([shade,shade,shade+.025],3*k);
      }
    }
    geo.setAttribute('color',new T.BufferAttribute(rgb,3));
    geo.dye = true;
    return geo;
  }

  // A crown with sculpted lobes, lifted tips and cooler undersides.
  // A single outer shell replaces intersecting balls and their hidden faces.
  function crown(shrub) {
    const geo = new T.SphereGeometry(1,shrub?16:20,shrub?8:10);
    const {position:p, normal:n} = geo.attributes;
    const colors = new Float32Array(p.count*3);
    for (let i=0;i<p.count;i++) {
      const x=p.getX(i), y=p.getY(i), z=p.getZ(i), a=Math.atan2(z,x);
      const belt=1-y*y, lobe=Math.cos(4*a+.46)+.42*Math.cos(3*a-1);
      const r=1 + belt*(.092*lobe-.18*y);
      const h=y+.11*belt*lobe;
      p.setXYZ(i,x*r*(shrub?1.18:1.38),h*(shrub?.64:1.15),z*r*(shrub?.94:1.34));
      const light=.87+.17*y+.045*lobe*belt;
      colors.set([light,light+.02,light+.065*(1-y)],3*i);
    }
    geo.computeVertexNormals();
    const cols=shrub?16:20, rows=shrub?8:10, v=new T.Vector3(), w=new T.Vector3();
    for(let i=0;i<=rows;i++){
      const first=i*(cols+1), last=first+cols;
      if(i===0 || i===rows){
        for(let j=first;j<=last;j++) n.setXYZ(j,0,i===0?1:-1,0);
      }else{
        v.fromBufferAttribute(n,first).add(w.fromBufferAttribute(n,last)).normalize();
        n.setXYZ(first,v.x,v.y,v.z);n.setXYZ(last,v.x,v.y,v.z);
      }
    }
    geo.setAttribute('color',new T.BufferAttribute(colors,3));
    geo.dye=true;
    return geo;
  }

  // Rounded rectangular props, with explicit normals across the bevel.
  // The top and bottom remain exactly at h and 0, including on thin signs.
  function slab(width,depth,h,radius,small) {
    const x=width*.5,z=depth*.5;
    const e=Math.min(.1,width*.28,depth*.28,h*.3);
    const r=Math.max(0,Math.min(radius||0,x-e,z-e));
    const steps=small?2:r>.5?5:3;
    const count=4*(steps+1), pos=[], normals=[], uv=[], faces=[];
    function band(y, angle) {
      const start=pos.length/3, out=Math.cos(angle), rise=Math.sin(angle);
      for(let corner=0;corner<4;corner++){
        const cx=(corner===0||corner===3?1:-1)*(x-e-r);
        const cz=(corner<2?1:-1)*(z-e-r);
        for(let j=0;j<=steps;j++){
          const a=(corner+j/steps)*Math.PI/2, dx=Math.cos(a), dz=Math.sin(a);
          const px=cx+dx*(r+e*out), pz=cz+dz*(r+e*out);
          pos.push(px,y,pz);normals.push(dx*out,rise,dz*out);
          uv.push(px/width+.5,.5-pz/depth);
        }
      }
      if(start)for(let i=0;i<count;i++){
        const a=start+i, b=start+(i+1)%count;
        faces.push(a-count,a,b-count,b-count,a,b);
      }
      return start;
    }
    band(0,-Math.PI/2);
    if(!small)band(e*.293,-Math.PI/4);
    band(e,0);band(h-e,0);
    if(!small)band(h-e*.293,Math.PI/4);
    const top=band(h,Math.PI/2);
    for(let i=1;i<count-1;i++)faces.push(0,i,i+1,top,top+i+1,top+i);
    const geo=new T.BufferGeometry();
    geo.setIndex(faces);
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    return geo;
  }
  // After tapering a tube the original radial normals no longer match
  // its slope. Rejoin the split UV seam after recomputing the surface.
  function smoothTube(geo,rows,sides) {
    geo.computeVertexNormals();
    const n=geo.attributes.normal, a=new T.Vector3(), b=new T.Vector3();
    for(let i=0;i<=rows;i++){
      const first=i*(sides+1),last=first+sides;
      a.fromBufferAttribute(n,first).add(b.fromBufferAttribute(n,last)).normalize();
      n.setXYZ(first,a.x,a.y,a.z);
      n.setXYZ(last,a.x,a.y,a.z);
    }
  }
  // These two minigames derive hitboxes from the rendered props.
  const measured=game=>game?.id==='hide'||game?.id==='blend';
  return {measured,face,scarf,nightcap,crown,slab,turned,smoothTube};
})();
