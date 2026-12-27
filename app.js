let words=[], idx=0, dirBnKo=true, lastResult='';
const $=id=>document.getElementById(id);
const RAW='https://raw.githubusercontent.com/alamin589170/k-learn-studio/main/data/';
function esc(s){return (s||'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));}
function go(t){document.querySelectorAll('.screen-page').forEach(s=>s.classList.remove('active'));$(t).classList.add('active');document.querySelectorAll('.tabbar button').forEach(b=>b.classList.toggle('active',b.dataset.tab===t));document.querySelector('main').scrollTop=0;}
function speakKo(t){try{speechSynthesis.cancel();let u=new SpeechSynthesisUtterance(t);u.lang='ko-KR';speechSynthesis.speak(u);}catch(e){}}
function speakBn(t){try{speechSynthesis.cancel();let u=new SpeechSynthesisUtterance(t);u.lang='bn-BD';speechSynthesis.speak(u);}catch(e){}}
function tickClock(){let d=new Date();$('clock').textContent=d.toLocaleTimeString('bn-BD',{hour:'2-digit',minute:'2-digit'});}tickClock();setInterval(tickClock,30000);

/* ---- Bengali pronunciation (book rules, same engine as the app) ---- */
const _vowI=['আ','অ্যা','ইয়া','ইয়্যা','অ','এ','ইয়','ইয়ে','ও','ওয়া','ওয়্যা','ওয়ে','ইয়ো','উ','উয়','উয়ে','উই','ইয়ু','উ','উই','ই'];
const _vowS=['া','্যা','িয়া','িয়্যা','','ে','িয়','িয়ে','ো','োয়া','োয়্যা','োয়ে','িও','ু','ুয়','ুয়ে','ুই','িয়ু','ু','ুই','ি'];
const _finSound=['','ক','ক','ক','ন','ন','ন','ত','ল','ল','ল','ল','ল','ল','ল','ল','ম','প','প','ত','ত','ং','ত','ত','ক','ত','প','ত'];
const _finMove=[-1,0,1,0,2,2,2,3,5,5,6,5,5,5,5,5,6,7,7,9,10,-1,12,14,15,16,17,18];
const _finSecond=[-1,-1,-1,10,-1,12,18,-1,-1,0,-1,7,9,16,17,18,-1,-1,10,-1,-1,-1,-1,-1,-1,-1,-1,-1];
const _doubleFin=new Set([3,5,6,9,10,11,12,13,14,15,18]);
const _iSeries=new Set([2,6,12,17,7,3]);
const _tenseOf={0:1,3:4,7:8,9:10,12:13};
const _aspirOf={0:15,3:16,7:17,12:14};
function consBn(i,wi,v){switch(i){case 0:return wi?'খ':'গ';case 1:return wi?'ক':'ক্ক';case 2:return 'ন';case 3:return wi?'থ':'দ';case 4:return wi?'ত':'ত্ত';case 5:return 'র';case 6:return 'ম';case 7:return wi?'ফ':'ব';case 8:return wi?'প':'প্প';case 9:return _iSeries.has(v)?'শ':'স';case 10:return wi?'স':'স্স';case 11:return '';case 12:return 'জ';case 13:return wi?'চ':'চ্চ';case 14:return 'ছ';case 15:return 'খ';case 16:return 'থ';case 17:return 'ফ';case 18:return 'হ';default:return '';}}
function pronWordBn(word){let syl=[];for(let ch of word){let c=ch.codePointAt(0);if(c<0xAC00||c>0xD7A3)continue;let x=c-0xAC00;syl.push([Math.floor(x/588),Math.floor((x%588)/28),x%28]);}
 if(!syl.length)return word;let n=syl.length,ini=syl.map(s=>s[0]),orig=[...ini],vow=syl.map(s=>s[1]),fin=syl.map(s=>s[2]),fs=fin.map(f=>_finSound[f]),mg=new Array(n).fill(false);
 for(let k=0;k<n-1;k++){let f=fin[k];if(!f)continue;let ni=ini[k+1],nv=vow[k+1],grp=_finSound[f];
  if(ni===11){if(f===21){}else if(f===27){fs[k]='';}else if(f===6||f===15){fs[k]='';ini[k+1]=f===6?2:5;}else if(_doubleFin.has(f)){let s=_finSecond[f];if(s!==18&&s>=0){ini[k+1]=s;if([1,4,8,10,13].includes(s))mg[k]=true;}}else{fs[k]='';let mv=_finMove[f];if(mv===3&&nv===20)mv=12;if(mv===16&&nv===20)mv=14;ini[k+1]=mv;}continue;}
  if(grp==='ক'&&(ni===2||ni===6)){fs[k]='ং';continue;}
  if(grp==='ত'&&ni===2){fs[k]='ন';continue;}
  if(grp==='প'&&(ni===2||ni===6)){fs[k]='ম';continue;}
  if(f===4&&ni===0){fs[k]='ং';continue;}
  if((f===4&&ni===5)||(f===8&&ni===2)){fs[k]='ল';ini[k+1]=5;continue;}
  if(ni===18&&f===8){fs[k]='';ini[k+1]=5;continue;}
  if(ni===18&&f===4&&nv===20){fs[k]='';ini[k+1]=2;continue;}
  if(f===27&&_aspirOf[ni]!==undefined){fs[k]='';ini[k+1]=_aspirOf[ni];continue;}
  if(ni===18&&['ক','ত','প'].includes(grp)){fs[k]='';ini[k+1]=grp==='ক'?15:(grp==='ত'?16:17);continue;}
  if(_doubleFin.has(f)){if(f===9)fs[k]='ক';if(f===10)fs[k]='ম';if(f===14)fs[k]='প';
   if(ni===3&&[5,6,9,11,13,14,15].includes(f)){ini[k+1]=4;mg[k]=true;continue;}
   if(f===9&&ni===9){ini[k+1]=10;mg[k]=true;continue;}}
  if(grp==='ক'&&ni===3){fs[k]='গ';continue;}
  if(['ক','ত','প'].includes(grp)&&_tenseOf[ni]!==undefined){
   if(grp==='ক'&&ni===0){fs[k]='';ini[k+1]=1;}
   else if(grp==='ত'&&ni===0){fs[k]='ঙ';ini[k+1]=1;mg[k]=true;}
   else if(grp==='ত'&&ni===3){fs[k]='';ini[k+1]=4;mg[k]=true;}
   else if(grp==='ত'&&ni===12){fs[k]='জ্';}
   else if(grp==='ত'&&ni===9){fs[k]='';ini[k+1]=10;}
   else{fs[k]=grp;ini[k+1]=_tenseOf[ni];mg[k]=true;}
   continue;}}
 if(fin[n-1]===9)fs[n-1]='ক';if(fin[n-1]===10)fs[n-1]='ম';if(fin[n-1]===14)fs[n-1]='প';
 let out='';
 for(let k=0;k<n;k++){let i=ini[k],v=vow[k];
  if(v===19&&orig[k]===11){let c0=consBn(i,k===0,v);out+=k===n-1?(c0===''?'এ':c0+'ে'):(k===0?'উই':(c0===''?'ই':c0+'ি'));out+=fs[k];continue;}
  if(k===0&&i===18&&v===17){out+='সু'+fs[k];continue;}
  let c=consBn(i,k===0,v);
  if(k>0&&mg[k-1])c={1:'ক',4:'ত',8:'প',10:'স',13:'চ'}[i]||c;
  if(i===5&&k>0&&fs[k-1]==='ল')c='ল';
  if(c===''){let vs=_vowI[v];if(v===0&&k>0&&fs[k-1]===''&&(vow[k-1]===8||vow[k-1]===13))vs='য়া';if(v===12&&k>0&&fs[k-1]==='')vs='য়ো';out+=vs;}
  else if(v===18&&fin[k]===0&&k===n-1)out+=c;
  else if(v===4)out+=c;
  else if(v===1||v===3||v===7)out+=c+'ে';
  else out+=c+_vowS[v];
  let f=fs[k];
  if(mg[k]&&f!=='')f+='্';
  else if(['ন','ম','ল'].includes(f)&&k<n-1){let nxt=(ini[k+1]===5&&f==='ল')?'ল':consBn(ini[k+1],false,vow[k+1]);if(nxt===f)f+='্';}
  out+=f;}
 return out;}
function pronBnKo(text){let out='',cur='';for(let ch of text){let c=ch.codePointAt(0);if(c>=0xAC00&&c<=0xD7A3)cur+=ch;else{if(cur){out+=pronWordBn(cur);cur='';}out+=ch;}}if(cur)out+=pronWordBn(cur);return out;}

/* ---- Vocabulary ---- */
function exHtml(w){let exs=w.examples&&w.examples.length?w.examples:(w.ex?[{ko:w.ex,bn:'',pron:pronBnKo(w.ex)}]:[]);
 return exs.map(e=>`<div class="excard"><div class="exko">${esc(e.ko)} <button class="speakbtn" onclick="speakKo('${esc(e.ko)}')">শুনুন</button></div><div class="pron">${esc(e.pron||pronBnKo(e.ko))}</div><div class="bn">${esc(e.bn)}</div></div>`).join('');}
function renderWords(list){$('count').textContent=list.length.toLocaleString('bn-BD')+'টি';
 $('wordList').innerHTML=list.slice(0,150).map(w=>`<div class="word" onclick="openWord('${esc(w.ko)}','${esc(w.bn)}')"><div><span class="ko">${esc(w.ko)}</span> <span class="pron">${esc(w.pron)}</span><div class="bn">${esc(w.bn)}</div><div class="en">${esc(w.en)}</div></div><button class="speakbtn" onclick="event.stopPropagation();speakKo('${esc(w.ko)}')">শুনুন</button></div>`).join('')||'<p class="hint">কোনো শব্দ পাওয়া যায়নি।</p>';}
function openWord(ko,bn){let w=words.find(x=>x.ko===ko&&x.bn===bn)||words.find(x=>x.ko===ko);if(!w)return;
 $('detailBody').innerHTML=`<div class="detail-card"><div class="ko">${esc(w.ko)}</div><div class="pron">${esc(w.pron)}</div><div class="bn" style="font-size:20px">${esc(w.bn)}</div><div class="en">${esc(w.en)}</div><div class="row center"><button class="btn primary" onclick="speakKo('${esc(w.ko)}')">শুনুন</button></div></div><h2>উদাহরণ বাক্য</h2>${exHtml(w)||'<p class="hint">উদাহরণ নেই।</p>'}`;
 go('detail');}
$('q').addEventListener('input',e=>{let q=e.target.value.trim().toLowerCase();renderWords(q?words.filter(w=>(w.ko+w.pron+w.bn+w.en).toLowerCase().includes(q)):words);});

/* ---- Flashcards ---- */
function cur(){return words[idx%words.length];}
function showCard(){let w=cur();$('fKo').textContent=w.ko;$('fPron').textContent=w.pron;$('fBn').textContent=w.bn;$('fEn').textContent=w.en;
 let exs=w.examples&&w.examples.length?w.examples:(w.ex?[{ko:w.ex,bn:''}]:[]);
 $('fEx').innerHTML=exs.slice(0,2).map(e=>esc(e.ko)+(e.bn?'<br>'+esc(e.bn):'')).join('<br>');
 $('flash').classList.remove('flip');$('cardPos').textContent=(idx%words.length+1)+' / '+words.length;}
$('flash').onclick=()=>$('flash').classList.toggle('flip');
function nextCard(){idx++;showCard();}function prevCard(){idx=Math.max(0,idx-1);showCard();}function shuffleCard(){idx=Math.floor(Math.random()*words.length);showCard();}
let tx0=null;$('flash').addEventListener('touchstart',e=>tx0=e.touches[0].clientX);$('flash').addEventListener('touchend',e=>{if(tx0===null)return;let dx=e.changedTouches[0].clientX-tx0;if(dx<-50)nextCard();else if(dx>50)prevCard();tx0=null;});

/* ---- Conjugation ---- */
function vowelIdx(ch){let c=ch.codePointAt(0)-0xAC00;return Math.floor((c%588)/28);}
function batchim(ch){let c=ch.codePointAt(0)-0xAC00;return c%28!==0;}
function aeStem(ko){if(ko.endsWith('하다'))return ko.slice(0,-2)+'해';let s=ko.slice(0,-1);let v=vowelIdx(s[s.length-1]);return s+([0,2,8].includes(v)?'아':'어');}
function pastForm(ko){let a=aeStem(ko);let c=a.codePointAt(a.length-1);return a.slice(0,-1)+String.fromCodePoint(c+20)+'어요';}
function conjugate(){let q=$('cq').value.trim();if(!q)return;
 let w=words.find(x=>x.ko===q||x.bn===q)||{ko:q,bn:'',pron:pronBnKo(q),en:''};let ko=w.ko,out='';
 if(ko.endsWith('다')){let stem=ko.slice(0,-1),ae=aeStem(ko),b=batchim(stem[stem.length-1]);
  let forms=[['বর্তমান (ভদ্র)',ae+'요'],['বর্তমান (সম্মানসূচক)',stem+'습니다'],['অতীত',pastForm(ko)],['ভবিষ্যৎ',stem+(b?'을':'ㄹ')+' 거예요'],['চলমান',stem+'고 있어요'],['না-বোধক','안 '+ae+'요'],['চাই',stem+'고 싶어요'],['পারে',stem+(b?'을':'ㄹ')+' 수 있어요'],['করতে হবে',ae+'야 해요'],['যদি',stem+(b?'으면':'면')],['কারণ',ae+'서'],['কিন্তু',stem+'지만'],['এবং',stem+'고'],['প্রশ্ন',ae+'요?']];
  out=`<div class="form"><span class="ko">${esc(ko)}</span> <span class="pron">${esc(w.pron)}</span><div class="bn">${esc(w.bn)} • ${esc(w.en)}</div><div>Stem: <b>${esc(stem)}</b></div></div>`+
   forms.map(f=>`<div class="form"><b>${f[0]}</b><div class="ko">${esc(f[1])} <button class="speakbtn" onclick="speakKo('${esc(f[1])}')">শুনুন</button></div><div class="pron">${esc(pronBnKo(f[1]))}</div></div>`).join('');}
 else{let b=batchim(ko[ko.length-1]);
  let forms=[['কর্তা হিসেবে',ko+(b?'이':'가')],['কর্ম হিসেবে',ko+(b?'을':'를')],['বিষয় হিসেবে',ko+(b?'은':'는')],['-এ/তে',ko+'에'],['-থেকে',ko+'에서'],['-এর',ko+'의'],['-ও',ko+'도'],['-সাথে',ko+(b?'과':'와')]];
  out=`<div class="form"><span class="ko">${esc(ko)}</span> <span class="pron">${esc(w.pron)}</span><div class="bn">${esc(w.bn)} • ${esc(w.en)}</div></div>`+
   forms.map(f=>`<div class="form"><b>${f[0]}</b><div class="ko">${esc(f[1])} <button class="speakbtn" onclick="speakKo('${esc(f[1])}')">শুনুন</button></div><div class="pron">${esc(pronBnKo(f[1]))}</div></div>`).join('');}
 $('conjOut').innerHTML=out;}

/* ---- Translator ---- */
function swapDir(){dirBnKo=!dirBnKo;$('dirFrom').textContent=dirBnKo?'বাংলা':'한국어';$('dirTo').textContent=dirBnKo?'한국어':'বাংলা';}
function dictTranslate(text){let t=text.trim();
 if(dirBnKo){let w=words.find(x=>x.bn===t);if(w)return w.ko;
  let parts=t.split(/\s+/).map(p=>{let m=words.find(x=>x.bn===p);return m?m.ko:p;});
  return parts.join(' ');}
 let w=words.find(x=>x.ko===t);if(w)return w.bn;
 let parts=t.split(/\s+/).map(p=>{let m=words.find(x=>x.ko===p);return m?m.bn:p;});
 return parts.join(' ');}
async function translateNow(){let t=$('trIn').value.trim();if(!t)return;$('trOut').textContent='অনুবাদ হচ্ছে…';
 let d=dictTranslate(t);let out=d;
 try{let lp=dirBnKo?'bn|ko':'ko|bn';let r=await fetch('https://api.mymemory.translated.net/get?q='+encodeURIComponent(t)+'&langpair='+lp);let j=await r.json();
  let mt=j&&j.responseData&&j.responseData.translatedText;
  if(mt&&mt.toLowerCase()!==t.toLowerCase())out=mt;}catch(e){}
 lastResult=out;
 $('trOut').innerHTML=esc(out)+(dirBnKo?`<span class="pron">${esc(pronBnKo(out))}</span>`:'');}
function speakResult(){if(!lastResult)return;dirBnKo?speakKo(lastResult):speakBn(lastResult);}

/* ---- Live data ---- */
function setTicker(id,text){let el=$(id);el.textContent=text;el.textContent=text+'   •   '+text;}
async function loadNotices(){try{let r=await fetch(RAW+'notices.json');let d=await r.json();let news=(d.boxes&&d.boxes.news)||[];let board=(d.boxes&&d.boxes.board)||[];
  setTicker('tickerNews',[...news,...board].slice(0,12).map(n=>n.t).filter(Boolean).join('   •   ')||'নোটিশ পাওয়া যায়নি।');}catch(e){setTicker('tickerNews','নোটিশ লোড হয়নি।');}
 try{let r=await fetch(RAW+'facebook.json');let d=await r.json();setTicker('tickerFb',(d.posts||[]).map(p=>p.t).filter(Boolean).join('   •   ')||'ফেসবুক নোটিশ পাওয়া যায়নি।');}catch(e){setTicker('tickerFb','ফেসবুক নোটিশ লোড হয়নি।');}}
async function loadConv(){try{let r=await fetch(RAW+'conversations.json');let d=await r.json();let topics=d.topics||[];
  $('convBody').innerHTML=topics.length?topics.map(t=>`<details><summary>${esc(t.title)}${t.sub?' — '+esc(t.sub):''}</summary>${(t.lines||[]).map(l=>`<div class="line"><span class="ko">${esc(l.ko)}</span> <button class="speakbtn" onclick="speakKo('${esc(l.ko)}')">শুনুন</button><div class="pron">${esc(l.pron||pronBnKo(l.ko))}</div><div class="bn">${esc(l.bn)}</div></div>`).join('')}</details>`).join(''):'<p class="hint">শীঘ্রই আসছে। ইন্টারনেট চালু থাকলে নতুন কথাবার্তা নিজে থেকেই এখানে আসবে।</p>';}catch(e){$('convBody').innerHTML='<p class="hint">লোড হয়নি।</p>';}}
const CAT_NAMES={'EPS-TOPIK Book Old and new':'EPS-TOPIK বই (পুরনো ও নতুন)','Basic book':'বেসিক বই','Grammar':'গ্রামার বই','ভোকাবুলারি':'ভোকাবুলারি','মডেল টেস্ট':'মডেল টেস্ট','SKILL TEST':'SKILL TEST','TRAINING BOOK AUDIO FILE 너도 나도':'TRAINING BOOK AUDIO FILE 너도 나도'};
let bookFilter='সব';
function bookCard(b,i){let drive=b.drive||'';let id=(drive.match(/[-\w]{20,}/)||[])[0];
 let img=b.cover&&b.cover!=='drive'?b.cover:(id?`https://drive.google.com/thumbnail?id=${id}&sz=w500`:'');
 let imgTag=img?(img.endsWith('.b64')?`<img data-b64="${img}" loading="lazy" decoding="async" alt="">`:`<img src="${img}" loading="lazy" decoding="async" alt="" onerror="this.style.display='none'">`):'<span class="book-noimg">📖</span>';
 return `<button class="book" onclick="openBook(${i})">${imgTag}<span class="book-title">${esc(b.title)}</span><span class="book-read">▶ ওয়েবেই পড়ুন</span></button>`;}
function openBook(i){let b=(window._books||[])[i];if(!b)return;let id=((b.drive||'').match(/[-\w]{20,}/)||[])[0];if(!id)return;
 $('readerTitle').textContent=b.title;$('readerLoading').style.display='flex';
 $('readerFrame').src='https://drive.google.com/viewerng/viewer?embedded=true&url='+encodeURIComponent('https://drive.google.com/uc?id='+id+'&export=download');
 $('reader').hidden=false;}
function readerLoaded(){let f=$('readerFrame');if(f&&f.src&&f.src!=='about:blank')$('readerLoading').style.display='none';}
function closeBook(){$('reader').hidden=true;$('readerFrame').src='about:blank';}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('reader').hidden)closeBook();});
async function hydrateB64Covers(){for(let el of document.querySelectorAll('img[data-b64]')){try{let r=await fetch(el.dataset.b64);let t=(await r.text()).replace(/\s/g,'');el.src='data:image/jpeg;base64,'+t;el.removeAttribute('data-b64');}catch(e){el.style.display='none';}}}
function renderBooks(books){let cats=[];books.forEach(b=>{let k=b.category||'অন্যান্য';if(!cats.includes(k))cats.push(k);});
 $('bookCats').innerHTML=['সব',...cats].map(k=>`<button class="catchip${bookFilter===k?' on':''}" onclick="setBookFilter('${esc(k)}')">${esc(k==='সব'?'সব বই':(CAT_NAMES[k]||k))}</button>`).join('');
 let show=bookFilter==='সব'?cats:[bookFilter];
 $('bookGrid').innerHTML=show.map(k=>{let list=books.filter(b=>(b.category||'অন্যান্য')===k);
  return `<h3 class="cathead">${esc(CAT_NAMES[k]||k)} <span>(${list.length.toLocaleString('bn-BD')}টি)</span></h3><div class="books">${list.map(b=>bookCard(b,books.indexOf(b))).join('')}</div>`;}).join('')||'<p class="hint">বই পাওয়া যায়নি।</p>';}
function setBookFilter(k){bookFilter=k;renderBooks(window._books||[]);hydrateB64Covers();}
async function loadBooks(){try{let r=await fetch(RAW+'catalog.json');let c=await r.json();window._books=c.books||[];renderBooks(window._books);hydrateB64Covers();}catch(e){$('bookGrid').innerHTML='<p class="hint">বই লোড হয়নি।</p>';}}

fetch('words.json').then(r=>r.json()).then(d=>{words=d.map(a=>({ko:a[0],pron:pronBnKo(a[0]),bn:a[1],en:a[2],ex:a[3],examples:(a[4]||[]).map(e=>({ko:e[0],bn:e[1],pron:pronBnKo(e[0])}))}));
 let withEx=words.filter(w=>w.examples&&w.examples.length).length;
 $('stats').textContent=words.length.toLocaleString('bn-BD')+'টি শব্দ • '+withEx.toLocaleString('bn-BD')+'টি শব্দে অভিধানের উদাহরণ';
 let dw=words[new Date().getDate()*37%words.length];$('dayKo').textContent=dw.ko;$('dayBn').textContent=dw.pron+' • '+dw.bn;
 renderWords(words);showCard();loadNotices();loadConv();loadBooks();});

/* ---- Quiz (web) ---- */
let quizQ=[],quizI=0,quizScore=0;
function startQuiz(){if(!words.length){$('quizBody').innerHTML='<p class="hint">শব্দ লোড হচ্ছে…</p>';return;}
 let pool=words.filter(w=>w.ko&&w.bn);quizQ=[];quizI=0;quizScore=0;
 for(let i=0;i<10;i++){let w=pool[Math.floor(Math.random()*pool.length)];let opts=[w];
  while(opts.length<4){let o=pool[Math.floor(Math.random()*pool.length)];if(!opts.includes(o))opts.push(o);}
  opts.sort(()=>Math.random()-.5);quizQ.push({w,opts,koFirst:i%2===0});}
 showQuiz();}
function showQuiz(){if(quizI>=quizQ.length){$('quizBody').innerHTML=`<div class="detail-card"><div class="ko">${quizScore} / ${quizQ.length}</div><p class="bn">কুইজ শেষ!</p><div class="row center"><button class="btn primary" onclick="startQuiz()">আবার খেলুন</button></div></div>`;return;}
 let q=quizQ[quizI];
 $('quizBody').innerHTML=`<p class="qhead">প্রশ্ন ${quizI+1} / ${quizQ.length} · স্কোর: ${quizScore}</p><div class="detail-card"><div class="ko">${esc(q.koFirst?q.w.ko:q.w.bn)}</div><p class="bn">${q.koFirst?'এই কোরিয়ান শব্দের বাংলা অর্থ কোনটি?':'এই বাংলা অর্থের কোরিয়ান শব্দ কোনটি?'}</p></div>${q.opts.map(o=>`<button class="qopt" onclick="answerQuiz(this,'${esc(o.ko)}')">${esc(q.koFirst?o.bn:o.ko)}</button>`).join('')}`;}
function answerQuiz(btn,ko){let q=quizQ[quizI];let ok=ko===q.w.ko;if(ok)quizScore++;
 document.querySelectorAll('.qopt').forEach(b=>{b.disabled=true;});
 btn.classList.add(ok?'right':'wrong');
 setTimeout(()=>{quizI++;showQuiz();},700);}
