(function(){
  var root=document.getElementById('quiz');if(!root||!window.QUIZ)return;
  var qcount=document.getElementById('qcount');if(qcount)qcount.textContent=String(QUIZ.length);
  var L='abc',state=null,lastQ=null,W=window.Weak,S=window.NursinSRS,panel=document.getElementById('weak'),L2=window.NursinRec;
  /* 🧠 Build 2 (Oct 30 2026, assets/retain.js): 📝 «الامتحان الأسبوعي المختلط» (sel 'mixed', quiz.html?t=mixed), 🎯 confidence
     (Nov 3 2026, SRS v2: AFTER a right answer «✅ كنت متأكد» (longer interval) / «🤔 حزرت» (shorter + نقاط ضعفك); no tap = a normal right answer;
     never in timed / scored modes: exams / challenges / tournament / class quiz / midterm mock — recorded silently), ❓ «ليش؟»
     (after a right answer, 1 in 3 or always after «حزرت», if the question has a why-question in assets/why-data.js; else nothing). */
  var RT=window.Retain,tmr=0;
  function T2(ar,fr){return RT&&RT.T?RT.T(ar,fr):ar;}
  function adsOff(on){document.documentElement.classList.toggle('rton',!!on);}   // no ad on screen during / after the mixed exam
  // 🙋 «اسأل عثمان» (Nov 1 2026, assets/ask.js): under every question; graded modes (📅 exams, 🎯 midterm, 📝 class quiz, ⚔️ challenge, the timed weekly exam) only once it is answered
  function graded(s){return !!(s&&(s.exam||s.challenge||s.cq||s.mid||s.sel==='mixed'||s.sel==='exam'||s.sel==='challenge'||s.sel==='cq'));}
  function askUp(s,q,k){var A=window.NursinAsk,c=root.querySelector('.qcard[data-qid]');if(!A||!c)return;A.mount(c,A.fromQ(q,{graded:graded(s),answered:k!=null,pick:k,surface:'quiz:'+s.sel}));}
  function askSlot(s,q){var A=window.NursinAsk;return A?A.slot(A.fromQ(q,{graded:true,answered:true,pick:s.picks&&s.picks[q.id]!=null?s.picks[q.id]:undefined,surface:'review:'+s.sel})):'';}
  function refresh(){if(W&&panel)W.render(panel,{onStart:function(sel){start(sel,sel==='all'?20:0,true);}});rv();wkWrongRv();cfErrRv();}
  function cfErrRv(){var b=document.getElementById('qconferr');if(!b)return;var n=L2&&L2.confErrIds?L2.confErrIds().length:0;b.hidden=!n;b.innerHTML='🎯 أخطاء الثقة <b class="rvn">('+n+')</b>';b.classList.toggle('hot',n>0);}
  function weeklyWrongIds(){try{var o=JSON.parse(localStorage.getItem('nursin_weekly_wrong_v1')||'null');return (o&&Array.isArray(o.ids))?o.ids:[];}catch(e){return [];}}
  function weeklyWrongQs(){var ids=weeklyWrongIds(),map={},i;for(i=0;i<ids.length;i++)map[ids[i]]=1;return QUIZ.filter(function(q){return !!map[q.id];});}
  function weeklyWrongDone(qid){try{var raw=localStorage.getItem('nursin_weekly_wrong_v1');if(!raw)return;var o=JSON.parse(raw);if(!o||!Array.isArray(o.ids))return;var idx=o.ids.indexOf(qid);if(idx<0)return;o.ids.splice(idx,1);o.ts=Date.now();localStorage.setItem('nursin_weekly_wrong_v1',JSON.stringify(o));wkWrongRv();try{document.dispatchEvent(new CustomEvent('nursin:weekly-wrong'));}catch(e){}}catch(e){}}
  function wkWrongRv(){var b=document.getElementById('qwkwrong');if(!b)return;var n=weeklyWrongQs().length;b.hidden=!n;b.innerHTML='🎯 اختبرني من أخطائي <b class="rvn">('+n+')</b>';b.classList.toggle('hot',n>0);}
  // 🔁 «مراجعة اليوم (N)» (Oct 28 8:32 PM): only the questions due today in the spaced-repetition list (assets/srs.js)
  function rv(){var b=document.getElementById('qrev');if(!b||!S)return;var n=S.count();b.hidden=false;b.innerHTML='🔁 مراجعة اليوم <b class="rvn">('+n+')</b>';b.classList.toggle('hot',n>0);b.title=n?'':'ما في شي للمراجعة اليوم';}
  function $(s){return root.querySelector(s);}
  function params(){var p={};location.search.slice(1).split('&').forEach(function(kv){if(!kv)return;var a=kv.split('=');p[a[0]]=decodeURIComponent(a[1]||'');});return p;}
  function pool(sel,les){
    if(sel==='all')return QUIZ.slice();
    if(sel==='weak')return W?W.questions():[];
    if(sel==='weeklywrong')return weeklyWrongQs();
    if(sel==='review')return S?S.questions():[];
    if(sel==='reviewmore')return S?S.questions({more:true}):[];   // 🔁 beyond today's 20 (overflow due items), only on his tap
    if(sel==='conferr'){var ids=L2&&L2.confErrIds?L2.confErrIds():[],out=[];for(var ci=0;ci<ids.length&&out.length<2;ci++){for(var qi=0;qi<QUIZ.length;qi++)if(QUIZ[qi].id===ids[ci]){out.push(QUIZ[qi]);break;}}return out;}   // 🎯 أخطاء الثقة (≤ 2)
    if(sel==='note')return state&&state.sel==='note'?state.qs.slice():[];
    if(sel==='mixed')return RT?RT.weekly(RT.WN):[];
    if(sel==='link')return (window.LINKQ||[]).slice();   // 🔗 «اربط»: an old lesson tied to a new one (assets/link-data.js, Oct 31 2026)   // 📒 «سؤال من ملاحظاتي» (quiz.html?qid=…, assets/notes.js)
    if(QGROUPS[sel])return QUIZ.filter(function(q){return QGROUPS[sel].indexOf(q.t)>=0&&(!les||q.l===les);});
    return QUIZ.filter(function(q){return q.t===sel;});
  }
  // مادة ← دروسها: sel = مادة (QGROUPS) أو درس (q.t للقلب والأعصاب)، les = درس جوّا مادة (q.l)
  var QS=window.QSUBJ||{},QL=window.QLES||{};
  function subjOf(t){for(var k in QGROUPS)if(QGROUPS[k].indexOf(t)>=0&&QGROUPS[k].length>1)return k;return '';}
  function isLesson(sel,les){return !!les||(sel!=='all'&&sel!=='weak'&&!QGROUPS[sel]&&!!QTOP[sel]);}
  function lessonName(sel,les){return les?((QL[sel]||{})[les]||les):(QTOP[sel]||sel);}
  function subjHref(sel,les){var s=les?sel:subjOf(sel);return s?'quiz.html?t='+s:'quiz.html';}
  function subjName(sel,les){var s=les?sel:subjOf(sel);return QS[s]||'';}
  function few(sel,les,qs,scroll){   // درس ما عندو أسئلة كفاية (أقل من ٣)
    state=null;chips(les?'':sel);
    var sn=subjName(sel,les),h='<div class="qcard lqfew"><p class="qq">📝 '+lessonName(sel,les)+'</p><p>ما في أسئلة كافية لهالدرس بعد'+(qs.length?' (بس '+(qs.length===1?'سؤال واحد':'سؤالين')+')':'')+'.</p><p class="lqbtns">';
    if(qs.length)h+='<button class="btn" id="lqgo" type="button">جاوب '+(qs.length===1?'السؤال':'السؤالين')+'</button> ';
    h+='<a class="btn pri" href="'+subjHref(sel,les)+'">📝 كويز بكل مادة '+(sn||'هالمادة')+'</a></p></div>';
    root.innerHTML=h;
    var g=$('#lqgo');if(g)g.addEventListener('click',function(){start(sel,0,true,les,true);});
    if(scroll)root.scrollIntoView({block:'start'});
  }
  function shuffle(a){for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=a[i];a[i]=a[j];a[j]=t;}return a;}
  function chips(sel){document.querySelectorAll('#qsets .chip').forEach(function(c){c.classList.toggle('on',c.dataset.set===sel);});qlab();}
  // 🧹 Oct 28: the «اختار نوع التمرين» box shows what is running and folds itself away once a kind is picked
  function qlab(){var cu=document.getElementById('qcur');if(!cu)return;var on=document.querySelector('#qpick .chip.on');cu.textContent=on?on.textContent:'';}
  document.addEventListener('click',function(e){var c=e.target.closest&&e.target.closest('#qpick .chip');if(!c)return;setTimeout(function(){var pk=document.getElementById('qpick');if(pk)pk.open=false;qlab();},0);});
  (function(){var wk=document.getElementById('qweak');function oh(){if(wk&&location.hash==='#weak'){wk.open=true;setTimeout(function(){wk.scrollIntoView({block:'start'});},80);}}oh();window.addEventListener('hashchange',oh);})();
  function emptyWeak(scroll){
    state=null;chips('weak');
    root.innerHTML='<div class="qcard wemptycard"><p class="qq">🎯 ما عندك أخطاء لهلّق.</p><p><b>اعمل الكويز أول، وأخطاؤك بتطلع هون.</b> كل سؤال بتغلط فيه بينحفظ بنقاط ضعفك، وبعدين بتقدر تعمل كويز عليهن بس.</p><p><button class="btn pri" id="go20" type="button">🔀 ابدأ كويز ٢٠ سؤال</button></p></div>';
    $('#go20').addEventListener('click',function(){start('all',20,true);});
    if(scroll)root.scrollIntoView({block:'start'});
  }
  function emptyReview(scroll){
    state=null;chips('');var st=S&&S.status?S.status():{total:0},mo=S&&S.more?S.more():0;
    root.innerHTML='<div class="qcard wemptycard"><p class="qq">'+T2('✅ خلّصت مراجعة اليوم 🎉','✅ Révision du jour terminée 🎉')+'</p><p>'+T2('كل سؤال بتحلّو، صح أو غلط، بينحطّ بالتكرار المتباعد وبيرجعلك بوقتو (١ ← ٣ ← ٧ ← ١٤ ← ٣٠ ← ٦٠ ← ١٢٠ يوم).','Chaque question à laquelle tu réponds, juste ou fausse, entre dans la révision espacée et revient au bon moment (1 → 3 → 7 → 14 → 30 → 60 → 120 jours).')+(st.total?' '+T2('عندك '+st.total+' سؤال بالدورة.',st.total+' question(s) dans le cycle.'):'')+'</p>'+
      (S&&S.nextLine?'<p class="small srnext">'+S.nextLine()+'</p>':'')+
      '<p>'+(mo?'<button class="btn pri" id="gomore" type="button">🔁 '+T2('كمّل '+Math.min(mo,S.CAP||20)+' إضافي (من الجاية)','Continuer : '+Math.min(mo,S.CAP||20)+' de plus')+'</button> ':'')+'<button class="btn'+(mo?'':' pri')+'" id="go20" type="button">🔀 '+T2('ابدأ كويز ٢٠ سؤال','Quiz de 20 questions')+'</button> <button class="btn sm" type="button" data-srswhat>'+T2('شو هيدا؟','C\'est quoi ?')+'</button></p></div>';
    $('#go20').addEventListener('click',function(){start('all',20,true);});
    var gm=$('#gomore');if(gm)gm.addEventListener('click',function(){start('reviewmore',0,true);});
    if(scroll)root.scrollIntoView({block:'start'});
  }
  function mixedIntro(scroll){
    state=null;chips('');adsOff(true);
    if(!RT){root.innerHTML='<div class="qcard"><p>⚠️</p></div>';return;}
    var st=RT.wstatus(),qs=RT.weekly(RT.WN),h='<div class="qcard wxintro"><h2 class="wxh">📝 '+T2('الامتحان الأسبوعي المختلط','L\'examen mixte de la semaine')+'</h2>';
    if(qs.length<8){
      h+='<p>'+T2('بيجهز بس تدرس شوية دروس وتحلّ عليهن كويز: بيختار من الدروس اللي درستها بس، وأكتر شي من الحمرا 🔴 ومن أخطاءك.','Il sera prêt dès que tu auras étudié quelques leçons avec leur quiz : il choisit seulement dans les leçons étudiées, surtout les rouges 🔴 et tes erreurs.')+'</p><p><a class="btn pri" href="hifzi.html">🗺️ '+T2('حفظي','Ma mémoire')+'</a></p></div>';
      root.innerHTML=h;if(scroll)root.scrollIntoView({block:'start'});return;
    }
    h+='<p>'+T2(qs.length+' سؤال من كل المواد اللي درستها، أكتر شي من الدروس الحمرا 🔴 والأسئلة اللي غلطت فيها. بالآخر بتشوف نتيجتك بكل مادة، والغلط بيرجعلك بمراجعة بكرا.',qs.length+' questions de toutes les matières que tu as étudiées, surtout les leçons en rouge 🔴 et les questions ratées. À la fin, ton résultat par matière ; les erreurs reviennent en révision demain.')+'</p>';
    if(st.done)h+='<p class="small">✅ '+T2('خلصتو هالأسبوع ('+st.res.score+'/'+st.res.total+'). فيك تعيدو، بس الجديد بيجهز يوم الاثنين.','Fait cette semaine ('+st.res.score+'/'+st.res.total+'). Tu peux le refaire ; le nouveau sera prêt lundi.')+'</p>';
    h+='<label class="wxtime"><input type="checkbox" id="wxt"> ⏱️ '+T2('مع وقت ('+RT.WMIN+' دقيقة)','Chronométré ('+RT.WMIN+' min)')+'</label><p><button class="btn pri" id="wxgo" type="button">▶️ '+T2('ابدأ الامتحان','Commencer l\'examen')+'</button></p></div>';
    root.innerHTML=h;
    $('#wxgo').addEventListener('click',function(){start('mixed',0,true,'',{timed:$('#wxt').checked});});
    if(scroll)root.scrollIntoView({block:'start'});
  }
  function tick(){var s=state;if(!s||!s.timed){clearInterval(tmr);return;}var left=Math.max(0,Math.round((s.timed-Date.now())/1000)),el=root.querySelector('.wxclk');if(el){el.textContent='⏱️ '+Math.floor(left/60)+':'+('0'+left%60).slice(-2);el.classList.toggle('low',left<=60);}if(left<=0){clearInterval(tmr);s.timeUp=true;done();}}
  function isMulti(q){return !!(q&&(Array.isArray(q.a)||q.multi));}
  function ansArr(q){return Array.isArray(q.a)?q.a.slice().sort(function(a,b){return a-b;}):[q.a];}
  function isOkPick(q,k){if(!isMulti(q))return k===q.a;if(!Array.isArray(k))return false;var a=ansArr(q);if(k.length!==a.length)return false;var ks=k.slice().sort(function(x,y){return x-y;});for(var i=0;i<a.length;i++)if(ks[i]!==a[i])return false;return true;}
  function ansLetters(q){return ansArr(q).map(function(i){return L[i];}).join(' + ');}
  function sess(n){var N=window.Nursin,qids=lastQ;n=+n||0;return N&&N.startQuizSession&&n>=1&&n<=30&&Array.isArray(qids)&&qids.length===n?N.startQuizSession(n,qids):null;}
  function qidsOf(qs){return qs.map(function(q){return q.id;});}
  function picksOf(s){return s.qs.map(function(q){var p=s.picks?s.picks[q.id]:null;return typeof p==='number'?p:-1;});}
  function applyCards(s,cards){
    if(!s||!Array.isArray(cards)||!cards.length)return false;
    var by={},changed=false;cards.forEach(function(c){if(c&&c.id)by[c.id]=c;});
    s.qs.forEach(function(q){
      var c=by[q.id];if(!c||!c.q||!c.o)return;
      if(q._busy||q.a!=null)return;
      if(!q.q&&c.q){q.q=c.q;changed=true;}
      if((!q.o||!q.o.length)&&c.o){q.o=c.o.slice();changed=true;}
      if(c.t&&!q.t)q.t=c.t;if(c.l!=null&&q.l==null)q.l=c.l;if(c.ls&&!q.ls)q.ls=c.ls;if(c.fr&&!q.fr)q.fr=c.fr;if(c._k&&!q._k)q._k=c._k;
    });
    return changed;
  }
  function bindSess(s){
    var p=s&&s.sessP;if(!p||typeof p.then!=='function')return;
    p.then(function(r){
      if(!r||typeof r!=='object')return;
      s.sessP=Promise.resolve(r);
      if(state!==s||!Array.isArray(r.qs))return;
      if(applyCards(s,r.qs))render();
    },function(){});
  }
  function ansFull(q){return ansArr(q).map(function(i){return L[i]+') '+(q.o[i]||'');}).join(' · ');}
  function msCss(){if(document.getElementById('qmscss'))return;var s=document.createElement('style');s.id='qmscss';s.textContent='.opt.msel{border-color:#0f766e!important;background:rgba(15,118,110,.14)!important;box-shadow:0 0 0 2px rgba(15,118,110,.22)}.msbadge{display:inline-block;margin:0 0 8px;padding:4px 10px;border-radius:999px;background:rgba(15,118,110,.12);color:#0f766e;font-size:12.5px;font-weight:700}.mscheck{margin-top:10px}.confpre{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:0 0 10px;font-size:12px;color:#64748b}.confpre span{font-weight:700}.cpbtn{border:1px solid rgba(15,118,110,.25);background:transparent;color:inherit;font:inherit;font-size:12px;font-weight:700;border-radius:999px;padding:5px 10px;cursor:pointer}.cpbtn.on{background:#0f766e;color:#fff;border-color:#0f766e}.wrbox{margin:10px 0 0;padding:10px;border-radius:12px;border:1px solid rgba(180,83,9,.3);background:rgba(180,83,9,.06)}.wrbox p{margin:0 0 8px;font-size:13px;font-weight:700}.wrb{display:flex;flex-wrap:wrap;gap:6px}.wrb button{border:1px solid rgba(180,83,9,.35);background:transparent;color:inherit;font:inherit;font-size:12.5px;font-weight:700;border-radius:10px;padding:6px 10px;cursor:pointer}.wrb button.on{background:#b45309;color:#fff;border-color:#b45309}.wrfix{margin-top:8px;font-size:12.5px;line-height:1.7}.wrfix p{margin:0 0 4px;font-weight:600}.leechq{margin:10px 0 0;padding:10px;border-radius:12px;border:1px solid rgba(124,58,237,.35);background:rgba(124,58,237,.07)}.leechq p{margin:0 0 8px;font-size:13px}.leechq .btn.sm{font-size:12px;padding:5px 9px}.midtm li.slow{color:#b91c1c;font-weight:800}.midtm{font-size:12.5px;line-height:1.8}'; (document.head||document.documentElement).appendChild(s);}
  function upgradeMulti(qs){
    var out=[],byT={},allBank=(window.QUIZ||[]);
    qs.forEach(function(q){
      if(!q||!q.o)return;
      if(q.a==null){out.push(q);return;}
      var ans=Array.isArray(q.a)?'':String(q.o[q.a]||'');
      if(!Array.isArray(q.a)&&/^(كل|جميع)\s+ما\s+سبق|كلها\s+صحيحة|جميعها/i.test(ans.trim())&&q.o.length>=3){
        var real=q.o.filter(function(_,idx){return idx!==q.a;});
        var dist=allBank.filter(function(z){return z&&z.t!==q.t&&z.o&&z.o[z.a]&&z.o[z.a].length>=12&&z.o[z.a].length<=95;});
        if(dist.length){
          var dTxt=dist[Math.floor(Math.random()*dist.length)].o[dist[0].a];
          var dPick=dist[Math.floor(Math.random()*dist.length)]; dTxt=dPick.o[dPick.a];
          var opts=real.concat([dTxt]),idxs=opts.map(function(_,i){return i;});
          shuffle(idxs);
          var newO=idxs.map(function(i){return opts[i];}),newA=[];
          idxs.forEach(function(orig,ni){if(orig<real.length)newA.push(ni);});
          newA.sort(function(a,b){return a-b;});
          var c=Object.assign({},q,{o:newO,a:newA,multi:1});
          out.push(c); return;
        }
      }
      out.push(q);
      if(!Array.isArray(q.a)&&q.o[q.a]&&q.o[q.a].length>=12&&q.o[q.a].length<=95){(byT[q.t]=byT[q.t]||[]).push(q);}
    });
    if(out.length>=4){
      var added=0,tKeys=Object.keys(byT);
      shuffle(tKeys);
      for(var ti=0;ti<tKeys.length&&added<2;ti++){
        var tk=tKeys[ti],arr=byT[tk];
        if(arr.length<2)continue;
        var q1=arr[0],q2=arr[1],a1=q1.o[q1.a],a2=q2.o[q2.a];
        if(a1===a2)continue;
        var dPool=allBank.filter(function(z){return z&&z.t!==tk&&z.o&&!Array.isArray(z.a)&&z.o[z.a]&&z.o[z.a].length>=12&&z.o[z.a].length<=95&&z.o[z.a]!==a1&&z.o[z.a]!==a2;});
        if(dPool.length<2)continue;
        shuffle(dPool);
        var d1=dPool[0].o[dPool[0].a],d2=dPool[1].o[dPool[1].a];
        if(d1===d2)continue;
        var items=[{t:a1,ok:1},{t:a2,ok:1},{t:d1,ok:0},{t:d2,ok:0}];
        shuffle(items);
        var newO=items.map(function(x){return x.t;}),newA=[];
        items.forEach(function(x,ni){if(x.ok)newA.push(ni);});
        var tName=(QTOP[tk]||QS[tk]||tk);
        var mq={id:'ms_'+tk+'_'+q1.id+'_'+q2.id,t:tk,l:q1.l||'',multi:1,q:'☑️ اختار كل الإجابات الصحيحة المتعلقة بـ «'+tName+'» (أكثر من خيار صح):',o:newO,a:newA,x:(q1.x||a1)+' · '+(q2.x||a2)};
        var insAt=Math.min(out.length,2+added*3);
        out.splice(insAt,0,mq);
        added++;
      }
    }
    return out;
  }
  function start(sel,n,scroll,les,force){
    clearInterval(tmr);adsOff(sel==='mixed');
    if((sel==='review'||sel==='reviewmore')&&S&&S.needsCases&&S.needsCases()&&window.NursinMid&&!start.lc){start.lc=1;root.innerHTML='<div class="qcard"><p>⏳</p></div>';return window.NursinMid.loadCases().then(function(){start(sel,n,scroll,les,force);});}   // 🩺 case questions in today's review
    if(sel==='mixed'&&!force)return mixedIntro(scroll);
    if(les&&!QGROUPS[sel])les='';
    var qs=pool(sel,les);
    if(sel==='review'&&L2&&L2.confErrIds){var ciIds=L2.confErrIds().slice(0,2),ciIn={};qs.forEach(function(q){ciIn[q.id]=1;});ciIds.forEach(function(id){if(ciIn[id])return;for(var z=0;z<QUIZ.length;z++)if(QUIZ[z].id===id){ciIn[id]=1;qs.push(QUIZ[z]);break;}});}
    if(qs.length<3&&isLesson(sel,les)&&!(force&&qs.length))return few(sel,les,qs,scroll);
    if(!qs.length){if(sel==='weak')return emptyWeak(scroll);if(sel==='review'||sel==='reviewmore')return emptyReview(scroll);if(sel==='mixed')return mixedIntro(scroll);qs=QUIZ.slice();sel='all';les='';}
    if(sel!=='mixed')qs=shuffle(qs.slice());if(n&&n<qs.length)qs=qs.slice(0,n);
    if(window.NursinVar)qs=NursinVar.varyAll(qs);
    if(sel!=='challenge'&&sel!=='exam')qs=upgradeMulti(qs);   // 🔀 29y: a question seen before comes back in another shape (assets/qvary.js)
    lastQ=qidsOf(qs);
    state={sel:sel,les:les||'',qs:qs,i:0,score:0,wrong:[],grad:0,times:{},qT0:Date.now(),confPick:null,sessP:sel==='challenge'||sel==='exam'?null:sess(qs.length)};
    if(sel==='mixed'){state.by={};state.timed=force&&force.timed?Date.now()+RT.WMIN*60000:0;}
    bindSess(state);
    chips(les?'':sel);
    var Nt=window.Nursin;if(Nt&&Nt.track)Nt.track('quiz_start',{set:String(sel||'all').slice(0,24),count:qs.length});
    render();
    if(scroll)root.scrollIntoView({block:'start'});
  }
  function label(sel){var les=state&&state.les;return sel==='challenge'||sel==='exam'?(state&&state.clabel||'⚔️ تحدّي'):sel==='all'?'كل الأسئلة':sel==='conferr'?'🎯 أخطاء الثقة':sel==='weak'?'كويز من أخطائك 🎯':sel==='weeklywrong'?'🎯 أخطائي بالدورة الأسبوعية':sel==='review'?T2('🔁 التكرار المتباعد · مراجعة اليوم','🔁 Révision espacée du jour'):sel==='reviewmore'?T2('🔁 مراجعة إضافية','🔁 Révision en plus'):sel==='note'?'📒 سؤال من ملاحظاتي':sel==='mixed'?'📝 '+T2('الامتحان الأسبوعي المختلط','Examen mixte de la semaine'):sel==='link'?T2('🔗 اربط: درس قديم مع جديد','🔗 Relier : ancienne et nouvelle leçon'):sel==='mid'?'🎯 '+T2('امتحان الفصل: ','Examen : ')+(window.NursinMid&&state?NursinMid.subjName(state.subj):''):sel==='cq'?(state&&state.clabel||'📝 كويز الصف'):les?'درس: '+lessonName(sel,les):QGROUPS[sel]&&QS[sel]?'كل مادة '+QS[sel]:QTOP[sel]&&!QGROUPS[sel]?'درس: '+QTOP[sel]:(QTOP[sel]||sel);}
  function render(){
    msCss();
    var s=state,q=s.qs[s.i],multi=isMulti(q),picked=[];
    s.qT0=Date.now();s.confPick=null;
    var confPre=(!s.exam&&!s.challenge&&!s.cq&&!s.mid&&!s.timed)?'<div class="confpre"><span>🎯 شو مدى ثقتك بهالجواب؟</span><button type="button" class="cpbtn" data-cp="sure">😎 متأكد</button><button type="button" class="cpbtn" data-cp="unsure">🤔 مش متأكد</button></div>':'';
    var h='<div class="qbar"><span>'+esc(label(s.sel))+'</span><span>'+(s.timed?'<b class="wxclk"></b> · ':'')+'سؤال '+(s.i+1)+' من '+s.qs.length+' · ✅ '+s.score+'</span></div><div class="prog"><i style="width:'+(100*s.i/s.qs.length)+'%"></i></div>';
    h+='<div class="qcard" data-qid="'+q.id+'"><span class="qtopic">'+(q._l?midLn(q._l):(QTOP[q.t]||q.t))+'</span>'+(window.NursinAD?NursinAD.badge(q):'')+(q.ls&&window.NursinX?NursinX.linkLine(q):'')+(multi?'<p class="msbadge">☑️ اختار كل الإجابات الصح (أكثر من خيار) لتكون إجابتك كاملة</p>':'')+'<p class="qq">'+q.q+'</p>'+confPre;
    q.o.forEach(function(o,k){h+='<button class="opt" data-k="'+k+'"><span class="l" dir="ltr">'+L[k]+'</span><span>'+o+'</span></button>';});
    if(multi)h+='<p class="mscheck"><button class="btn pri" id="qmsub" type="button" disabled>✅ تأكيد الإجابة</button></p>';
    h+=p50(s)+'<div id="fb" aria-live="polite"></div><div class="qnav"><span></span><button class="btn pri" id="next" hidden>التالي ←</button></div></div>';
    root.innerHTML=h;
    root.querySelectorAll('.cpbtn').forEach(function(b){b.addEventListener('click',function(){s.confPick=b.getAttribute('data-cp');root.querySelectorAll('.cpbtn').forEach(function(x){x.classList.toggle('on',x===b);});});});
    if(multi){
      var sb=$('#qmsub');
      root.querySelectorAll('.opt').forEach(function(b){
        b.addEventListener('click',function(){
          if(b.disabled)return;
          var kk=+b.dataset.k,ix=picked.indexOf(kk);
          if(ix>-1){picked.splice(ix,1);b.classList.remove('msel');}
          else{picked.push(kk);b.classList.add('msel');}
          if(sb)sb.disabled=!picked.length;
        });
      });
      if(sb)sb.addEventListener('click',function(){if(!picked.length)return;sb.disabled=true;answer(picked.slice().sort(function(a,b){return a-b;}));});
    }else{
      root.querySelectorAll('.opt').forEach(function(b){b.addEventListener('click',function(){answer(+b.dataset.k);});});
    }
    if(s.timed){clearInterval(tmr);tmr=setInterval(tick,1000);tick();}
    var pb=$('#p50');if(pb)pb.addEventListener('click',use50);
    $('#next').addEventListener('click',function(){s.i++;if(s.i<s.qs.length)render();else done();});
    askUp(s,q);
  }
  // ✂️ 50/50 power-up (signed-in only, once per quiz; never in exams or challenges)
  function p50(s){
    var N=window.Nursin;if(!N||!N.me||!N.use5050)return '';
    if(s.exam||s.challenge||s.cq||s.mid)return '<p class="p50row"><button class="btn p50" type="button" disabled>✂️ 50/50</button> <small>مش مسموح '+(s.exam||s.mid?'بالامتحان':s.cq?'بكويز الصف':'بالتحدّي')+'</small></p>';
    if(s.used50)return '<p class="p50row"><button class="btn p50" type="button" disabled>✂️ 50/50</button> <small>استعملتو بهالكويز</small></p>';
    var n=N.puAvail(N.me);
    if(n>0)return '<p class="p50row"><button class="btn p50" id="p50" type="button">✂️ احذف جواب غلط <b>('+n+')</b></button></p>';
    return '<p class="p50row"><button class="btn p50" id="p50" type="button"'+((N.me.points|0)<N.PU_PRICE?' disabled':'')+'>✂️ اشتري 50/50 بـ '+N.PU_PRICE+' نقطة</button></p>';
  }
  function use50(){
    var s=state,N=window.Nursin,b=$('#p50');if(!s||s.used50||!b||!N||!N.use5050)return;
    if(!N.puAvail(N.me)&&!confirm('بدّك تشتري حذف جواب بـ '+N.PU_PRICE+' نقطة؟'))return;
    b.disabled=true;var i0=s.i;s.busy50=true;var q0=s.qs[i0];
    N.use5050(q0&&q0.id).then(function(r){
      s.busy50=false;
      if(state!==s||s.i!==i0)return;
      var row=root.querySelector('.p50row');
      if(!r||!r.ok){if(row)row.innerHTML='<small>⚠️ '+esc(String((r&&r.msg)||'ما زبط، جرّب كمان مرّة'))+'</small>';return;}
      s.used50=true;var q=s.qs[s.i],wr=Array.isArray(r.cut)?r.cut.slice():[];
      if(!wr.length){var aa=ansArr(q);q.o.forEach(function(o,k){if(aa.indexOf(k)<0)wr.push(k);});}
      shuffle(wr);wr.slice(0,q.o.length>=4?2:1).forEach(function(k){var o=root.querySelector('.opt[data-k="'+k+'"]');if(o){o.disabled=true;o.classList.add('gone');}});
      if(row)row.innerHTML='<small>✂️ انحذف '+(q.o.length>=4?'جوابين غلط':'جواب غلط')+(r.left!=null?' · باقيلك '+r.left:'')+'</small>';
    });
  }
  function answer(k){
    var s=state;if(!s)return;
    if(s.qT0){s.lastMs=Math.max(0,Math.min(600000,Date.now()-s.qT0));s.qT0=0;}
    var q=s.qs[s.i],multi=isMulti(q),ka=Array.isArray(k)?k:[k];
    if(!q||q._busy)return;
    if(root.querySelector('.opt[disabled]:not(.gone)'))return;
    q._busy=true;
    root.querySelectorAll('.opt').forEach(function(b){b.disabled=true;});
    var pk=multi?-1:(typeof k==='number'&&isFinite(k)?Math.floor(k):-1);
    var N=window.Nursin;
    var chk=(N&&N.checkAnswer)?N.checkAnswer(q.id,pk):Promise.reject({ar:'ما قدرنا نتحقّق من الجواب هلّق. جرّب كمان مرّة.'});
    chk.then(function(r){
      q._busy=false;
      if(state!==s||s.qs[s.i]!==q)return;
      if(!r||typeof r!=='object'){failCheck({});return;}
      if(r.a!=null&&(!multi||Array.isArray(r.a)))q.a=r.a;
      if(typeof r.x==='string')q.x=r.x;
      if(r.why!=null)q.why=r.why;
      var ok=multi?isOkPick(q,k):!!r.right;
      finishAnswer(s,q,k,ok,multi,ka);
    },function(err){
      q._busy=false;
      if(state!==s||s.qs[s.i]!==q)return;
      failCheck(err);
    });
    function failCheck(err){
      var fb=$('#fb');
      if(fb)fb.innerHTML='<p style="margin:0;padding:6px 9px;border-radius:9px;background:rgba(220,38,38,.1);border:1px solid rgba(220,38,38,.35);font-size:13px;font-weight:700">⚠️ '+esc(String((err&&err.ar)||'ما قدرنا نتحقّق من الجواب هلّق. جرّب كمان مرّة.'))+'</p>';
      root.querySelectorAll('.opt[disabled]:not(.gone)').forEach(function(b){b.disabled=false;});
      var sb=$('#qmsub');if(sb)sb.disabled=false;
    }
  }
  function finishAnswer(s,q,k,ok,multi,ka){
    var aa=ansArr(q);
    var pr=root.querySelector('.p50row');if(pr)pr.remove();
    var sb=$('#qmsub');if(sb)sb.remove();
    root.querySelectorAll('.opt').forEach(function(b){var kk=+b.dataset.k;b.disabled=true;b.classList.remove('msel');if(aa.indexOf(kk)>-1)b.classList.add('ok');else if(ka.indexOf(kk)>-1)b.classList.add('bad');});
    if(ok){s.score++;if(s.sel==='weeklywrong')weeklyWrongDone(q.id);}else s.wrong.push(q);(s.picks||(s.picks={}))[q.id]=k;
    if(window.NursinAD&&!s.exam&&!s.mid&&!s.timed&&!s.challenge&&!s.cq){try{var adT=NursinAD.step(s.ad||(s.ad={}),q,ok);NursinAD.reorder(s.qs,s.i+1,null,null,adT);}catch(e){}}   // 🎚️ 29v adaptive: 2 right → harder next, wrong → easier / same lesson (assets/ready.js)
    if(q.t==='ecg'||q.t==='arythmies'){s.eN=(s.eN|0)+1;if(ok)s.eOk=(s.eOk|0)+1;}   // for the «ملك الـ ECG» badge
    var rec=W?W.record(q,ok):null;if(rec==='graduated')s.grad++;
    var sres=S&&S.answer?S.answer(q,ok):null;   // 🔁 التكرار المتباعد v2 (Nov 3): EVERY answer enters, right or wrong (bank, 🔗, ✍️, 🩺 ids)
    var qms=(s.times&&s.times[q.id])||s.lastMs||0;s.times=s.times||{};s.times[q.id]=qms;if(L2&&qms){try{L2.ms(qms);}catch(e){}}
    if(L2&&s.confPick&&!s.exam&&!s.challenge&&!s.cq&&!s.timed){try{L2.cal(s.confPick,ok,q.id);}catch(e){}}
    if(L2&&ok){try{L2.fix(q.id);}catch(e){}}
    var cf=ok&&S&&S.confRow&&RT&&RT.confOn(s)&&!s.timed;   // 🎯 «✅ كنت متأكد / 🤔 حزرت» after a RIGHT answer; never in timed / scored modes (recorded as a normal right answer)
    if(s.mid&&q._l){var lb=s.byL[q._l]||(s.byL[q._l]=[0,0]);lb[1]++;if(ok)lb[0]++;}   // 🎯 امتحان الفصل: per lesson
    if(s.by&&RT){var lid=window.NursinRet&&window.NursinRet.ofQ?window.NursinRet.ofQ(q):null,lx=null;(window.NLESSONS&&NLESSONS.list||[]).forEach(function(x){if(x.s+':'+(x.l||x.t)===lid)lx=x;});var sk=lx?RT.groupOf(lx.s):q.t;var bb=s.by[sk]||(s.by[sk]=[0,0]);bb[1]++;if(ok)bb[0]++;}
    try{document.dispatchEvent(new CustomEvent('nursin:answer',{detail:{qid:q.id,ok:ok,set:s.sel}}));}catch(e){}   // ⚠️ class + site counters (assets/qstats.js)
    refresh();
    var O=window.Osman,om=O?(ok?O.right():O.wrong()):'';   // 👨‍🏫 الأستاذ عثمان (assets/osman.js)
    $('#fb').innerHTML=(!ok&&!s.exam&&!s.challenge&&!s.cq?'<p style="margin:0 0 6px;padding:6px 9px;border-radius:9px;background:rgba(220,38,38,.1);border:1px solid rgba(220,38,38,.35);font-size:13px;font-weight:700">🔒 قفل الإتقان: انضاف هالغلط لتعيدو بآخر الكويز وتثبّتو.</p>':'')+'<div class="expl'+(ok?'':' w')+'">'+(ok?(multi?'✅ <b>صح! إجابة كاملة.</b> ':'✅ <b>صح!</b> '):(multi&&ka.every(function(x){return aa.indexOf(x)>-1;})?'⚠️ <b>إجابتك ناقصة! الجواب الكامل الصح: '+ansLetters(q)+'</b> — ':'❌ <b>الجواب الصح: '+ansLetters(q)+'</b> — '))+(q.ls?'<span class="xlx">'+T2('🔗 الرابط: ','🔗 Le lien : ')+'</span>':'')+q.x+'</div>'+om+(rec==='added'?'<p class="small wtag">🎯 انضاف لنقاط ضعفك</p>':rec==='graduated'?'<p class="small wtag">🎉 طلع من نقاط ضعفك (صح مرّتين ورا بعض)</p>':'')+
      (S&&sres&&S.tagHtml?S.tagHtml(sres):'');
    if(!ok&&window.NursinWX){var ex0=$('#fb .expl');if(ex0)ex0.insertAdjacentHTML('afterend',NursinWX.html(q,k,{skip:s.qs.map(function(z){return z.id;})}));}   // ❌ «ليش غلط؟» + 📖 + 🔁 (assets/wrongx.js)
    var wxAll0=(window.NursinWX&&NursinWX.allHtml)?NursinWX.allHtml(q):'';if(wxAll0){var wxb0=$('#fb .wxb');if(wxb0)wxb0.insertAdjacentHTML('afterend',wxAll0);else{var fbX=$('#fb');if(fbX)fbX.insertAdjacentHTML('beforeend',wxAll0);}}   // ❌ ليش كل خيار غلط؟ after answering (right or wrong)
    if(!ok&&!s.exam&&!s.challenge&&!s.cq&&!s.timed){var fbW=$('#fb');if(fbW){fbW.insertAdjacentHTML('beforeend',wrHtml());var wbox=fbW.querySelector('[data-wrbox]');if(wbox)wbox.addEventListener('click',function(e){var bt=e.target.closest?e.target.closest('[data-wr]'):null;if(bt)applyWhy(wbox,bt,q,k,multi,aa);});}}
    if(!ok&&sres&&sres.leech){var fbL=$('#fb');if(fbL){fbL.insertAdjacentHTML('beforeend',leechHtml(sres,q));leechBind(fbL,q);}}
    var whyOn=false;
    // ❓ «ليش؟» — only after a right answer, never in timed/scored modes; nothing at all when the question has no why-question
    function showWhy(guessed){
      if(whyOn)return;var y=ok&&RT&&RT.confOn(s)&&!s.timed?RT.whyFor(q,guessed):null;if(!y)return;whyOn=true;
      var wb=document.createElement('div');wb.className='whyq';wb.innerHTML='<p class="whyqq">❓ '+y.q+'</p>'+y.o.map(function(o,j){return '<button class="opt" type="button" data-w="'+j+'"><span class="l" dir="ltr">'+L[j]+'</span><span>'+o+'</span></button>';}).join('')+'<p class="small whyr" aria-live="polite"></p>';
      var at=$('#fb .askslot')||null;if(at)$('#fb').insertBefore(wb,at);else $('#fb').appendChild(wb);
      wb.addEventListener('click',function(e){var b=e.target.closest('.opt');if(!b||b.disabled)return;var j=+b.dataset.w;if(y.a!=null)return apply(j,y.a);var N=window.Nursin;if(!N||typeof N.checkAnswer!=='function')return;b.disabled=true;var yid=y.id||('w'+(q&&q.id));N.checkAnswer(yid,j).then(function(r){if(!r)throw 0;apply(j,r.a);},function(){b.disabled=false;var wr=wb.querySelector('.whyr');if(wr)wr.textContent=T2('ما قدرنا نتحقّق هلّق. جرّب كمان مرّة.','Vérification impossible. Réessaie.');});function apply(j,ans){var good=j===ans;wb.querySelectorAll('.opt').forEach(function(o){var jj=+o.dataset.w;o.disabled=true;if(jj===ans)o.classList.add('ok');else if(jj===j)o.classList.add('bad');});wb.querySelector('.whyr').textContent=good?T2('✅ بالظبط، هيدا السبب.','✅ Exactement, c\'est la raison.'):T2('❌ السبب الصح هوّي ('+L[ans]+'). رجاع اقرا الشرح فوق.','❌ La bonne raison est ('+L[ans]+'). Relis l\'explication au-dessus.');}});
    }
    if(cf){var cr=S.confRow(q,{onPick:function(kind){if(kind!=='guess')return;if(W)W.record(q,false);var n=document.createElement('p');n.className='small wtag cfnote';n.textContent=T2('🤔 حزّرتها؟ انضافت كمان لنقاط ضعفك لحتى تثبت.','🤔 Devinée ? Elle va aussi dans tes points faibles pour bien la fixer.');var c2=$('#fb .srcfok');if(c2&&c2.parentNode)c2.parentNode.insertBefore(n,c2.nextSibling);showWhy(true);}});
      if(cr){var ex=$('#fb .srtag')||$('#fb .expl');ex.parentNode.insertBefore(cr,ex.nextSibling);}}
    showWhy(false);
    askUp(s,q,k);
    var nx=$('#next');nx.hidden=false;nx.textContent=s.i+1<s.qs.length?'التالي ←':'شوف النتيجة 🏁';nx.focus();
  }
  // 🧠 «شو سبب الغلط؟» + «سؤال عنيد» (Dec 30 2026, phase 2): 4 reasons → the right intervention; local only (assets/whycal.js)
  function lessonHref(q){var page=W?W.page(q.t):(QGROUPS.neuro.indexOf(q.t)>=0?'neuro.html':q.t==='henderson'?'henderson.html':q.t==='law'?'law.html':q.t==='mgmt'?'mgmt.html':q.t==='quality'?'quality.html':q.t==='pharma'?'pharma.html':q.t==='rea'?'rea.html':q.t==='geri'?'geri.html':q.t==='comm'?'community.html':q.t==='prev'?'preventive.html':q.t==='hemato'?'hemato.html':q.t==='medsurg'?'medsurg.html':'cardio.html');return (q.ls&&window.NursinX?NursinX.hrefOf(q):page+'#'+q.t);}
  function wrHtml(){return '<div class="wrbox" data-wrbox><p>❓ '+T2('شو سبب الغلط؟','Pourquoi cette erreur ?')+'</p><div class="wrb"><button type="button" data-wr="no">😕 '+T2('ما فهمت','Pas compris')+'</button><button type="button" data-wr="forgot">🤔 '+T2('نسيت','Oublié')+'</button><button type="button" data-wr="confused">🔀 '+T2('خلطت بين خيارين','Deux options confondues')+'</button><button type="button" data-wr="read">👀 '+T2('قرأت السؤال غلط','Mal lu la question')+'</button></div><div class="wrfix" aria-live="polite"></div></div>';}
  function applyWhy(wbox,btn,q,k,multi,aa){
    var r=btn.getAttribute('data-wr');if(!r)return;
    if(L2&&L2.why){try{L2.why(q.id,r);}catch(e){}}
    wbox.querySelectorAll('[data-wr]').forEach(function(x){x.classList.toggle('on',x===btn);});
    var box=wbox.querySelector('.wrfix');if(!box)return;
    var href=lessonHref(q),hx=String(q.x||'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
    if(r==='no')box.innerHTML='<p>📖 '+T2('افتح فقرة الدرس واقرا الشرح بتركيز، وبعدين ارجع جرّب السؤال:','Ouvre la leçon et relis, puis reviens :')+' <a href="'+href+'">'+T2('اقرا الدرس ←','Lire la leçon →')+'</a></p>'+(hx?'<p class="small">💡 '+esc(hx.slice(0,220))+'</p>':'');
    else if(r==='forgot')box.innerHTML='<p>🔁 '+T2('تمام — انحفظت بمراجعة بكرا (التكرار المتباعد). قبل ما تشوف الجواب المرّة الجاية جرّب تتذكّرها لحالك.','Noté : elle revient demain en révision espacée. Essaie de te rappeler avant de voir la réponse.')+'</p>';
    else if(r==='confused'){var pickTxt=(!multi&&typeof k==='number'&&q.o&&q.o[k]!=null)?q.o[k]:null,rightTxt=(q.o&&q.o[aa[0]])||'';box.innerHTML=pickTxt?'<p>🔀 <b>'+T2('الفرق بين الخيارين:','La différence :')+'</b></p><p>❌ '+esc(pickTxt)+'</p><p>✅ '+esc(rightTxt)+'</p>'+(hx?'<p class="small">💡 '+esc(hx.slice(0,220))+'</p>':''):'<p>🔀 '+T2('قارن الخيارات:','Compare :')+' ✅ '+esc(rightTxt)+'</p>';}
    else box.innerHTML='<p>👀 '+T2('نصيحة قراءة: اقرا السؤال مرّتين وحدّد الكلمات المفتاحية (مش / إلا / الأول / الأخير) قبل ما تختار.','Astuce : lis deux fois et repère les mots-clés (sauf / premier / dernier).')+'</p>';
  }
  function leechHtml(res,q){return '<div class="leechq"><p>🧩 <b>'+T2('سؤال عنيد','Question tenace')+'</b> — '+T2('غلطت فيه '+(res.lc||4)+' مرّات. خلّينا نغيّر الطريقة:','raté '+(res.lc||4)+' fois. Change de méthode :')+'</p><p><button class="btn sm" type="button" data-leech="var">🔄 '+T2('عرض/سؤال أبسط','Version plus simple')+'</button> <a class="btn sm" href="'+lessonHref(q)+'">📖 '+T2('افتح الشرح','Ouvre la leçon')+'</a> <button class="btn sm" type="button" data-leech="ask">🧑‍🏫 '+T2('اطلب شرح','Demander une explication')+'</button></p><div class="leechout small" aria-live="polite"></div></div>';}
  function simplerQ(q){var v=null;try{if(window.NursinVar&&NursinVar.vary)v=NursinVar.vary(q);}catch(e){}if(!v||v===q||!v.o){v={};for(var kk in q)v[kk]=q[kk];}if(!Array.isArray(v.a)&&v.o&&v.o.length>=4&&typeof v.a==='number'){var rm=-1;for(var i=0;i<v.o.length;i++){if(i!==v.a){rm=i;break;}}if(rm>=0){var o2=[],a2=0;for(var j=0;j<v.o.length;j++){if(j===rm)continue;if(j===v.a)a2=o2.length;o2.push(v.o[j]);}v.o=o2;v.a=a2;v.x='💡 '+String(v.x||q.x||'')+' · (خيار أقل، نفس الفكرة)';}}return v;}
  function leechBind(el,q){var card=el.querySelector('.leechq');if(!card)return;card.addEventListener('click',function(e){var b=e.target.closest?e.target.closest('[data-leech]'):null;if(!b)return;var what=b.getAttribute('data-leech'),out=card.querySelector('.leechout');if(what==='var'){var vq=simplerQ(q);lastQ=[vq.id];state={sel:'note',les:'',qs:[vq],i:0,score:0,wrong:[],grad:0,times:{},qT0:Date.now(),confPick:null,sessP:null};chips('');render();root.scrollIntoView({block:'start'});return;}var tx=String(q.x||'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();out.innerHTML='<p>💡 '+esc(tx.slice(0,300)||T2('ركّز على الفكرة الأساسية وارجع اقرا الفقرة.','Relis le paragraphe.'))+'</p><p><a href="'+lessonHref(q)+'">'+T2('اقرا الشرح كامل ←','Lire la leçon complète →')+'</a></p>';});}
  // 📤 share the result + 🔥 streak with your referral code (?ref=CODE)
  function shareText(sc,tot,pct,label){
    var N=window.Nursin,st=N&&N.me&&N.streakNow?N.streakNow(N.me):0,code=N&&N.me&&N.me.friendCode?N.normCode(N.me.friendCode):'';
    var t='📝 نتيجتي على Nursin'+(label?' · '+label:'')+': '+sc+'/'+tot+' ('+pct+'%)';
    if(st)t+=' · 🔥 سلسلة '+st+' يوم';
    return t+'\nhttps://nursin.store/quiz.html'+(code?'?ref='+code:'');
  }
  function shareBox(sc,tot,pct,label){
    var txt=shareText(sc,tot,pct,label);
    return '<p class="qshare"><button class="btn" type="button" data-qshare="'+encodeURIComponent(txt)+'">📤 شارك نتيجتك</button> <a class="btn wa" data-qshare-wa="1" target="_blank" rel="noopener" href="https://wa.me/?text='+encodeURIComponent(txt)+'">🟢 واتساب</a></p>';
  }
  function copyTxt(t){
    if(navigator.clipboard&&navigator.clipboard.writeText){try{return navigator.clipboard.writeText(t).catch(function(){});}catch(e){}}
    try{var a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();document.execCommand('copy');a.remove();}catch(e){}
    return Promise.resolve();
  }
  function doShare(b){
    var txt=decodeURIComponent(b.getAttribute('data-qshare')||''),N=window.Nursin;
    function fallback(){copyTxt(txt);b.textContent='✅ انتسخ الرابط';if(N&&N.track)N.track('share',{method:'clipboard',surface:'quiz_result'});setTimeout(function(){b.textContent='📤 شارك نتيجتك';},1800);}
    if(navigator.share&&navigator.share){try{navigator.share({title:'Nursin',text:txt}).then(function(){if(N&&N.track)N.track('share',{method:'native',surface:'quiz_result'});},function(e){if(e&&e.name==='AbortError')return;fallback();});return;}catch(e){}}
    fallback();
  }
  // 📝 the mixed exam's result: per مادة, saved for the week (assets/retain.js), mistakes already sent to tomorrow's review; no ad here
  function mixedDone(s,pct){
    var ans=0;Object.keys(s.by||{}).forEach(function(k){ans+=s.by[k][1];});
    try{RT.wsave({score:s.score,total:s.qs.length,by:s.by||{},timed:!!s.timed});}catch(e){}
    try{document.dispatchEvent(new CustomEvent('nursin:quizdone',{detail:{score:s.score,total:s.qs.length,pct:pct,sel:s.sel}}));}catch(e){}
    var h='<div class="qcard score wxres"><p>📝 '+T2('نتيجة الامتحان الأسبوعي','Résultat de l\'examen de la semaine')+': <b>'+s.score+' / '+s.qs.length+'</b> ('+pct+'%)</p><p>'+(pct>=85?T2('ممتاز 🔥','Excellent 🔥'):pct>=60?T2('منيح 👍 راجع الغلطات تحت','Bien 👍 revois les erreurs ci-dessous'):T2('لازم مراجعة 💪 ركّز عالمواد الحمرا تحت','Il faut réviser 💪 concentre-toi sur les matières en rouge ci-dessous'))+'</p>'+shareBox(s.score,s.qs.length,pct,'')+
      (s.timeUp&&ans<s.qs.length?'<p class="small">⏱️ '+T2('خلص الوقت: ما لحقت '+(s.qs.length-ans)+' سؤال.','Temps écoulé : '+(s.qs.length-ans)+' question(s) sans réponse.')+'</p>':'')+
      '<h3>'+T2('نتيجتك بكل مادة','Ton résultat par matière')+'</h3>'+RT.bySubjHtml(s.by)+
      (s.wrong.length?'<p class="small">🔁 '+T2('الأسئلة اللي غلطت فيها ('+s.wrong.length+') رجعت لـ «مراجعة اليوم» بكرا ولنقاط ضعفك.','Les questions ratées ('+s.wrong.length+') reviennent demain dans « Révision du jour » et dans tes points faibles.')+'</p>':'')+
      '<p><a class="btn pri" href="hifzi.html">🗺️ '+T2('حفظي','Ma mémoire')+'</a> <a class="btn" href="quiz.html?t=review">🔁 '+T2('مراجعة اليوم','Révision du jour')+'</a></p></div>';
    if(s.wrong.length){h+='<h2>'+T2('راجع هودي:','Revois celles-ci :')+'</h2>';s.wrong.forEach(function(q){var page=W?W.page(q.t):'cardio.html';h+='<div class="qcard" data-qid="'+q.id+'"><span class="qtopic">'+(QTOP[q.t]||q.t)+'</span><p class="qq">'+q.q+'</p><div class="expl">✅ <b>'+ansFull(q)+'</b><br>'+q.x+'</div>'+((window.NursinWX&&NursinWX.allHtml)?NursinWX.allHtml(q):'')+'<p><a href="'+(q.ls&&window.NursinX?NursinX.hrefOf(q):page+'#'+q.t)+'">اقرا الدرس ←</a></p>'+askSlot(s,q)+'</div>';});}
    root.innerHTML=h;adsOff(true);root.scrollIntoView({block:'start'});
    try{document.dispatchEvent(new CustomEvent('nursin:quiz-done',{detail:{score:s.score,total:s.qs.length,wrong:s.qs.length-s.score,set:s.sel,les:null,challenge:null,exam:null,cq:null,ecg:null,sidP:s.sessP||null,qids:qidsOf(s.qs),ans:picksOf(s)}}));}catch(e){}
  }

  /* 🎯 «امتحان الفصل 16/11» (Oct 31 2026, assets/midterm.js): quiz.html?t=mid&s=<subject> — an intro card, then a timed exam (1 min per
     question) from ALL the subject's lessons, balanced per lesson; no 50/50, no «متأكد؟», no «ليش؟». Bank answers go to نقاط ضعفك + مراجعة
     بكرا as usual. The result: score, per-lesson table, «أضعف دروسك» with links, best score saved (assets/midterm.js result()). No ad here. */
  function midLn(id){var M=window.NursinMid,l=M&&M.lessonInfo?M.lessonInfo(id):null;return l?l.n:id;}
  function midIntro(subj,scroll){
    var M=window.NursinMid;state=null;chips('');adsOff(true);
    if(!M||(subj!=='weak'&&!M.lessonsOf(subj).length)){root.innerHTML='<div class="qcard"><p>⚠️ '+T2('ما لقينا هالمادة.','Matière introuvable.')+'</p><p><a class="btn pri" href="midterm.html">🎯 '+T2('امتحان الفصل','Examen de mi-semestre')+'</a></p></div>';return;}
    root.innerHTML='<div class="qcard"><p>⏳ …</p></div>';
    M.loadCases().then(function(){
      var n=+(params().n)||0,qs=M.build(subj,n?{n:n}:null);if(window.NursinVar)qs=NursinVar.varyAll(qs);var b=M.load().best[subj],ls=subj==='weak'?[]:M.lessonsOf(subj),left=subj!=='weak'&&M.daysTo?M.daysTo(subj):M.daysLeft();
      if(!qs.length){root.innerHTML='<div class="qcard"><p>⚠️ '+T2('ما في أسئلة كفاية بعد.','Pas encore assez de questions.')+'</p></div>';return;}
      var h='<div class="qcard midintro"><p class="midk">🎯 '+T2('امتحان الفصل','Examen de mi-semestre')+(M.active()?' · '+(M.examOf&&subj!=='weak'?'📅 '+M.dmOf(M.examOf(subj))+' · ':'')+T2('باقي '+left+' يوم','J-'+left):'')+'</p><h2>'+(M.EMO[subj]||'📘')+' '+esc(M.subjName(subj))+'</h2>'+
        '<p>'+T2(qs.length+' سؤال · '+qs.length+' دقيقة'+(ls.length?' · من كل الـ '+ls.length+(ls.length===1?' درس':' دروس')+' بالتساوي':''),qs.length+' questions · '+qs.length+' minutes'+(ls.length?' · de toutes les '+ls.length+' leçon(s), à parts égales':''))+'</p>'+
        (b?'<p class="small">🏅 '+T2('أحسن علامة إلك: ','Ton meilleur score : ')+b.p+'%</p>':'')+
        '<p class="small">'+T2('متل الامتحان الحقيقي: بلا 50/50، والوقت عم يمشي. الغلط بيرجعلك بمراجعة بكرا وبنقاط ضعفك.','Comme le vrai examen : pas de 50/50, et le temps tourne. Les erreurs reviennent demain en révision et dans tes points faibles.')+'</p>'+
        (ls.length?'<details class="midls"><summary>'+T2('الدروس الداخلة','Les leçons incluses')+'</summary><ul>'+ls.map(function(l){return '<li>'+esc(l.n)+'</li>';}).join('')+'</ul></details>':'')+
        '<p><button class="btn pri" id="midgo" type="button">⏱️ '+T2('ابدأ الامتحان','Commencer l\'examen')+'</button> <a class="btn" href="midterm.html">'+T2('رجوع','Retour')+'</a></p></div>';
      root.innerHTML=h;
      $('#midgo').addEventListener('click',function(){
        clearInterval(tmr);adsOff(true);
        lastQ=qidsOf(qs);
        state={sel:'mid',subj:subj,les:'',qs:qs,i:0,score:0,wrong:[],grad:0,mid:true,byL:{},times:{},qT0:Date.now(),confPick:null,timed:Date.now()+qs.length*60000,sessP:sess(qs.length)};
        bindSess(state);
        render();root.scrollIntoView({block:'start'});
      });
      if(scroll)root.scrollIntoView({block:'start'});
    });
  }
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function midDone(s,pct){
    var M=window.NursinMid,ans=0,k;for(k in s.byL)ans+=s.byL[k][1];
    var r=M?M.result(s.subj,s.score,s.qs.length,s.byL):{pct:pct,best:false,prev:null,weak:[]};
    try{document.dispatchEvent(new CustomEvent('nursin:quizdone',{detail:{score:s.score,total:s.qs.length,pct:pct,sel:'mid'}}));}catch(e){}
    var rows=Object.keys(s.byL).map(function(id){var v=s.byL[id];return {id:id,ok:v[0],n:v[1],p:Math.round(100*v[0]/v[1])};}).sort(function(a,b){return a.p-b.p;});
    var h='<div class="qcard score midres"><p>🎯 '+T2('نتيجة امتحان الفصل','Résultat de l\'examen')+' · '+esc(M?M.subjName(s.subj):'')+': <b>'+s.score+' / '+s.qs.length+'</b> ('+pct+'%)</p>'+
      '<p>'+(pct>=85?T2('ممتاز 🔥 إنت جاهز لهالمادة','Excellent 🔥 tu es prêt(e) pour cette matière'):pct>=60?T2('منيح 👍 راجع أضعف دروسك تحت','Bien 👍 revois tes leçons faibles ci-dessous'):T2('لازم مراجعة 💪 ابدأ بأضعف دروسك تحت','Il faut réviser 💪 commence par tes leçons faibles ci-dessous'))+'</p>'+
      (r.best||r.prev!=null?'<p class="midbestl">🏅 '+(r.best?(r.prev==null?T2('أوّل علامة إلك بهالمادة: '+pct+'%','Ton premier score dans cette matière : '+pct+' %'):T2('علامة جديدة أحسن من '+r.prev+'%! 🎉','Nouveau record, mieux que '+r.prev+' % ! 🎉')):T2('أحسن علامة إلك: '+r.prev+'%','Ton meilleur score : '+r.prev+' %'))+'</p>':'')+shareBox(s.score,s.qs.length,pct,'')+
      (s.timeUp&&ans<s.qs.length?'<p class="small">⏱️ '+T2('خلص الوقت: ما لحقت '+(s.qs.length-ans)+' سؤال.','Temps écoulé : '+(s.qs.length-ans)+' question(s) sans réponse.')+'</p>':'')+
      '<h3>'+T2('نتيجتك بكل درس','Ton résultat par leçon')+'</h3><ul class="midbyl">'+rows.map(function(x){var l=M&&M.lessonInfo(x.id);return '<li><a href="'+esc(l?l.href:'#')+'">'+esc(l?l.n:x.id)+'</a><span class="midbar"><i class="'+(x.p>=85?'g':x.p>=60?'y':'r')+'" style="width:'+Math.max(4,x.p)+'%"></i></span><b>'+x.ok+'/'+x.n+'</b></li>';}).join('')+'</ul>'+
      '<h3>💪 '+T2('أضعف دروسك','Tes leçons les plus faibles')+'</h3>'+(r.weak.length?'<ul class="midwl">'+r.weak.slice(0,4).map(function(x){var l=M&&M.lessonInfo(x.id);return l?'<li><a href="'+esc(l.href)+'">📖 '+esc(l.n)+'</a> <span class="midbest r">'+x.p+'%</span></li>':'';}).join('')+'</ul>':'<p>🔥 '+T2('ما في ولا درس تحت ٧٠٪، برافو!','Aucune leçon sous 70 %, bravo !')+'</p>')+
      (function(){var rows='',tot=0,slowN=0;s.qs.forEach(function(q,i){var v=(s.times&&s.times[q.id])||0;tot+=v;var slow=v>90000;if(slow)slowN++;var sec=Math.round(v/1000),lab=sec>=60?Math.floor(sec/60)+':'+('0'+(sec%60)).slice(-2):sec+' '+T2('ث','s');rows+='<li'+(slow?' class="slow"':'')+'>'+T2('سؤال '+(i+1)+': ','Question '+(i+1)+' : ')+lab+(slow?' ⚠️ '+T2('فوق ٩٠ ثانية','> 90 s'):'')+' <small>'+esc(String(q.q||'').replace(/<[^>]*>/g,' ').slice(0,46))+'</small></li>';});return '<details class="midtm" open><summary>⏱️ '+T2('زمن كل سؤال','Temps par question')+' · '+T2('متوسّط','moyenne')+' '+Math.round(tot/Math.max(1,s.qs.length)/1000)+' '+T2('ثانية','s')+(slowN?' · ⚠️ '+slowN+' '+T2('فوق ٩٠ ثانية','> 90 s'):'')+'</summary><ol>'+rows+'</ol></details>';})()+
      (s.wrong.length?'<p class="small">🔁 '+T2('الأسئلة اللي غلطت فيها رجعت لـ «مراجعة اليوم» بكرا ولنقاط ضعفك.','Les questions ratées reviennent demain dans « Révision du jour » et dans tes points faibles.')+'</p>':'')+
      '<p><a class="btn pri" href="midterm.html">🎯 '+T2('امتحان الفصل','Examen de mi-semestre')+'</a> <a class="btn" href="quiz.html?t=mid&amp;s='+esc(s.subj)+'">'+T2('جرّب مرّة تانية','Réessayer')+'</a></p></div>';
    if(s.wrong.length){h+='<h2>'+T2('راجع هودي:','Revois celles-ci :')+'</h2>';s.wrong.forEach(function(q){var l=M&&q._l?M.lessonInfo(q._l):null;h+='<div class="qcard"'+(q._k==='q'?' data-qid="'+q.id+'"':'')+'><span class="qtopic">'+esc(l?l.n:'')+'</span><p class="qq">'+q.q+'</p><div class="expl">✅ <b>'+ansFull(q)+'</b><br>'+q.x+'</div>'+((window.NursinWX&&NursinWX.allHtml)?NursinWX.allHtml(q):'')+(l?'<p><a href="'+esc(l.href)+'">'+T2('اقرا الدرس ←','Lire la leçon →')+'</a></p>':'')+askSlot(s,q)+'</div>';});}
    root.innerHTML=h;adsOff(true);root.scrollIntoView({block:'start'});
    try{document.dispatchEvent(new CustomEvent('nursin:quiz-done',{detail:{score:s.score,total:s.qs.length,wrong:s.qs.length-s.score,set:'mid',les:null,challenge:null,exam:null,cq:null,ecg:null,sidP:s.sessP||null,qids:qidsOf(s.qs),ans:picksOf(s)}}));}catch(e){}
  }
  function done(){
    clearInterval(tmr);
    var s=state;if(!s)return;var pct=Math.round(100*s.score/s.qs.length);
    if(s.sel==='mixed')return mixedDone(s,pct);
    if(s.sel==='mid')return midDone(s,pct);
    try{document.dispatchEvent(new CustomEvent('nursin:quizdone',{detail:{score:s.score,total:s.qs.length,pct:pct,sel:s.sel}}));}catch(e){}   // 👨‍🏫 Osman's short comment (assets/coach.js)
    var h='<div class="qcard score"><p>النتيجة: <b>'+s.score+' / '+s.qs.length+'</b> ('+pct+'%)</p><p>'+(pct>=85?'ممتاز 🔥':pct>=60?'منيح 👍 راجع الغلطات تحت':'لازم مراجعة 💪 اقرا الدرس وجرّب مرّة تانية')+'</p>';
    if(W){var left=W.count();
      if(s.sel==='weak')h+='<p>'+(s.grad?'🎉 طلع '+s.grad+' من نقاط ضعفك. ':'')+(left?'باقي '+left+' بنقاط ضعفك.':'خلصت كل نقاط ضعفك 🔥')+'</p>';
      else if(s.wrong.length)h+='<p>🎯 الأسئلة يلي غلطت فيها انحفظت بنقاط ضعفك.</p>';}
    h+='<p id="qpts" class="qpts" aria-live="polite"></p>';
    if(!s.cq&&!s.exam&&!s.challenge)h+=shareBox(s.score,s.qs.length,pct,'');
    if((s.sel==='review'||s.sel==='reviewmore')&&S){var rl=S.count();h+='<p>🔁 '+(rl?T2('باقي '+rl+' للمراجعة اليوم.',rl+' encore à réviser aujourd\'hui.'):T2('✅ خلّصت مراجعة اليوم 🔥','✅ Révision du jour terminée 🔥'))+'</p>'+(S.nextLine?'<p class="small srnext">'+S.nextLine()+'</p>':'');}
    h+=s.cq?'<div id="cqres" class="cqres" aria-live="polite"><p class="small">⏳ عم نحفظ علامتك ونجيب علامات الصف…</p></div><p><a class="btn pri" href="index.html">🏠 رجوع للرئيسية</a></p></div>':s.exam?'<p><a class="btn pri" href="exams.html">📅 رجوع للامتحانات</a></p></div>':s.challenge?'<p><a class="btn pri" href="friends.html">⚔️ رجوع لتحدّياتي</a></p></div>':'<p>'+(s.wrong.length?'<button class="btn pri" id="qretry" type="button">🔒 قفل الإتقان: أعد الغلط ('+s.wrong.length+')</button> ':'')+'<button class="btn'+(s.wrong.length?'':' pri')+'" id="again">جرّب مرّة تانية</button>'+(W&&W.count()&&s.sel!=='weak'?' <button class="btn" id="toweak" type="button">🎯 كويز من أخطائك</button>':'')+'</p></div>';
    if(!s.cq)h+='<div class="adx adx-box adx-keep adx-res" data-mobile="9892bba2f704f8ea66787de07f9f7be3" data-desktop="f0cd90c85278798fba5a155236050d61"></div>'; // result-screen banner (below the score card, never during questions)
    if(s.wrong.length){h+='<h2>راجع هودي:</h2>';s.wrong.forEach(function(q){var page=W?W.page(q.t):(QGROUPS.neuro.indexOf(q.t)>=0?'neuro.html':q.t==='henderson'?'henderson.html':q.t==='law'?'law.html':q.t==='mgmt'?'mgmt.html':q.t==='quality'?'quality.html':q.t==='pharma'?'pharma.html':q.t==='rea'?'rea.html':q.t==='geri'?'geri.html':q.t==='comm'?'community.html':q.t==='prev'?'preventive.html':q.t==='hemato'?'hemato.html':q.t==='medsurg'?'medsurg.html':'cardio.html');h+='<div class="qcard" data-qid="'+q.id+'"><span class="qtopic">'+(QTOP[q.t]||q.t)+'</span><p class="qq">'+q.q+'</p><div class="expl">✅ <b>'+ansFull(q)+'</b><br>'+q.x+'</div>'+((window.NursinWX&&NursinWX.allHtml)?NursinWX.allHtml(q):'')+'<p><a href="'+(q.ls&&window.NursinX?NursinX.hrefOf(q):page+'#'+q.t)+'">اقرا الدرس ←</a></p>'+askSlot(s,q)+'</div>';});}
    root.innerHTML=h;
    try{if(s.sel==='weak'&&W&&W.ran)W.ran();}catch(e){}
    try{document.dispatchEvent(new CustomEvent('nursin:quiz-done',{detail:{score:s.score,total:s.qs.length,wrong:s.qs.length-s.score,set:s.sel,les:s.les||null,challenge:s.challenge||null,exam:s.exam||null,cq:s.cq||null,ecg:s.eN?[s.eOk|0,s.eN]:null,sidP:s.sessP||null,qids:qidsOf(s.qs),ans:picksOf(s)}}));}catch(e){}
    var qr=$('#qretry');if(qr)qr.addEventListener('click',function(){var wq=shuffle(s.wrong.slice());lastQ=qidsOf(wq);state={sel:s.sel,les:s.les||'',qs:wq,i:0,score:0,wrong:[],grad:0,sessP:sess(wq.length)};bindSess(state);render();root.scrollIntoView({block:'start'});});
    var ag=$('#again');if(ag)ag.addEventListener('click',function(){start(s.sel,s.sel==='weak'?0:s.qs.length,true,s.les,true);});
    var tw=$('#toweak');if(tw)tw.addEventListener('click',function(){start('weak',0,true);});
  }
  document.querySelectorAll('#qsets .chip').forEach(function(c){c.addEventListener('click',function(){start(c.dataset.set,c.dataset.set==='all'?20:0,true);});});
  root.addEventListener('click',function(e){var t=e.target;if(!t||!t.closest)return;if(t.closest('[data-qshare-wa]')){var N=window.Nursin;if(N&&N.track)N.track('share',{method:'whatsapp',surface:'quiz_result'});return;}var b=t.closest('[data-qshare]');if(b)doShare(b);});
  // friend challenge «تحدّي»: assets/fb.js loads the challenge and calls NursinQuiz.startChallenge
  window.NursinQuiz={
    start:function(sel,n){start(sel,n||0,true);},   // used by «✅ أهدافك اليوم» (assets/goals.js) when already on quiz.html
    startChallenge:function(c){
      var qs=(c.qids||[]).map(function(id){for(var i=0;i<QUIZ.length;i++)if(QUIZ[i].id===id)return QUIZ[i];return null;}).filter(Boolean);
      if(!qs.length)return this.message('⚠️ ما قدرنا نحمّل أسئلة التحدّي.');
      clearTimeout(chWait);lastQ=c.cq?qidsOf(qs):null;state={sel:c.cq?'cq':c.exam?'exam':'challenge',qs:qs,i:0,score:0,wrong:[],grad:0,challenge:c.exam||c.cq?null:c.id,exam:c.exam||null,cq:c.cq||null,clabel:c.label,sessP:c.cq?sess(qs.length):null};bindSess(state);chips('');var Nt=window.Nursin;if(Nt&&Nt.track)Nt.track('quiz_start',{set:c.cq?'cq':c.exam?'exam':'challenge',count:qs.length});render();root.scrollIntoView({block:'start'});
    },
    refresh50:function(){if(state&&!state.exam&&!state.challenge&&!state.cq&&!state.busy50&&!state.used50&&!root.querySelector('.opt[disabled]')){var r=root.querySelector('.p50row'),h=p50(state);if(r)r.outerHTML=h||'';else if(h){var f=root.querySelector('#fb');if(f){f.insertAdjacentHTML('beforebegin',h);}}var pb=$('#p50');if(pb)pb.addEventListener('click',use50);}},
    message:function(html){clearTimeout(chWait);state=null;chips('');root.innerHTML='<div class="qcard chmsg">'+html+'</div>';root.scrollIntoView({block:'start'});}
  };
  (function(){var b=document.getElementById('qrev');if(b)b.addEventListener('click',function(){start('review',0,true);});var wkb=document.getElementById('qwkwrong');if(wkb)wkb.addEventListener('click',function(){start('weeklywrong',5,true);});var cfb=document.getElementById('qconferr');if(cfb)cfb.addEventListener('click',function(){start('conferr',2,true);});document.addEventListener('nursin:srs',rv);document.addEventListener('nursin:weekly-wrong',wkWrongRv);document.addEventListener('nursin:sync',wkWrongRv);})();
  refresh();
  document.addEventListener('nursin:me',function(){window.NursinQuiz.refresh50();});
  var p=params(),chWait=0;
  if(p.exam){
    var NE=window.Nursin;
    if(!NE||!NE.me)window.NursinQuiz.message('<p class="qq">📅 امتحان الأسبوع</p><p><b><a href="exams.html">سجّل دخول بغوغل من صفحة الامتحانات</a></b> تا تقدّم الامتحان وتنحسبلك النقاط.</p>');
    else{root.innerHTML='<div class="qcard"><p>⏳ عم نحمّل الامتحان…</p></div>';chWait=setTimeout(function(){window.NursinQuiz.message('⚠️ ما قدرنا نحمّل الامتحان هلّق. تأكّد من الإنترنت وجرّب كمان مرّة، أو <a href="exams.html">روح للامتحانات</a>.');},20000);}
  }
  else if(p.cq){   // 📝 «كويز الصف (كل ٣ أيام)»: assets/qstats.js loads it for a signed-in member
    var NC=window.Nursin;
    if(!NC||!NC.me)window.NursinQuiz.message('<p class="qq">📝 كويز الصف</p><p><b><a href="classes.html">سجّل دخول وفوت على صفّك</a></b> تا تحلّ كويز الصف.</p>');
    else{root.innerHTML='<div class="qcard"><p>⏳ عم نحمّل كويز الصف…</p></div>';chWait=setTimeout(function(){window.NursinQuiz.message('⚠️ ما قدرنا نحمّل كويز الصف هلّق. تأكّد من الإنترنت وجرّب كمان مرّة.');},20000);}
  }
  else if(p.challenge){
    var N=window.Nursin;
    if(!N||!N.me)window.NursinQuiz.message('<p class="qq">⚔️ صاحبك تحدّاك!</p><p><b><a href="friends.html">سجّل دخول بغوغل بصفحة أصحابي</a></b>، والتحدّي بيستنّاك هونيك تحت «تحدّيات إلك».</p>');
    else{root.innerHTML='<div class="qcard"><p>⏳ عم نحمّل التحدّي…</p></div>';chWait=setTimeout(function(){window.NursinQuiz.message('⚠️ ما قدرنا نحمّل التحدّي هلّق. تأكّد من الإنترنت وجرّب كمان مرّة، أو <a href="friends.html">روح لأصحابي</a>.');},20000);}
  }
  else if(p.qid&&QUIZ.concat(window.LINKQ||[]).some(function(q){return q.id===p.qid;})){   // 📒 back from «ملاحظاتي»: that one question
    lastQ=[p.qid];state={sel:'note',les:'',qs:QUIZ.concat(window.LINKQ||[]).filter(function(q){return q.id===p.qid;}),i:0,score:0,wrong:[],grad:0,sessP:sess(1)};bindSess(state);chips('');render();root.scrollIntoView({block:'start'});
  }
  else if(p.t==='mid')midIntro(p.s||'',true);   // 🎯 امتحان الفصل (assets/midterm.js)
  else start(p.t||'all',p.n?+p.n:(p.t?0:20),!!p.t||location.hash==='#quiz',p.l||'');
})();