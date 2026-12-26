
/* ============ EDIT HERE ============
   SIZE_CHART: centimetres, [from, to]. Written from panel/chart_run1.json by src/build_site.py. */
const SIZE_CHART = {
  sizes: ["XS", "S", "M", "L", "XL", "XXL"],
  bust: { XS: [76, 80], S: [80, 84], M: [84, 88], L: [88, 94], XL: [94, 100], XXL: [100, 106] },
  waist: { XS: [64, 68], S: [68, 72], M: [72, 76], L: [76, 82], XL: [82, 88], XXL: [88, 94] },
  hip: { XS: [83, 87], S: [87, 91], M: [91, 95], L: [95, 101], XL: [101, 107], XXL: [107, 113] },
  underbust: { XS: [63, 67], S: [67, 71], M: [71, 75], L: [75, 80], XL: [80, 86], XXL: [86, 92] },
  torso_short: { XS: [139, 145], S: [142, 148], M: [145, 151], L: [148, 154], XL: [151, 157], XXL: [154, 160] },
  torso: { XS: [145, 151], S: [148, 154], M: [151, 157], L: [154, 160], XL: [157, 163], XXL: [160, 166] },
  torso_long: { XS: [151, 157], S: [154, 160], M: [157, 163], L: [160, 166], XL: [163, 169], XXL: [166, 172] }
};
const TOLERANCE = {bust:2, waist:3, hip:2, torso:2};   // 2 cm: what the strap slider is credited with. Wider only if real fittings prove it
const SAMPLED = [];   // versions tried on real people; every other one is flagged
const LINE_OA_URL = "[";


{
const $=id=>document.getElementById(id),C=SIZE_CHART,S=C.sizes,G=['bust','waist','hip'];
const NAME={bust:'รอบอก',waist:'รอบเอว',hip:'รอบสะโพก',torso:'รอบลำตัว',under:'รอบใต้อก'};
const LEN=[['torso','Regular'],['torso_short','Short'],['torso_long','Long']];   // Regular first: it wins a shared edge
const r1=v=>Math.round(v*10)/10;
/* finder. Rules: team/08_ops_cx.md section 6 */
const a_=x=>C.underbust[x.size];
const dev=(v,[a,z])=>v<a?r1(v-a):v>z?r1(v-z):0;
function findSize(b){     // cm: bust, waist, hip, optional torso, optional under
  const gap=b.under?r1(b.bust-b.under):null;   // bust support rule: team/03_product_spec.md section 1
  const rows=S.map((size,i)=>{
    const d={};G.forEach(k=>d[k]=dev(b[k],C[k][size]));let len=null;
    if(b.torso){for(const [k,n] of LEN){const t=dev(b.torso,C[k][size]);if(!len||Math.abs(t)<Math.abs(d.torso)){len=n;d.torso=t}}}
    const q=Object.keys(d).map(k=>Math.abs(d[k])/TOLERANCE[k]);
    return {size,i,len,d,worst:Math.max(...q),sum:q.reduce((x,y)=>x+y,0)}});
  const rank=[...rows].sort((x,y)=>x.worst-y.worst||x.sum-y.sum||y.i-x.i),can=rank.filter(r=>r.worst<=1),best=rank[0];
  const ud=b.under?dev(b.under,a_(best)):0;
  if(gap!=null&&(gap>18||gap<4))return {kind:'support',best,gap};
  if(!can.length)return {kind:'none',best,gap};
  if(Math.abs(ud)>5)return {kind:'under',best,gap,ud};
  const inside=r=>r.worst===0,alt=can.find(r=>r!==best&&Math.abs(r.i-best.i)===1&&(!inside(best)||inside(r)));
  const tie=!!alt&&Math.abs(alt.worst-best.worst)<1e-9&&Math.abs(alt.sum-best.sum)<1e-9;
  return {kind:alt?'two':inside(best)?'fit':'near',best,alt,tie,gap,needTorso:!b.torso}}
window.findSize=findSize;
const START=$('res').innerHTML;
function reset(){const R=$('res');if(!R.dataset.kind)return;$('live').textContent='';R.innerHTML=START;delete R.dataset.kind;document.querySelectorAll('[data-s]').forEach(c=>c.classList.remove('on','best'))}
reset();
function show(b,inch){
  const R=$('res'),r=findSize(b),x=r.best,u=v=>inch?`${r1(v/2.54)} นิ้ว (${r1(v)} ซม.)`:`${r1(v)} ซม.`,rg=([a,z])=>inch?`${r1(a/2.54)}-${r1(z/2.54)} นิ้ว (${a}-${z} ซม.)`:`${a}-${z} ซม.`;
  const lab=q=>q.len?`${q.size} <small>${q.len}</small>`:q.size,plain=q=>q.len?`${q.size} ลำตัว ${q.len}`:q.size;
  const off=(q,all)=>Object.keys(q.d).filter(k=>q.d[k]&&(!all||Math.abs(q.d[k])>TOLERANCE[k])).map(k=>`${NAME[k]}${q.d[k]>0?'เกิน':'น้อยกว่า'}ช่วงของ ${q.size} ${u(Math.abs(q.d[k]))}`);
  const feel=q=>{const t=Object.keys(q.d).filter(k=>q.d[k]>0).map(k=>NAME[k]),l=Object.keys(q.d).filter(k=>q.d[k]<0).map(k=>NAME[k]);return [t.length?`น่าจะกระชับตรง${t.join('และ')}`:'',l.length?`น่าจะหลวมตรง${l.join('และ')}`:''].filter(Boolean).join(' ')};
  let h='',p='',head='';
  const no=['none','support','under'].includes(r.kind);
  if(r.kind==='support'){h='อย่าเพิ่งซื้อ Ring Back นะ';p=`รอบอกกับรอบใต้อกของคุณต่างกัน ${u(r.gap)} Ring Back ไม่มีโครงและเปิดหลัง ออกแบบมาพยุงได้ดีที่สุดตอนต่างกัน ${rg([8,16])} ถ้าต่างเกิน ${u(18)} หรือน้อยกว่า ${u(4)} เราจะไม่รับออเดอร์ เพราะชุดน่าจะพยุงไม่พอดี เป็นข้อจำกัดของแพตเทิร์นเรา ไม่ใช่ที่ตัวคุณ`}
  else if(r.kind==='under'){h='อย่าเพิ่งซื้อ Ring Back นะ';p=`รอบใต้อก${r.ud>0?'เกิน':'น้อยกว่า'}ช่วงของ ${x.size} ${u(Math.abs(r.ud))} ขอบใต้อกน่าจะ${r.ud>0?'แน่น':'หลวม'}เกินไป เป็นข้อจำกัดของแพตเทิร์นเรา ไม่ใช่ที่ตัวคุณ`}
  else if(r.kind==='none'){h='อย่าเพิ่งซื้อ Ring Back นะ';p=`ไซซ์ที่ใกล้ที่สุดคือ ${plain(x)} แต่${off(x,true).join(' และ')} ซึ่งมากกว่าที่ชุดเผื่อไว้ ใส่แล้วน่าจะไม่สบาย เป็นข้อจำกัดของแพตเทิร์นเรา ไม่ใช่ที่ตัวคุณ`}
  else if(r.kind==='two'){const [s,l]=x.i<r.alt.i?[x,r.alt]:[r.alt,x];head=`<div class="pick"><div><span>ชอบกระชับ</span><div class="big u">${lab(s)}</div></div><div><span>ชอบสบาย</span><div class="big u">${lab(l)}</div></div></div>`;h='ตามตาราง ได้สองแบบ';p=r.tie?'ตัวเลขอยู่ตรงรอยต่อพอดี เลือกตามความชอบได้เลย':`ถ้าเป็นเรา จะเลือก ${plain(x)} เพราะตัวเลขรวมใกล้กว่า${x.worst?' '+off(x).join(' ')+' '+feel(x):''}`}
  else{head=`<div class="big u">${lab(x)}</div>`;if(r.kind==='fit'){h=`ตามตาราง คุณคือ ${plain(x)}`;p=b.torso?'รอบอก เอว สะโพก และลำตัว อยู่ในช่วงของไซซ์นี้':'รอบอก เอว และสะโพก อยู่ในช่วงของไซซ์นี้'}else{h=`ตามตาราง ใกล้สุดคือ ${plain(x)}`;p=`${off(x).join(' ')} ${feel(x)} ยังอยู่ในระยะที่ชุดเผื่อไว้`}}
  if(!no&&r.gap>16)p+=`</p><p><b>เรื่องพยุงอก:</b> อกกับใต้อกต่างกัน ${u(r.gap)} เกินช่วง ${rg([8,16])} ที่ชุดออกแบบไว้ พยุงได้แค่เบาๆ ตอนเปิดขายเราจะถามยืนยันกับคุณอีกครั้ง`;
  if(!no&&r.gap!=null&&r.gap<8)p+=`</p><p><b>เรื่องช่วงอก:</b> อกกับใต้อกต่างกัน ${u(r.gap)} น้อยกว่าช่วง ${rg([8,16])} ที่ชุดออกแบบไว้ ช่วงอกอาจเหลือ ตอนเปิดขายเราจะถามยืนยันกับคุณอีกครั้ง`;
  if(!no&&r.gap!=null&&dev(b.under,a_(x)))p+=`</p><p>รอบใต้อก${dev(b.under,a_(x))>0?'เกิน':'น้อยกว่า'}ช่วงของ ${x.size} ${u(Math.abs(dev(b.under,a_(x))))} เราไม่ได้ใช้ตัวเลขนี้เลือกไซซ์ แต่ขอบใต้อกอาจ${dev(b.under,a_(x))>0?'แน่น':'หลวม'}`;
  if(!no&&r.gap==null)p+=`</p><p><b>ยังไม่ได้เช็กเรื่องพยุงอก</b> ใส่รอบใต้อกเพิ่มก่อนสั่ง</p><button class="link" type="button" data-under>ใส่รอบใต้อก</button><p>`;
  if(!no){const raw=[x,r.alt].filter(Boolean).filter(q=>q.len?!SAMPLED.includes(q.size+' '+q.len):!SAMPLED.some(v=>v.startsWith(q.size+' ')));   // no length yet: only sizes with no sample at all
    if(raw.length)p+=`</p><p><b>${raw.map(plain).join(' และ ')}:</b> ไซซ์และความยาวนี้ยังไม่ได้ลองกับคนจริง`}
  if(r.needTorso&&!no){h=r.kind==='two'?'ไซซ์น่าจะเป็นหนึ่งในสองตัวนี้':`ไซซ์น่าจะเป็น ${x.size}`;
    p+=`</p><p><b>แต่ยังเลือกความยาวไม่ได้ อย่าเพิ่งสั่งจนกว่าจะวัดรอบลำตัว</b> เราไม่เดาให้ เพราะคนสูงเท่ากันลำตัวยาวไม่เท่ากัน วัดจากไหล่ ลงด้านหน้า ลอดเป้า แล้ว<i>กลับขึ้นมา</i>ที่เดิม แล้วเทียบตรงนี้</p>`+[x,r.alt].filter(Boolean).sort((m,n)=>m.i-n.i).map(q=>`<table class="len"><caption>ไซซ์ ${q.size}</caption>`+[1,0,2].map(i=>`<tr><th scope="row">${LEN[i][1]}</th><td>${rg(C[LEN[i][0]][q.size])}</td></tr>`).join('')+'</table>').join('')+'<p style="margin-top:12px">ได้ตัวเลขแล้วกลับมาใส่ช่องรอบลำตัว'}
  const ks=[...G,...(b.torso?['torso']:[]),...(b.under?['under']:[])];
  const bars='<ul class="bars">'+ks.map(k=>{const band=k==='under'?a_(x):k==='torso'?C[LEN.find(l=>l[1]===x.len)[0]][x.size]:C[k][x.size],[a,z]=band,L=a-10,W=z+10-L,pc=v=>Math.min(98,Math.max(2,(v-L)/W*100)),v=k==='under'?dev(b.under,a_(x)):x.d[k];
    return `<li><span>${NAME[k]}</span><span class="tr"><span class="ok" style="left:${pc(a)}%;width:${pc(z)-pc(a)}%"></span><span class="me" style="left:${pc(b[k])}%"></span></span><em>คุณ ${u(b[k])}<br>${x.size}${k==='torso'?' '+x.len:''} ${rg(band)} ${v?(v>0?'เกิน ':'ขาด ')+u(Math.abs(v)):'อยู่ในช่วง'}</em></li>`}).join('')+'</ul>';
  const res=no?`ไม่แนะนำให้ซื้อ (ใกล้สุด ${plain(x)})`:r.kind==='two'?`${plain(x)} หรือ ${plain(r.alt)}`:plain(x);
  const isOpen=document.body.dataset.state==='open',lead=!isOpen?'เช็กไซซ์ Ring Back':r.kind==='two'?`อยากสั่ง ขอช่วยเลือกระหว่าง ${plain(x)} กับ ${plain(r.alt)}`:!no&&x.len&&r.gap!=null?`สั่ง ${x.size} ${x.len}`:'เช็กไซซ์ Ring Back';
  const msg=`${lead}: อก ${r1(b.bust)} เอว ${r1(b.waist)} สะโพก ${r1(b.hip)}${b.torso?' ลำตัว '+r1(b.torso):' ลำตัวยังไม่ได้วัด'}${b.under?' ใต้อก '+r1(b.under):''} ซม. ผลจากเว็บ: ${res}`;
  R.dataset.kind=r.kind;
  R.innerHTML=head+`<h3>${h}</h3><p>${p}</p>`+(no
    ?`<div class="act"><a class="btn c" href="/ring-back/#next">ดูแบบร่างถัดไป</a><button class="link" type="button" data-copy>คัดลอกตัวเลข</button><span class="say" role="status"></span></div><p><b>ทำอะไรต่อได้บ้าง:</b> วัดซ้ำอีกครั้งถ้าตัวเลขต่างจากช่วงแค่ 1-2 ซม. หรือเก็บตัวเลขไว้เทียบตอนเรามีไซซ์หรือแบบใหม่ แบบร่างยังไม่มีตารางไซซ์ เลยยังบอกไม่ได้ว่าจะพอดีไหม</p>`
    :`<p>นี่คือคำแนะนำจากตาราง ยังไม่ใช่การลองจริง และไม่ใช่การรับประกัน</p><div class="act"><button class="link" type="button" data-copy>คัดลอกตัวเลข</button><span class="say" role="status"></span></div><p>เก็บตัวเลขนี้ไว้ ใช้ได้ตอนเปิดขาย</p>`)+bars;
  R.innerHTML=R.innerHTML.replace(/(รอบอก|รอบเอว|รอบสะโพก|รอบลำตัว|อยู่ในช่วง|อย่าเพิ่งซื้อ)/g,'<i>$1</i>');
  R.querySelector('[data-copy]').dataset.text=msg;wire(R);const ub=R.querySelector('[data-under]');if(ub)ub.addEventListener('click',()=>{$('under').focus();$('under').scrollIntoView({block:'center'})});
  const on=no?[]:[x,r.alt].filter(Boolean);
  document.querySelectorAll('[data-s]').forEach(c=>{const q=on.find(o=>o.size===c.dataset.s),t=c.dataset.k||'';c.classList.toggle('on',!!q&&(!t.startsWith('torso')||!q.len||t===LEN.find(l=>l[1]===q.len)[0]))});
  const H=R.querySelector('h3');H.tabIndex=-1;H.focus({preventScroll:true});$('live').textContent=H.textContent;
  const top=R.getBoundingClientRect().top;if(innerWidth<861||top<document.querySelector('.top').offsetHeight||top>innerHeight*.5)R.scrollIntoView({block:'start'})}
{const t=document.querySelector('.tbl');t.addEventListener('scroll',()=>t.classList.toggle('end',t.scrollLeft+t.clientWidth>=t.scrollWidth-2))}
const F=['bust','waist','hip','torso','under'],LIM={cm:[45,170],in:[18,67]};
const num=el=>el.value.trim().replace(',','.').replace(/[๐-๙]/g,d=>'๐๑๒๓๔๕๖๗๘๙'.indexOf(d));
F.forEach(k=>$(k).addEventListener('input',()=>{delete $(k).dataset.cm;reset();$('e-'+k).textContent='';$(k).removeAttribute('aria-invalid')}));
document.querySelectorAll('[name=unit]').forEach(r=>r.addEventListener('change',()=>{reset();F.forEach(k=>{const v=Number(num($(k)));if($(k).value.trim()!==''&&Number.isFinite(v)){const to=document.querySelector('[name=unit]:checked').value,[lo]=k==='torso'?[80,0]:[45,0],cm=v>=lo;if(to==='in'&&cm){$(k).dataset.cm=v;$(k).value=r1(v/2.54)}if(to==='cm'&&!cm)$(k).value=$(k).dataset.cm||r1(v*2.54)}$('e-'+k).textContent='';$(k).removeAttribute('aria-invalid')})}));
$('ff').addEventListener('submit',e=>{e.preventDefault();reset();
  const inch=document.querySelector('[name=unit]:checked').value==='in',b={};let bad=null;
  for(const k of F){const el=$(k),raw=num(el),n=Number(raw),T=k==='torso';let m='';
    if(raw===''){if(!T&&k!=='under')m='ใส่ตัวเลขช่องนี้ก่อนนะ'}
    else if(!Number.isFinite(n))m='ใส่เป็นตัวเลขอย่างเดียว เช่น 87';
    else{const v=inch?(Number(el.dataset.cm)||n*2.54):n;
      if(!inch&&(T?n>=43&&n<=79:n>=20&&n<45))m='ดูเหมือนเป็นนิ้ว ลองกดเปลี่ยนหน่วยด้านบน';
      else if(inch&&(T?n>79:n>=60))m='ดูเหมือนเป็นเซนติเมตร ลองกดเปลี่ยนหน่วยด้านบน';
      else if(T?v<110||v>200:v<45||v>170)m='ตัวเลขดูแปลกๆ ลองวัดใหม่อีกที';
      else if(k==='under'&&b.bust&&v>=b.bust)m='รอบใต้อกควรน้อยกว่ารอบอก ลองวัดใหม่อีกที';
      else b[k]=v}
    $('e-'+k).textContent=m;el.setAttribute('aria-invalid',!!m);if(m&&!bad)bad=el}
  if(bad){bad.focus();return}show(b,inch)});
/* LINE opens without any tick. Text, when there is some, is copied first. */
const short=t=>t.length>24?t.slice(0,22)+'…':t;
async function copy(t){try{await navigator.clipboard.writeText(t);return true}catch(_){return false}}
function wire(root){
  root.querySelectorAll('[data-line]').forEach(a=>{const live=!LINE_OA_URL.startsWith('[');if(live)a.href=LINE_OA_URL;
    a.addEventListener('click',e=>{const s=a.parentElement.querySelector('.say'),t=a.dataset.text;if(t)copy(t).then(ok=>{s.textContent=(ok?`คัดลอก “${short(t)}” แล้ว วางในแชตได้เลย`:`พิมพ์ส่งในแชต: ${t}`)+(live?'':' (ฉบับร่าง: รอใส่ [LINE OA URL])')});
      if(!live)e.preventDefault()})});
  root.querySelectorAll('[data-copy]').forEach(c=>c.addEventListener('click',async()=>{const ok=await copy(c.dataset.text);c.parentElement.querySelector('.say').textContent=ok?`คัดลอก “${short(c.dataset.text)}” แล้ว`:c.dataset.text}))}
wire(document);
}
