(function(){
  var b=document.querySelector('.menu-btn'),n=document.getElementById('nav');
  if(b&&n){b.addEventListener('click',function(){var o=n.classList.toggle('open');b.setAttribute('aria-expanded',o?'true':'false');});}
  function openHash(){var h=decodeURIComponent(location.hash.slice(1));if(!h)return;var el=document.getElementById(h);if(el&&el.tagName==='DETAILS'){el.open=true;setTimeout(function(){el.scrollIntoView({block:'start'});},60);}}
  window.addEventListener('hashchange',openHash);openHash();
  var all=document.getElementById('toggle-all');
  if(all){all.addEventListener('click',function(){var ds=document.querySelectorAll('details.topic');var open=all.getAttribute('aria-pressed')!=='true';ds.forEach(function(d){d.open=open;});all.setAttribute('aria-pressed',open?'true':'false');all.textContent=open?'سكّر الكل':'افتح الكل';});}

  /* one place for the AI calls: attach the student's Firebase ID token (empty when signed out) */
  window.NursinAIToken = function (cb) {
    var A = window.NursinFB;
    try {
      if (A && A.user && A.user.getIdToken) { A.user.getIdToken().then(function (t) { cb(String(t || "")); }, function () { cb(""); }); return; }
    } catch (e) {}
    cb("");
  };
  window.NursinAIFetch = function (url, opts) {
    return new Promise(function (res, rej) {
      window.NursinAIToken(function (t) {
        var o = {}, k;
        for (k in (opts || {})) o[k] = opts[k];
        var h = {};
        for (k in ((opts && opts.headers) || {})) h[k] = opts.headers[k];
        if (t) h.Authorization = "Bearer " + t;
        o.headers = h;
        try { res(fetch(url, o)); } catch (e) { rej(e); }
      });
    });
  };
})();