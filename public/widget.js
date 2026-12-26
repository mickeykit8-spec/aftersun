(()=>{
const G=window.VG,T=window.VT,$=s=>document.querySelector(s),L=['Short','Regular','Long'],S=['XS','S','M','L','XL','XXL'];
const st={size:'M',cm:+$('#cm').value,fold:false},r=n=>Math.round(n*10)/10;
const band=(s,l)=>G[s][l].b;
const pick=(s,cm)=>['Regular','Short','Long'].find(l=>cm>=band(s,l)[0]&&cm<=band(s,l)[1]);
/* one figure per orientation. path data: [along, across] in worn cm, along = 0 at the front shoulder */
const P=(pts,v,z)=>pts.map((p,i)=>(i?'L':'M')+(v?p[1]+' '+p[0]:p[0]+' '+p[1])).join('')+(z?'Z':'');
const loop=(pts)=>[...pts,...pts.slice().reverse().map(p=>[p[0],-p[1]])];
function draw(){
  const {size,cm}=st,l=pick(size,cm),near=l||(cm<band(size,'Short')[0]?'Short':'Long'),g=G[size][near],reg=G[size].Regular;
  document.querySelectorAll('.fig').forEach(f=>{
    const v=f.classList.contains('v'),q=c=>f.querySelector('.'+c);
    q('front').setAttribute('d',P(loop(g.f),v,1));q('back').setAttribute('d',P(loop(g.k),v,1));
    q('sf').setAttribute('d',g.sf.map(x=>P(x,v)).join(''));q('sb').setAttribute('d',g.sb.map(x=>P(x,v)).join(''));
    f.querySelectorAll('.ring,.ringp').forEach(c=>c.setAttribute(v?'cy':'cx',g.r));
    const half=g.len/2,bk=q('bk');bk.style.transformOrigin=v?`0 ${half}px`:`${half}px 0`;
    q('ghost').setAttribute('d',near==='Regular'?'':P(loop(reg.f),v,1)+P(loop(reg.k),v,1)+reg.sf.concat(reg.sb).map(x=>P(x,v)).join(''));
    q('me').setAttribute('transform',v?`translate(0 ${cm})`:`translate(${cm} 0)`);q('me').querySelector('text').textContent=cm;
    const [a,z]=g.b,o=q('ok');if(v){o.setAttribute('y',a);o.setAttribute('height',z-a)}else{o.setAttribute('x',a);o.setAttribute('width',z-a)}
    f.classList.toggle('no',!l);
  });
  $('#cm').value=cm;$('#cmv').textContent=cm;
  $('#cm').setAttribute('aria-valuetext',T.aria(cm,l?size+' '+l:null));
  const gap=l?0:cm<band(size,near)[0]?band(size,near)[0]-cm:cm-band(size,near)[1];
  $('#ans').innerHTML=l?`${size} <span>${l}</span>`:gap<=2?`${T.near} ${size} ${near}`:T.none(size);
  $('#why').innerHTML=T.why(size,cm,l,band(size,'Regular'),near,band(size,near),r).replace(/\d+-\d+/g,'<i>$&</i>');
  const o=S.filter(s=>pick(s,cm)).length;
  document.querySelectorAll('[name=sz]').forEach(i=>i.checked=i.value===size);
}
document.querySelectorAll('[name=sz]').forEach(i=>i.addEventListener('change',()=>{st.size=i.value;draw()}));
$('#cm').addEventListener('input',e=>{st.cm=+e.target.value;draw()});
const h=$('.fig.h');
const at=e=>{const m=h.getScreenCTM();if(!m)return;st.cm=Math.max(139,Math.min(172,Math.round((e.clientX-m.e)/m.a)));draw()};
const near=e=>{const m=h.getScreenCTM();return Math.abs((e.clientX-m.e)/m.a-st.cm)<=9&&(e.clientY-m.f)/m.d<=-20||Math.abs((e.clientX-m.e)/m.a-st.cm)<=3||(e.clientY-m.f)/m.d>=24};
h.addEventListener('pointerdown',e=>{if(!near(e))return;h.setPointerCapture(e.pointerId);if(st.fold)fold(false);at(e)});
h.addEventListener('pointermove',e=>{if(h.hasPointerCapture(e.pointerId))at(e)});
const v=$('.fig.v'),tag=v.querySelector('.me'),vy=e=>{const m=v.getScreenCTM();st.cm=Math.max(139,Math.min(172,Math.round((e.clientY-m.f)/m.d)));draw()};
tag.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});tag.addEventListener('pointerdown',e=>{tag.setPointerCapture(e.pointerId);if(st.fold)fold(false)});tag.addEventListener('pointermove',e=>{if(tag.hasPointerCapture(e.pointerId))vy(e)});
const w=$('.unroll'),b=$('#fold');
function fold(x){st.fold=x;w.classList.toggle('folded',x);b.textContent=x?T.open:T.fold;b.setAttribute('aria-pressed',x)}
b.addEventListener('click',()=>fold(!st.fold));
draw();
addEventListener('pageshow',()=>{st.size=($('[name=sz]:checked')||{value:'M'}).value;st.cm=+$('#cm').value;draw()});
if(!matchMedia('(prefers-reduced-motion: reduce)').matches){w.classList.add('folded');requestAnimationFrame(()=>setTimeout(()=>{w.classList.add('anim');if(!st.fold)w.classList.remove('folded')},1100))}
})();
