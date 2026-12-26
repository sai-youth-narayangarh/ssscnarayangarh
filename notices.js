/* Notice board for Sai Youth Narayangarh
   - index.html  : <div id="nboard"> shows the latest notices (list)
   - notice.html : <div id="nboard" data-mode="single"> shows ONE notice (the page people land on from shared links)
   Data comes from the Google Sheet: Date (AD), Date (BS), Title, Content. */
(function(){
 var CSV="https://docs.google.com/spreadsheets/d/e/2PACX-1vQ1-jZ4WTlSJEfrj_EU5rm4zDNopBN7fNPKeM_VcvyKX9GfKtJeeWp9cOugEpUAIbBNxD68Cac6FZRe/pub?output=csv";
 var SHEET_ID="1bRrnVvZEuzMmvVEtieAi5uGduQe1L8Lkp2xHqlXcPgU"; /* from the sheet's address bar (…/spreadsheets/d/THIS-PART/edit) */
 var SITE="https://ssscnarayangarh.org.np/";
 var COLORS=["#2ec4b6","#ffd23f","#ff6f91","#a79bff","#ff9f1c"];
 var AD=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
 var BS=["Baisakh","Jestha","Ashar","Saun","Bhadau","Ashwin","Kartik","Mangsir","Poush","Magh","Falgun","Chaitra"];
 var box=document.getElementById("nboard");
 if(!box)return;
 var MODE=box.getAttribute("data-mode")||"list",SHOW=5;

 /* old shared links (index.html#notice-xxxx) are sent to the notice page */
 if(MODE==="list"&&/^#notice-/.test(location.hash)){location.replace("notice.html?id="+encodeURIComponent(location.hash.slice(1)));return;}

 /* ---------- reading the sheet (3 ways) ---------- */
 function parseCSV(t){
  t=String(t).replace(/^\ufeff/,"");
  var rows=[],r=[],c="",q=false,i,ch;
  for(i=0;i<t.length;i++){ch=t[i];
   if(q){ if(ch=='"'){ if(t[i+1]=='"'){c+='"';i++;} else q=false; } else c+=ch; }
   else if(ch=='"') q=true;
   else if(ch==","){r.push(c);c="";}
   else if(ch=="\n"||ch=="\r"){ if(ch=="\r"&&t[i+1]=="\n")i++; r.push(c);c="";rows.push(r);r=[]; }
   else c+=ch; }
  if(c!==""||r.length){r.push(c);rows.push(r);}
  return rows;
 }
 function digits(s){return String(s||"").replace(/[०-९]/g,function(d){return "०१२३४५६७८९".indexOf(d);});}
 function date(s){var m=digits(s).match(/(\d{4})\D+(\d{1,2})\D+(\d{1,2})/);return m?{y:+m[1],m:+m[2],d:+m[3]}:null;}
 function fetchCSV(u){return fetch(u).then(function(r){if(!r.ok)throw new Error("HTTP "+r.status);return r.text();}).then(parseCSV);}
 function jsonp(url,ms){return new Promise(function(ok,no){
  var cb="synNb"+Date.now(),s=document.createElement("script"),t;
  function done(){clearTimeout(t);try{delete window[cb];}catch(e){window[cb]=undefined;}if(s.parentNode)s.parentNode.removeChild(s);}
  window[cb]=function(d){done();ok(d);};
  s.onerror=function(){done();no(new Error("script blocked"));};
  t=setTimeout(function(){done();no(new Error("timeout"));},ms||9000);
  s.src=url.replace("__CB__",cb);document.head.appendChild(s);});}
 function viaGviz(){
  return jsonp("https://docs.google.com/spreadsheets/d/"+SHEET_ID+"/gviz/tq?headers=1&tqx=out:json;responseHandler:__CB__").then(function(d){
   if(!d||!d.table)throw new Error("no table");
   var rows=[d.table.cols.map(function(c){return c.label||"";})];
   d.table.rows.forEach(function(r){rows.push(d.table.cols.map(function(c,i){var x=r.c&&r.c[i];if(!x)return "";
    var v=x.v;if(typeof v==="string"){var m=v.match(/^Date\((\d+),(\d+),(\d+)/);if(m)return m[1]+"/"+(+m[2]+1)+"/"+m[3];}
    return x.f!=null?x.f:(v==null?"":v);}));});
   return rows;});
 }
 function getRows(){
  return fetchCSV(CSV)
   .catch(function(){return viaGviz();})
   .catch(function(){return fetchCSV("https://api.allorigins.win/raw?url="+encodeURIComponent(CSV));});
 }
 function hash(s){var h=5381,i;for(i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))|0;return (h>>>0).toString(36);}
 function toNotices(rows){
  var h=(rows[0]||[]).map(function(x){return String(x).toLowerCase();});
  function col(k,def){var i=h.findIndex(function(x){return x.indexOf(k)>-1;});return i>-1?i:def;}
  var iA=col("(ad)",0),iB=col("(bs)",1),iT=col("title",2),iC=col("content",3),out=[];
  rows.slice(1).forEach(function(r,n){
   var title=String(r[iT]||"").trim(),text=String(r[iC]||"").trim();
   if(!title||!text)return; // skips empty or "updating" rows
   var ad=null,bs=null;
   [date(r[iA]),date(r[iB])].forEach(function(d){ if(!d)return; if(d.y>=2000&&d.y<2070)ad=d; else if(d.y>=2070)bs=d; }); // works even if the two date columns are swapped
   out.push({title:title,text:text,ad:ad,bs:bs,n:n,id:"notice-"+hash(title+"|"+(ad?[ad.y,ad.m,ad.d].join("-"):""))});
  });
  out.sort(function(a,b){var x=a.ad?Date.UTC(a.ad.y,a.ad.m-1,a.ad.d):0,y=b.ad?Date.UTC(b.ad.y,b.ad.m-1,b.ad.d):0;return (y-x)||(b.n-a.n);});
  return out;
 }

 /* ---------- small helpers ---------- */
 function el(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e;}
 function linkify(p,text){
  var parts=text.split(/(https?:\/\/[^\s]+)/g);
  parts.forEach(function(x,i){ if(i%2){var a=el("a",null,x);a.href=x;a.target="_blank";a.rel="noopener";p.appendChild(a);} else if(x) p.appendChild(document.createTextNode(x)); });
 }
 function rel(n){return "notice.html?id="+encodeURIComponent(n.id);}            /* link used inside the site */
 function pageURL(n){                                                           /* link people share */
  var local=!/^https?:$/.test(location.protocol)||/^(localhost|127\.)/.test(location.hostname);
  return (local?SITE:location.origin+location.pathname.replace(/[^\/]*$/,""))+rel(n);
 }
 function dateLabel(n){return n.ad?n.ad.d+" "+AD[n.ad.m-1]+" "+n.ad.y:(n.bs?n.bs.d+" "+BS[n.bs.m-1]+" "+n.bs.y+" B.S.":"");}

 /* ---------- one notice card ---------- */
 function card(n,i,full){
  var a=el("article","notice-card");a.id=n.id;a.style.setProperty("--c",n.color=COLORS[i%COLORS.length]);
  var d=el("div","nc-date");
  if(n.ad){d.appendChild(el("b",null,String(n.ad.d)));d.appendChild(el("span",null,(AD[n.ad.m-1]||"")+" "+n.ad.y));
   if(n.bs)d.appendChild(el("small",null,(BS[n.bs.m-1]||"")+" "+n.bs.d+", "+n.bs.y));}
  else if(n.bs){d.appendChild(el("b",null,String(n.bs.d)));d.appendChild(el("span",null,BS[n.bs.m-1]||""));d.appendChild(el("small",null,String(n.bs.y)+" B.S."));}
  else d.appendChild(el("b",null,"📌"));
  var b=el("div","nc-body");
  if(i===0&&!full)b.appendChild(el("span","etag","Latest"));
  var h=el("h3");
  if(full)h.textContent=n.title;else{var ta=el("a",null,n.title);ta.href=rel(n);h.appendChild(ta);}
  b.appendChild(h);
  var act=el("div","nc-actions");
  if(full){
   var t=el("div","nc-text");t.lang="ne";
   n.text.split(/\n{2,}/).forEach(function(par){var p=el("p");linkify(p,par.trim());t.appendChild(p);});
   b.appendChild(t);
  }else{                                   /* home page: only a short 2-line preview + "Read more" */
   var ex=el("p","nc-excerpt",n.text.replace(/\s+/g," ").slice(0,260));ex.lang="ne";
   b.appendChild(ex);
   var more=el("a","nc-toggle","Read more →");more.href=rel(n);act.appendChild(more);
  }
  var sh=el("button","nc-share","🔗 Share");sh.type="button";sh.setAttribute("aria-haspopup","true");
  sh.addEventListener("click",function(e){e.stopPropagation();openShare(sh,n);});
  act.appendChild(sh);b.appendChild(act);
  a.appendChild(d);a.appendChild(b);return a;
 }

 /* ---------- list (home page) ---------- */
 function renderList(list){
  box.textContent="";
  if(!list.length){box.appendChild(el("p","nb-status","No notices right now. Please check again soon."));return;}
  list.forEach(function(n,i){var c=card(n,i,false);if(i>=SHOW)c.hidden=true;box.appendChild(c);});
  if(list.length>SHOW){var m=el("button","btn nb-more","Show older notices");m.type="button";
   m.addEventListener("click",function(){box.querySelectorAll("article[hidden]").forEach(function(x){x.hidden=false;});m.remove();});
   box.appendChild(m);}
 }

 /* ---------- one notice (notice.html) ---------- */
 function setMeta(k,v){var m=document.querySelector('meta[property="'+k+'"]');if(m)m.setAttribute("content",v);}
 function renderSingle(list){
  box.textContent="";
  var q=location.search.match(/[?&]id=([^&]+)/),id=q?decodeURIComponent(q[1]):(/^#notice-/.test(location.hash)?location.hash.slice(1):"");
  var n=null,i=0;list.forEach(function(x,k){if(x.id===id){n=x;i=k;}});
  if(n){
   box.appendChild(card(n,i,true));
   document.title=n.title+" · Sai Youth Narayangarh";
   setMeta("og:title",n.title);setMeta("og:description",n.text.replace(/\s+/g," ").slice(0,200));setMeta("og:url",pageURL(n));
  }else{
   box.appendChild(el("p","nb-status",id?"This notice could not be found. It may have been removed.":"Choose a notice below."));
  }
  var others=list.filter(function(x){return !n||x.id!==n.id;});
  if(others.length){
   box.appendChild(el("h3","nb-sub","More notices"));
   var wrap=el("div","nlist");
   others.slice(0,8).forEach(function(x){var a=el("a","nitem");a.href=rel(x);a.appendChild(el("span","nd",dateLabel(x)));a.appendChild(el("b",null,x.title));wrap.appendChild(a);});
   box.appendChild(wrap);
  }
 }

 /* ---------- sharing ---------- */
 var menu,backdrop,cur,toastT,openY=0;
 function cut(t,max){return t.length>max?t.slice(0,max).replace(/\s+\S*$/,"")+"…":t;}
 function plain(n){return n.title+"\n\n"+cut(n.text,3000)+"\n\n"+pageURL(n)+"\n— Sai Youth Narayangarh";}
 function enc(x){return encodeURIComponent(x);}
 function toast(msg){var t=document.getElementById("syn-toast");if(!t){t=el("div","syn-toast");t.id="syn-toast";t.setAttribute("role","status");document.body.appendChild(t);}
  t.textContent=msg;t.hidden=false;clearTimeout(toastT);toastT=setTimeout(function(){t.hidden=true;},2400);}
 function copyText(txt){
  if(navigator.clipboard&&window.isSecureContext)return navigator.clipboard.writeText(txt);
  return new Promise(function(ok,no){var x=document.createElement("textarea");x.value=txt;x.style.position="fixed";x.style.opacity="0";document.body.appendChild(x);x.select();
   try{document.execCommand("copy")?ok():no();}catch(e){no(e);}x.remove();});
 }
 function wrap(g,text,maxW){var out=[];
  text.split("\n").forEach(function(par){
   if(!par.trim()){out.push("");return;}
   var line="";
   par.split(/\s+/).forEach(function(w){
    while(g.measureText(w).width>maxW){var k=w.length;while(k>1&&g.measureText(w.slice(0,k)).width>maxW)k--;if(line){out.push(line);line="";}out.push(w.slice(0,k));w=w.slice(k);}
    var t=line?line+" "+w:w;
    if(g.measureText(t).width>maxW&&line){out.push(line);line=w;}else line=t;
   });
   out.push(line);
  });
  return out;
 }
 function makeImage(n){
  var W=1080,H=1350,M=72,INK="#2b1d3a",PAPER="#fff6e3",F='"Nunito","Noto Sans Devanagari","Mangal","Nirmala UI","Segoe UI",Arial,sans-serif';
  var c=document.createElement("canvas");c.width=W;c.height=H;var g=c.getContext("2d");
  return(document.fonts&&document.fonts.ready?document.fonts.ready:Promise.resolve()).then(function(){
   g.fillStyle=PAPER;g.fillRect(0,0,W,H);
   g.fillStyle=n.color||"#2ec4b6";g.fillRect(0,0,W,250);
   g.fillStyle=INK;g.fillRect(0,250,W,8);
   g.textBaseline="alphabetic";g.fillStyle=INK;
   g.font="800 34px "+F;g.fillText("NOTICE",M,86);
   g.font="800 66px "+F;g.fillText(dateLabel(n),M,170);
   if(n.ad&&n.bs){g.font="700 32px "+F;g.fillText(BS[n.bs.m-1]+" "+n.bs.d+", "+n.bs.y+" B.S.",M,222);}
   g.beginPath();g.arc(W-M-62,125,62,0,Math.PI*2);g.fillStyle="#ff9f1c";g.fill();g.lineWidth=6;g.strokeStyle=INK;g.stroke();
   g.fillStyle=INK;g.font="700 70px "+F;g.textAlign="center";g.fillText("ॐ",W-M-62,148);g.textAlign="left";
   var y=345,maxW=W-2*M;
   g.font="800 54px "+F;var tl=wrap(g,n.title,maxW);if(tl.length>3){tl=tl.slice(0,3);tl[2]=tl[2].replace(/\s*\S*$/,"")+"…";}
   tl.forEach(function(l){g.fillText(l,M,y);y+=74;});
   y+=10;g.fillStyle="#ffd23f";g.fillRect(M,y-34,200,10);y+=34;
   var bottom=H-215,size=38,lines,lh,truncated=false;
   for(;size>=22;size-=2){g.font="600 "+size+"px "+F;lines=wrap(g,n.text,maxW);lh=Math.round(size*1.55);if(lines.length*lh<=bottom-y)break;}
   g.font="600 "+size+"px "+F;lines=wrap(g,n.text,maxW);lh=Math.round(size*1.55);
   var maxLines=Math.floor((bottom-y)/lh);
   if(lines.length>maxLines){lines=lines.slice(0,maxLines);lines[maxLines-1]=lines[maxLines-1].replace(/\s*\S*$/,"")+"…";truncated=true;}
   g.fillStyle=INK;lines.forEach(function(l){y+=lh;g.fillText(l,M,y-lh*0.25);});
   g.fillStyle=INK;g.fillRect(0,H-170,W,170);
   g.fillStyle="#ffd23f";g.font="800 44px "+F;g.fillText("Sai Youth Narayangarh",M,H-98);
   g.fillStyle=PAPER;g.font="600 28px "+F;g.fillText((truncated?"Full notice: ":"")+SITE.replace("https://","").replace(/\/$/,"")+"  ·  Love All, Serve All",M,H-48);
   g.lineWidth=14;g.strokeStyle=INK;g.strokeRect(0,0,W,H);
   return new Promise(function(ok){c.toBlob(ok,"image/png");});
  });
 }
 function saveImage(n){
  toast("Preparing image…");
  makeImage(n).then(function(blob){
   var file;try{file=new File([blob],n.id+".png",{type:"image/png"});}catch(e){file=null;}
   if(file&&navigator.canShare&&navigator.canShare({files:[file]})){navigator.share({files:[file],title:n.title}).catch(function(){});return;}
   var a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=n.id+".png";document.body.appendChild(a);a.click();a.remove();
   toast("Image saved ✓ – you can post it on Instagram or WhatsApp status");
  }).catch(function(){toast("Sorry, the image could not be created");});
 }
 var ITEMS=[
  ["native","📤 Share…",function(n){navigator.share({title:n.title,text:cut(n.text,600),url:pageURL(n)}).catch(function(){});}],
  ["wa","🟢 WhatsApp",function(n){window.open("https://wa.me/?text="+enc(plain(n)),"_blank","noopener");}],
  ["fb","🔵 Facebook",function(n){window.open("https://www.facebook.com/sharer/sharer.php?u="+enc(pageURL(n))+"&quote="+enc(n.title),"_blank","noopener");}],
  ["tg","✈️ Telegram",function(n){window.open("https://t.me/share/url?url="+enc(pageURL(n))+"&text="+enc(n.title+"\n\n"+cut(n.text,900)),"_blank","noopener");}],
  ["x","✖️ X (Twitter)",function(n){window.open("https://twitter.com/intent/tweet?text="+enc(cut(n.title,200))+"&url="+enc(pageURL(n)),"_blank","noopener");}],
  ["mail","✉️ Email",function(n){location.href="mailto:?subject="+enc(n.title)+"&body="+enc(plain(n));}],
  ["copy","🔗 Copy link & text",function(n){copyText(plain(n)).then(function(){toast("Copied ✓");},function(){window.prompt("Copy this text (Ctrl+C):",plain(n));});}],
  ["img","🖼️ Save as image (Instagram, status…)",function(n){saveImage(n);}]
 ];
 function closeShare(){if(menu){menu.hidden=true;backdrop.hidden=true;}}
 function openShare(btn,n){
  if(!menu){
   backdrop=el("div","share-backdrop");backdrop.hidden=true;backdrop.addEventListener("click",closeShare);
   menu=el("div","share-menu");menu.hidden=true;menu.setAttribute("role","menu");
   ITEMS.forEach(function(it){
    if(it[0]==="native"&&!navigator.share)return;
    var b=el("button",null,it[1]);b.type="button";b.setAttribute("role","menuitem");
    b.addEventListener("click",function(){var x=cur;closeShare();if(x)it[2](x);});
    menu.appendChild(b);
   });
   document.body.appendChild(backdrop);document.body.appendChild(menu);
   document.addEventListener("keydown",function(e){if(e.key==="Escape")closeShare();});
   window.addEventListener("scroll",function(){if(window.innerWidth>700&&Math.abs(window.scrollY-openY)>60)closeShare();},{passive:true});
  }
  cur=n;openY=window.scrollY;menu.hidden=false;backdrop.hidden=false;
  if(window.innerWidth>700){
   var r=btn.getBoundingClientRect(),w=menu.offsetWidth,h=menu.offsetHeight;
   menu.style.left=Math.max(10,Math.min(r.left,window.innerWidth-w-12))+"px";
   menu.style.top=(r.bottom+8+h>window.innerHeight?Math.max(10,r.top-h-8):r.bottom+8)+"px";
  }else{menu.style.left="";menu.style.top="";}
  var first=menu.querySelector("button");if(first)first.focus();
 }

 /* ---------- start ---------- */
 function saved(){try{return JSON.parse(localStorage.getItem("syn_notices")||"null");}catch(e){return null;}}
 function show(list){(MODE==="single"?renderSingle:renderList)(list);}
 getRows().then(function(rows){
   var list=toNotices(rows);
   try{localStorage.setItem("syn_notices",JSON.stringify(list));}catch(e){}
   show(list);
  }).catch(function(err){
   var old=saved();
   if(old&&old.length){show(old);return;}
   box.textContent="";
   var p=el("p","nb-status","Notices could not be loaded right now. Please try again later.");
   box.appendChild(p);
   if(location.protocol==="file:"){var tip=el("small",null,"Tip: notices load when the site is opened from its web address.");tip.style.display="block";tip.style.marginTop="8px";tip.style.fontWeight="600";p.appendChild(tip);}
   if(window.console)console.warn("Notice board:",err);
  });
})();
