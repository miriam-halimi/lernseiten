/* Zeichenhilfe für die Geometrie-Seiten. Rechnet in cm, y zeigt nach oben, Winkel in Grad. */
const G={
  rad:g=>g*Math.PI/180, p:(x,y)=>({x,y}),
  ab:(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),                                       // Abstand
  mit:(a,b)=>({x:(a.x+b.x)/2,y:(a.y+b.y)/2}),
  auf:(p,g,l)=>({x:p.x+l*Math.cos(G.rad(g)),y:p.y+l*Math.sin(G.rad(g))}),      // von p aus Richtung g, Länge l
  ri:(a,b)=>Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI,                           // Richtung von a nach b
  win:(s,a,b)=>{let w=Math.abs(G.ri(s,a)-G.ri(s,b));return w>180?360-w:w},     // Winkel bei s
  schnitt(a,b,c,d){const r={x:b.x-a.x,y:b.y-a.y},s={x:d.x-c.x,y:d.y-c.y},t=((c.x-a.x)*s.y-(c.y-a.y)*s.x)/(r.x*s.y-r.y*s.x);return{x:a.x+t*r.x,y:a.y+t*r.y}},
  lot(p,a,b){const r={x:b.x-a.x,y:b.y-a.y},t=((p.x-a.x)*r.x+(p.y-a.y)*r.y)/(r.x*r.x+r.y*r.y);return{x:a.x+t*r.x,y:a.y+t*r.y}},   // Fußpunkt
  drei(a,b,c){const x=(b*b+c*c-a*a)/(2*c);return[{x:0,y:0},{x:c,y:0},{x,y:Math.sqrt(b*b-x*x)}]},   // Ecken A, B, C aus drei Seiten
  um([A,B,C]){const a=G.mit(A,B),b=G.mit(A,C),q=(m,u,v)=>({x:m.x-(v.y-u.y),y:m.y+(v.x-u.x)});return G.schnitt(a,q(a,A,B),b,q(b,A,C))},
  ink([A,B,C]){const a=G.ab(B,C),b=G.ab(A,C),c=G.ab(A,B),u=a+b+c;return{x:(a*A.x+b*B.x+c*C.x)/u,y:(a*A.y+b*B.y+c*C.y)/u}},
  hoe([A,B,C]){const a=G.lot(A,B,C),b=G.lot(B,A,C);return G.ab(A,a)<1e-6?A:G.ab(B,b)<1e-6?B:G.schnitt(A,a,B,b)},
  /* rahmen: Punkte, die sichtbar sein müssen. f(z) liefert die Zeichnung */
  bild(rahmen,f,name='Zeichnung',hoch=200){
    const xs=rahmen.map(p=>p.x),ys=rahmen.map(p=>p.y),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
    const m=Math.min(264/Math.max(x1-x0,.1),hoch/Math.max(y1-y0,.1)),H=(y1-y0)*m+52,rx=(312-(x1-x0)*m)/2;
    const X=p=>(rx+(p.x-x0)*m).toFixed(1),Y=p=>(26+(y1-p.y)*m).toFixed(1),pk=(a,g,r)=>`${(+X(a)+r*Math.cos(G.rad(g))).toFixed(1)} ${(+Y(a)-r*Math.sin(G.rad(g))).toFixed(1)}`;
    const z={m,
      li:(a,b,k='lin')=>`<line class="${k}" x1="${X(a)}" y1="${Y(a)}" x2="${X(b)}" y2="${Y(b)}"/>`,
      ger:(a,b,k='lin',v=1.2)=>{const g=G.ri(a,b);return z.li(G.auf(a,g+180,v),G.auf(b,g,v),k)},   // über beide Enden hinaus
      kr:(a,r,k='hilf')=>`<circle class="${k}" cx="${X(a)}" cy="${Y(a)}" r="${(r*m).toFixed(1)}" style="fill:none"/>`,
      bo:(a,r,von,bis,k='hilf')=>`<path class="${k}" d="M${pk(a,von,r*m)}A${(r*m).toFixed(1)} ${(r*m).toFixed(1)} 0 ${bis-von>180?1:0} 0 ${pk(a,bis,r*m)}"/>`,
      wi:(a,von,bis,t='',k='wa',r=26)=>{bis=von+((bis-von)%360+360)%360;const mi=(von+bis)/2,d=bis-von<35?r+15:r*.62+(t.length>3?9:0);return `<path class="${k}" d="M${X(a)} ${Y(a)}L${pk(a,von,r)}A${r} ${r} 0 ${bis-von>180?1:0} 0 ${pk(a,bis,r)}Z"/>`+(t?`<text x="${pk(a,mi,d).split(' ')[0]}" y="${+pk(a,mi,d).split(' ')[1]+5}" style="font-size:13px">${t}</text>`:'')},
      re:(a,von,k='wc')=>z.wi(a,von,von+90,'·',k,20),
      pu:(a,t='',g=90)=>`<circle class="pkt" cx="${X(a)}" cy="${Y(a)}" r="3.5"/>`+(t?`<text x="${pk(a,g,15).split(' ')[0]}" y="${+pk(a,g,15).split(' ')[1]+5}">${t}</text>`:''),
      te:(a,t,g=90,d=13)=>`<text x="${pk(a,g,d).split(' ')[0]}" y="${+pk(a,g,d).split(' ')[1]+5}" style="font-size:13px;font-weight:600">${t}</text>`};
    return `<svg class="zeichnung" viewBox="0 0 312 ${H.toFixed(0)}" role="img" aria-label="${name}">${f(z)}</svg>`},
  /* Dreieck mit Beschriftung. s = Seitentexte {a,b,c}, w = Winkeltexte {a,b,c} */
  dreieck(E,o={}){const [A,B,C]=E;return z=>{const s=o.s||{},w=o.w||{},mi={x:(A.x+B.x+C.x)/3,y:(A.y+B.y+C.y)/3},aus=(u,v)=>{const m=G.mit(u,v),f=G.lot(mi,u,v);return G.ri(mi,f)};
    return (w.a?z.wi(A,G.ri(A,B),G.ri(A,C),w.a,'wa'):'')+(w.b?z.wi(B,G.ri(B,C),G.ri(B,A),w.b,'wb'):'')+(w.c?z.wi(C,G.ri(C,A),G.ri(C,B),w.c,'wc'):'')
      +z.li(A,B)+z.li(B,C)+z.li(C,A)+z.pu(A,'A',G.ri(mi,A))+z.pu(B,'B',G.ri(mi,B))+z.pu(C,'C',G.ri(mi,C))
      +(s.a?z.te(G.mit(B,C),s.a,aus(B,C),s.a.length>2?26:13):'')+(s.b?z.te(G.mit(A,C),s.b,aus(A,C),s.b.length>2?26:13):'')+(s.c?z.te(G.mit(A,B),s.c,aus(A,B)):'')}}
};
