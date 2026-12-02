let words=[], idx=0;
const $=id=>document.getElementById(id);
function go(t){document.querySelectorAll('.tab').forEach(s=>s.classList.remove('active'));$(t).classList.add('active');document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('active',b.dataset.tab===t));}
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>go(b.dataset.tab));
function speak(t){try{let u=new SpeechSynthesisUtterance(t);u.lang='ko-KR';speechSynthesis.speak(u);}catch(e){}}
function esc(s){return (s||'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));}
function examples(w){if(w.ex)return [w.ex]; if(w.ko.endsWith('다')){let s=w.ko.slice(0,-1);return [`저는 지금 ${polite(w.ko)}.` ,`어제 ${past(w.ko)}.`];} return [`저는 ${w.ko}을/를 좋아해요.`,`${w.ko}이/가 있어요.`];}
function renderWords(list){$('count').textContent=list.length+'টি শব্দ';$('wordList').innerHTML=list.slice(0,200).map(w=>`<div class="word"><div><span class="ko">${esc(w.ko)}</span> <span class="pron">${esc(w.pron)}</span><div class="bn">${esc(w.bn)}</div><div class="en">${esc(w.en)}</div><div>${examples(w).map(esc).join('<br>')}</div></div><button class="speak" onclick="speak('${esc(w.ko)}')">শুনুন</button></div>`).join('');}
$('q').addEventListener('input',e=>{let q=e.target.value.trim().toLowerCase();renderWords(words.filter(w=>(w.ko+w.pron+w.bn+w.en).toLowerCase().includes(q)));});
function cur(){return words[idx%words.length];}
function showCard(){let w=cur();$('fKo').textContent=w.ko;$('fBn').textContent=w.bn;$('fPron').textContent=w.pron+' • '+w.en;$('fEx').innerHTML=examples(w).map(esc).join('<br>');$('flash').classList.remove('flip');}
$('flash').onclick=()=>$('flash').classList.toggle('flip');
function nextCard(){idx++;showCard();} function prevCard(){idx=Math.max(0,idx-1);showCard();} function shuffle(){idx=Math.floor(Math.random()*words.length);showCard();}
function vowelIdx(ch){let c=ch.charCodeAt(0)-0xAC00;return Math.floor((c%588)/28);}
function aeForm(ko){if(ko.endsWith('하다'))return ko.slice(0,-2)+'해';let s=ko.slice(0,-1);let v=vowelIdx(s[s.length-1]);return s+([0,2,8].includes(v)?'아':'어');}
function polite(ko){return aeForm(ko)+'요';}
function pastForm(ko){let a=aeForm(ko);let c=a.charCodeAt(a.length-1);return a.slice(0,-1)+String.fromCharCode(c+20)+'어요';}
function past(ko){return pastForm(ko);}
function conjugate(){let q=$('cq').value.trim();let w=words.find(x=>x.ko===q||x.bn===q)||{ko:q,bn:'',pron:'',en:''};let ko=w.ko;let out='';
 if(ko.endsWith('다')){let stem=ko.slice(0,-1),ae=aeForm(ko);let forms=[['বর্তমান (ভদ্র)',ae+'요','এখন/সাধারণত'],['অতীত',pastForm(ko),'আগে ঘটেছে'],['ভবিষ্যৎ/ইচ্ছা',stem+'을 거예요','পরে হবে'],['না-বোধক','안 '+ae+'요','করে না'],['চাই',stem+'고 싶어요','করতে চায়'],['পারে',stem+'을 수 있어요','করতে পারে'],['করতে হবে',ae+'야 해요','অবশ্যই করতে হবে'],['যদি',stem+'으면','যদি করে'],['কারণ',ae+'서','করে বলে'],['কিন্তু',stem+'지만','কিন্তু'],['এবং',stem+'고','এবং/করে']];
 out=`<div class="card"><h3>${esc(ko)} <span class="pron">${esc(w.pron)}</span></h3><p>${esc(w.bn)} • ${esc(w.en)}</p><p>Stem: <b>${esc(stem)}</b></p></div>`+forms.map(f=>`<div class="form"><b>${f[0]}</b><div class="ko">${esc(f[1])}</div><div>${esc(w.bn)} — ${f[2]}</div><button class="speak" onclick="speak('${esc(f[1])}')">শুনুন</button></div>`).join('');}
 else{let forms=[['কর্তা হিসেবে',ko+'이/가'],['কর্ম হিসেবে',ko+'을/를'],['বিষয় হিসেবে',ko+'은/는'],['-এ/তে',ko+'에'],['-থেকে',ko+'에서'],['-এর',ko+'의'],['-ও',ko+'도'],['-সাথে',ko+'와/과']];out=`<div class="card"><h3>${esc(ko)}</h3><p>${esc(w.bn)} • ${esc(w.en)}</p></div>`+forms.map(f=>`<div class="form"><b>${f[0]}</b><div class="ko">${esc(f[1])}</div></div>`).join('');}
 $('conjOut').innerHTML=out;}
async function loadBooks(){try{let r=await fetch('https://raw.githubusercontent.com/alamin589170/k-learn-studio/main/data/catalog.json');let c=await r.json();$('bookGrid').innerHTML=(c.books||[]).map(b=>{let id=(b.drive.match(/[-\w]{20,}/)||[])[0];let img=b.cover&&b.cover!=='drive'?b.cover:`https://drive.google.com/thumbnail?id=${id}&sz=w500`;return `<div class="book"><img src="${img}" onerror="this.style.display='none'"><div><a href="${b.drive}" target="_blank">${esc(b.title)}</a><p>PDF ডাউনলোড করতে চাপুন</p></div></div>`;}).join('');}catch(e){$('bookGrid').innerHTML='<div class="card">বই লোড হয়নি।</div>';}}
async function loadNotices(){let items=[];for(let u of ['https://raw.githubusercontent.com/alamin589170/k-learn-studio/main/data/boesl.json','https://raw.githubusercontent.com/alamin589170/k-learn-studio/main/data/notices.json']){try{let r=await fetch(u);let d=await r.json();let arr=Array.isArray(d)?d:(d.notices||d.items||[]);items=items.concat(arr);}catch(e){}}
 $('noticeList').innerHTML=items.slice(0,30).map(n=>`<div class="notice"><a href="${esc(n.url||'#')}" target="_blank">${esc(n.title||n.text||'নোটিশ')}</a></div>`).join('')||'<div class="card">নোটিশ পাওয়া যায়নি।</div>';let tk=$('ticker');if(tk)tk.textContent=items.slice(0,10).map(n=>n.title||n.text||'').filter(Boolean).join('  •  ')||'নোটিশ পাওয়া যায়নি।';}
fetch('words.json').then(r=>r.json()).then(d=>{words=d;$('stats').textContent=words.length.toLocaleString('bn-BD')+'টি শব্দ, ফ্ল্যাশকার্ড, Conjugation, বই ও BOESL নোটিশ।';let dw=words[new Date().getDate()*37%words.length];$('dayKo').textContent=dw.ko;$('dayBn').textContent=dw.pron+' • '+dw.bn;renderWords(words);showCard();loadBooks();loadNotices();});
