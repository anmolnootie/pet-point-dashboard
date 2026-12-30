/* Sales dashboard (sdb), shared by Store Desk and Control Room. 30 Dec 2026.
   SDB.mount(el, data, {ho:true|false, store:'PB'|'ALL'})
   data = {month:'2026-12', through:'2026-12-28', dim:31, stores:[{code,name,t:{net,nootie,groom,clinic},d:[[day,net,nootie,other,groom,clinic,bills,units,gc,vc]]}],
           alerts:{reviews:{PB:0}, issues:[{store,days}], vet:{PB:true}}} */
(function(){
var CSS='.sd{--sd-tot:#E8431F;--sd-food:#F58A20;--sd-noo:#0F8A55;--sd-gr:#0E9384;--sd-cl:#2B66E0}'+
'.sd *{box-sizing:border-box}.sd .sd-top{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:10px}'+
'.sd .sd-pill{font-size:12px;color:var(--mut);background:#fff;border:1px solid var(--line);border-radius:999px;padding:3px 10px}.sd .sd-pill b{color:var(--ink)}'+
'.sd .sd-chips{display:flex;gap:6px;overflow-x:auto;padding-bottom:2px;margin-bottom:10px;scrollbar-width:none}.sd .sd-chips::-webkit-scrollbar{display:none}'+
'.sd .sd-chip{flex:0 0 auto;border:1px solid var(--line);background:#fff;border-radius:999px;padding:4px 11px;font-size:12.5px;font-weight:600;color:var(--ink2);cursor:pointer}'+
'.sd .sd-chip.on{background:var(--ink);color:#fff;border-color:var(--ink)}'+
'.sd .sd-tabs{display:flex;gap:2px;border-bottom:1px solid var(--line);margin-bottom:12px;overflow-x:auto;scrollbar-width:none}.sd .sd-tabs::-webkit-scrollbar{display:none}'+
'.sd .sd-tab{flex:0 0 auto;background:none;border:0;padding:7px 10px;font-size:13px;font-weight:600;color:var(--mut);border-bottom:2px solid transparent;cursor:pointer}'+
'.sd .sd-tab.on{color:var(--ink);border-color:var(--sd-tot)}'+
'.sd .sd-h{font-size:12.5px;font-weight:650;color:var(--ink2);margin:14px 0 7px;display:flex;gap:6px;align-items:baseline;flex-wrap:wrap}.sd .sd-h span{font-weight:400;color:var(--faint);font-size:11.5px}'+
'.sd .sd-g5{display:grid;grid-template-columns:repeat(auto-fit,minmax(132px,1fr));gap:8px}'+
'.sd .sd-g4{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}@media(max-width:760px){.sd .sd-g4{grid-template-columns:repeat(2,1fr)}}'+
'.sd .sd-c{background:#fff;border:1px solid var(--line);border-radius:12px;padding:10px 12px;position:relative;overflow:hidden}'+
'.sd .sd-c:before{content:"";position:absolute;left:0;top:0;right:0;height:3px;background:var(--c,var(--line))}'+
'.sd .sd-k{font-size:10.5px;letter-spacing:.06em;text-transform:uppercase;color:var(--mut);font-weight:650}'+
'.sd .sd-v{font-size:21px;font-weight:700;letter-spacing:-.02em;line-height:1.25;margin:3px 0 1px}.sd .sd-v.red{color:var(--bad)}'+
'.sd .sd-s{font-size:11.5px;color:var(--mut)}'+
'.sd .sd-bar{height:6px;background:var(--line2);border-radius:99px;margin:6px 0 5px;position:relative}.sd .sd-bar i{display:block;height:100%;border-radius:99px;background:var(--c)}'+
'.sd .sd-bar u{position:absolute;top:-3px;width:2px;height:12px;background:var(--ink);border-radius:1px}'+
'.sd .sd-tag{display:inline-block;font-size:11px;font-weight:650;border-radius:99px;padding:1px 8px;margin-top:4px}'+
'.sd .t-ok{background:var(--okb);color:var(--ok)}.sd .t-warn{background:var(--warnb);color:var(--warn)}.sd .t-bad{background:var(--badb);color:var(--bad)}'+
'.sd .sd-al{display:flex;gap:6px;flex-wrap:wrap;margin-top:10px}.sd .sd-a{font-size:12px;font-weight:600;background:#fff;border:1px solid var(--line);border-left:3px solid var(--bad);border-radius:8px;padding:5px 9px;color:var(--ink2)}.sd .sd-a.w{border-left-color:var(--warn)}'+
'.sd .sd-row2{display:grid;grid-template-columns:3fr 2fr;gap:8px;margin-top:4px}@media(max-width:760px){.sd .sd-row2{grid-template-columns:1fr}}'+
'.sd .sd-box{background:#fff;border:1px solid var(--line);border-radius:12px;padding:10px 12px}'+
'.sd svg text{font-size:9px;fill:var(--faint)}.sd .sd-leg{display:flex;gap:12px;flex-wrap:wrap;font-size:11px;color:var(--mut);margin-top:4px}'+
'.sd .sd-day{font-size:12px;color:var(--ink2);margin-top:6px;min-height:18px}.sd .sd-day b{color:var(--ink)}'+
'.sd .sd-mix{display:flex;gap:12px;align-items:center}.sd .sd-mix table{flex:1;font-size:12px;border-collapse:collapse}.sd .sd-mix td{padding:5px 0;border-bottom:1px solid var(--line2);text-align:left}.sd .sd-mix td.n{text-align:right;font-variant-numeric:tabular-nums}'+
'.sd .sd-dot{display:inline-block;width:9px;height:9px;border-radius:3px;margin-right:6px;vertical-align:-1px}'+
'.sd .sd-tw{overflow-x:auto;background:#fff;border:1px solid var(--line);border-radius:12px}.sd table.sd-t{width:100%;border-collapse:collapse;font-size:12.5px;min-width:560px}'+
'.sd table.sd-t th{font-size:10.5px;text-transform:uppercase;letter-spacing:.05em;color:var(--mut);font-weight:650;text-align:right;padding:8px 10px;border-bottom:1px solid var(--line);white-space:nowrap}'+
'.sd table.sd-t th:first-child,.sd table.sd-t td:first-child{text-align:left}.sd table.sd-t td{padding:7px 10px;border-bottom:1px solid var(--line2);text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums}'+
'.sd table.sd-t tr.go{cursor:pointer}.sd table.sd-t tr.go:hover td{background:#FAFAFB}.sd table.sd-t tr.tot td{font-weight:700;background:#FAFAFB}'+
'.sd .pc{font-weight:650}.sd .pc.ok{color:var(--ok)}.sd .pc.warn{color:var(--warn)}.sd .pc.bad{color:var(--bad)}.sd .sd-note{font-size:11.5px;color:var(--faint);margin-top:8px}';
function inject(){if(document.getElementById('sd-css'))return;var s=document.createElement('style');s.id='sd-css';s.textContent=CSS;document.head.appendChild(s)}
function e(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function L(n){n=+n||0;var a=Math.abs(n),s=n<0?'-':'';if(a>=1e5)return s+'₹'+(a/1e5).toFixed(2)+'L';if(a>=1e3)return s+'₹'+(a/1e3).toFixed(1)+'k';return s+'₹'+Math.round(a)}
function R(n){n=Math.round(+n||0);var s=n<0?'-':'';n=Math.abs(n).toString();var l=n.slice(-3),r=n.slice(0,-3);if(r)l=r.replace(/\B(?=(\d{2})+(?!\d))/g,',')+','+l;return s+'₹'+l}
function N(n){return Math.round(+n||0).toLocaleString('en-IN')}
function P(n){return(Math.round(n*10)/10)+'%'}
var MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
var FULL=['January','February','March','April','May','June','July','August','September','October','November','December'];
function sum(st){ // st: array of store objects -> combined
  var t={net:0,nootie:0,groom:0,clinic:0},days={},o={net:0,nootie:0,other:0,groom:0,clinic:0,bills:0,units:0,gc:0,vc:0};
  st.forEach(function(s){t.net+=+s.t.net||0;t.nootie+=+s.t.nootie||0;t.groom+=+s.t.groom||0;t.clinic+=+s.t.clinic||0;
    (s.d||[]).forEach(function(x){var r=days[x[0]]=days[x[0]]||[x[0],0,0,0,0,0,0,0,0,0];for(var i=1;i<10;i++)r[i]+=+x[i]||0;
      o.net+=+x[1]||0;o.nootie+=+x[2]||0;o.other+=+x[3]||0;o.groom+=+x[4]||0;o.clinic+=+x[5]||0;o.bills+=+x[6]||0;o.units+=+x[7]||0;o.gc+=+x[8]||0;o.vc+=+x[9]||0})});
  t.food=Math.max(0,t.net-t.nootie-t.groom-t.clinic);
  return {t:t,o:o,days:Object.keys(days).map(function(k){return days[k]}).sort(function(a,b){return a[0]-b[0]})};
}
function stat(pct,tick){return pct>=tick?['On track','ok']:pct>=tick-15?['Close','warn']:['Behind','bad']}
function mount(el,D,opt){
  inject(); opt=opt||{};
  var S={store:opt.store||(opt.ho?'ALL':(D.stores[0]&&D.stores[0].code)),tab:'over',day:0};
  if(S.store!=='ALL'&&!D.stores.some(function(x){return x.code===S.store}))S.store=opt.ho?'ALL':(D.stores[0]&&D.stores[0].code);
  var m=+String(D.month).slice(5,7)-1, dim=D.dim||31, thr=+String(D.through||'').slice(8,10)||0;
  function sel(){return S.store==='ALL'?D.stores:D.stores.filter(function(s){return s.code===S.store})}
  function nm(c){if(c==='ALL')return 'All stores';var s=D.stores.filter(function(x){return x.code===c})[0];return s?s.name:c}
  function calc(st){
    var A=sum(st), dl=thr||A.days.length, left=Math.max(0,dim-dl), tick=dl/dim*100, o=A.o, t=A.t;
    return {A:A,o:o,t:t,dl:dl,left:left,tick:tick,fc:dl?o.net/dl*dim:0,now:dl?o.net/dl:0,need:left?Math.max(0,(t.net-o.net)/left):0,tpd:t.net/dim,behind:t.net*dl/dim-o.net};
  }
  function card(k,c,v,tv){var pct=tv?v*100/tv:0,ss=stat(pct,C.tick);
    return '<div class="sd-c" style="--c:'+c+'"><div class="sd-k">'+k+'</div><div class="sd-v">'+(tv?P(pct):'–')+'</div><div class="sd-bar"><i style="width:'+Math.min(100,pct)+'%"></i><u style="left:'+Math.min(99,C.tick)+'%"></u></div><div class="sd-s">'+L(v)+' of '+L(tv)+'</div>'+(tv?'<span class="sd-tag t-'+ss[1]+'">'+ss[0]+'</span>':'')+'</div>'}
  function kpi(k,c,v,s,bar,red){return '<div class="sd-c" style="--c:'+c+'"><div class="sd-k">'+k+'</div><div class="sd-v'+(red?' red':'')+'">'+v+'</div><div class="sd-s">'+s+'</div>'+(bar!=null?'<div class="sd-bar"><i style="width:'+Math.min(100,bar)+'%"></i><u style="left:'+Math.min(99,C.tick)+'%"></u></div>':'')+'</div>'}
  var C;
  function alerts(){
    var list=[],all=S.store==='ALL',st=sel(),A=D.alerts||{};
    var rows=D.stores.map(function(s){var c=calc([s]);return {s:s,c:c}});
    var mine=rows.filter(function(r){return all||r.s.code===S.store});
    mine.filter(function(r){return r.c.behind>500}).sort(function(a,b){return b.c.behind-a.c.behind}).slice(0,all?3:1).forEach(function(r){list.push(['',(all?e(r.s.name)+': sales ':'Sales ')+R(r.c.behind)+' behind pace'])});
    var gb=mine.filter(function(r){return r.s.t.groom&&r.c.o.groom<r.s.t.groom*r.c.dl/dim}).sort(function(a,b){return(b.s.t.groom*b.c.dl/dim-b.c.o.groom)-(a.s.t.groom*a.c.dl/dim-a.c.o.groom)});
    if(gb.length)list.push(['w',all?gb.length+' store'+(gb.length>1?'s':'')+' behind on grooming, most: '+e(gb[0].s.name):'Grooming behind pace']);
    if(A.reviews){var nr=mine.filter(function(r){return !(A.reviews[r.s.code]>0)}).length;if(nr)list.push(['',all?nr+' of '+mine.length+' stores have no review this month':'No Google review logged this month'])}
    if(A.issues){var iss=A.issues.filter(function(x){return all||x.store===S.store});if(iss.length){var old=Math.max.apply(null,iss.map(function(x){return x.days}));list.push(['w',iss.length+' store issue'+(iss.length>1?'s':'')+' overdue, oldest '+old+' days'])}}
    if(A.vet){var nv=mine.filter(function(r){return r.s.t.clinic>=50000&&!A.vet[r.s.code]}).length;if(nv)list.push(['w',all?nv+' store'+(nv>1?'s have':' has')+' not started the vet log':'Vet log not started this month'])}
    return list.length?'<div class="sd-al">'+list.map(function(a){return '<div class="sd-a '+a[0]+'">'+a[1]+'</div>'}).join('')+'</div>':'';
  }
  function bars(){
    var ds=C.A.days, W=600,H=150,pad=16, n=dim, bw=(W-pad*2)/n, mx=Math.max(C.need,C.tpd,Math.max.apply(null,ds.map(function(x){return x[1]}).concat([1])))*1.1;
    var y=function(v){return H-18-(Math.max(0,v)/mx)*(H-30)};
    var h='<svg viewBox="0 0 '+W+' '+H+'" width="100%" style="display:block" preserveAspectRatio="xMidYMid meet">';
    ds.forEach(function(x){var on=S.day===x[0],g=C.need&&x[1]>=C.need;h+='<rect data-d="'+x[0]+'" x="'+(pad+(x[0]-1)*bw+bw*.15)+'" y="'+y(x[1])+'" width="'+(bw*.7)+'" height="'+Math.max(1,H-18-y(x[1]))+'" rx="2" fill="'+(g?'#0F8A55':'#E8431F')+'" opacity="'+(S.day&&!on?.45:1)+'" style="cursor:pointer"/>'});
    for(var d=1;d<=n;d++)if(d===1||d%5===0||d===n)h+='<text x="'+(pad+(d-.5)*bw)+'" y="'+(H-5)+'" text-anchor="middle">'+d+'</text>';
    h+='<line x1="'+pad+'" x2="'+(W-pad)+'" y1="'+y(C.tpd)+'" y2="'+y(C.tpd)+'" stroke="#6B7280" stroke-dasharray="4 3" stroke-width="1"/>';
    if(C.left)h+='<line x1="'+pad+'" x2="'+(W-pad)+'" y1="'+y(C.need)+'" y2="'+y(C.need)+'" stroke="#C0262D" stroke-dasharray="5 3" stroke-width="1.2"/>';
    return h+'</svg>';
  }
  function dayLine(){var x=C.A.days.filter(function(r){return r[0]===S.day})[0];if(!x)return 'Tap a bar to see that day.';
    return '<b>'+x[0]+' '+MON[m]+': '+R(x[1])+'</b> · Nootie '+L(x[2])+' · Food and 3PL '+L(x[3])+' · Grooming '+L(x[4])+' · Clinic '+L(x[5])+' · '+N(x[6])+' bills'}
  function donut(){
    var o=C.o,parts=[['Nootie','#E8431F',o.nootie],['Other brands','#2B66E0',o.other],['Grooming','#7C3AED',o.groom],['Clinic','#0F8A55',o.clinic]],tot=parts.reduce(function(a,p){return a+Math.max(0,p[2])},0)||1;
    var a0=-Math.PI/2,R0=46,r0=30,h='<svg viewBox="0 0 110 110" width="112" height="112" style="flex:0 0 auto">';
    parts.forEach(function(p){var v=Math.max(0,p[2])/tot;if(v<=0)return;var a1=a0+v*Math.PI*2-1e-4,lg=v>.5?1:0;
      var pt=function(r,a){return (55+r*Math.cos(a)).toFixed(2)+' '+(55+r*Math.sin(a)).toFixed(2)};
      h+='<path d="M'+pt(R0,a0)+' A'+R0+' '+R0+' 0 '+lg+' 1 '+pt(R0,a1)+' L'+pt(r0,a1)+' A'+r0+' '+r0+' 0 '+lg+' 0 '+pt(r0,a0)+' Z" fill="'+p[1]+'"/>';a0=a1+1e-4});
    h+='<text x="55" y="54" text-anchor="middle" style="font-size:11px;font-weight:700;fill:#111827">'+L(o.net)+'</text><text x="55" y="66" text-anchor="middle" style="font-size:7.5px">'+e(nm(S.store))+'</text></svg>';
    return '<div class="sd-mix">'+h+'<table>'+parts.map(function(p){return '<tr><td><span class="sd-dot" style="background:'+p[1]+'"></span>'+p[0]+'</td><td class="n"><b>'+P(p[2]*100/tot)+'</b></td><td class="n" style="color:var(--mut)">'+L(p[2])+'</td></tr>'}).join('')+'</table></div>';
  }
  function pcCls(p,tick){var s=stat(p,tick);return s[1]}
  function over(){
    var o=C.o,t=C.t,h='<div class="sd-h">'+FULL[m]+' target achievement <span>tick mark = share of the month in the data</span></div><div class="sd-g5">'+
      card('Total','var(--sd-tot)',o.net,t.net)+card('Food and 3PL','var(--sd-food)',o.other,t.food)+card('Nootie','var(--sd-noo)',o.nootie,t.nootie)+card('Grooming','var(--sd-gr)',o.groom,t.groom)+card('Clinic and vet','var(--sd-cl)',o.clinic,t.clinic)+'</div>';
    h+='<div class="sd-g4" style="margin-top:8px">'+
      kpi('Sales so far','var(--sd-tot)',L(o.net),P(t.net?o.net*100/t.net:0)+' of '+L(t.net)+' target',t.net?o.net*100/t.net:0)+
      kpi('Month-end forecast','var(--sd-food)',L(C.fc),P(t.net?C.fc*100/t.net:0)+' of target at this pace',null,C.fc<t.net)+
      kpi('Needed per day','var(--sd-noo)',C.left?L(C.need):'–',C.left?'now doing '+L(C.now)+' a day':'Month complete')+
      kpi('Nootie','var(--sd-gr)',L(o.nootie),P(o.net?o.nootie*100/o.net:0)+' of sales · '+P(t.nootie?o.nootie*100/t.nootie:0)+' of target',t.nootie?o.nootie*100/t.nootie:0)+
      kpi('Grooming','var(--sd-gr)',L(o.groom),P(t.groom?o.groom*100/t.groom:0)+' of target · '+N(o.gc)+' groomings',t.groom?o.groom*100/t.groom:0)+
      kpi('Clinic and vet','var(--sd-cl)',L(o.clinic),P(o.net?o.clinic*100/o.net:0)+' of sales · '+N(o.vc)+' vet cases')+
      kpi('Bills','var(--sd-food)',N(o.bills),o.units?N(o.units)+' units sold':N(o.gc)+' groomings · '+N(o.vc)+' vet cases')+
      kpi('Average bill','var(--sd-noo)',o.bills?R(o.net/o.bills):'–',o.bills&&o.units?(o.units/o.bills).toFixed(2)+' items per bill':'')+'</div>';
    h+=alerts();
    if(C.A.days.length)h+='<div class="sd-row2" style="margin-top:12px"><div class="sd-box"><div class="sd-h" style="margin-top:0">Sales day by day <span>green = day met what is now needed</span></div>'+bars()+
      '<div class="sd-leg"><span>- - Target per day '+L(C.tpd)+'</span>'+(C.left?'<span style="color:var(--bad)">- - Needed per day now '+L(C.need)+'</span>':'')+'</div><div class="sd-day" id="sd-day">'+dayLine()+'</div></div>'+
      '<div class="sd-box"><div class="sd-h" style="margin-top:0">Sales mix</div>'+donut()+'</div></div>';
    return h;
  }
  function rowsFor(){return D.stores.map(function(s){return {s:s,c:calc([s])}})}
  function targets(){
    var rs=S.store==='ALL'?rowsFor():rowsFor().filter(function(r){return r.s.code===S.store});
    var cell=function(v,tv,tick){if(!tv)return '<td>–</td>';var p=v*100/tv;return '<td title="'+L(v)+' of '+L(tv)+'"><span class="pc '+pcCls(p,tick)+'">'+P(p)+'</span><div class="sd-s">'+L(v)+' / '+L(tv)+'</div></td>'};
    var line=function(name,c,cls,go){var t=c.t,o=c.o;return '<tr class="'+(cls||'')+'"'+(go?' data-st="'+go+'"':'')+'><td>'+e(name)+'</td>'+cell(o.net,t.net,c.tick)+cell(o.other,t.food,c.tick)+cell(o.nootie,t.nootie,c.tick)+cell(o.groom,t.groom,c.tick)+cell(o.clinic,t.clinic,c.tick)+'</tr>'};
    var h='<div class="sd-h" style="margin-top:0">'+FULL[m]+' targets by store and head <span>colour against the share of the month passed ('+P(C.tick)+')</span></div><div class="sd-tw"><table class="sd-t"><thead><tr><th>Store</th><th>Total</th><th>Food and 3PL</th><th>Nootie</th><th>Grooming</th><th>Clinic and vet</th></tr></thead><tbody>';
    rs.forEach(function(r){h+=line(r.s.name,r.c,opt.ho&&S.store==='ALL'?'go':'',opt.ho&&S.store==='ALL'?r.s.code:'')});
    if(S.store==='ALL')h+=line('All stores',C,'tot');
    return h+'</tbody></table></div>';
  }
  function stores(){
    var rs=rowsFor().sort(function(a,b){return(b.c.o.net/(b.s.t.net||1))-(a.c.o.net/(a.s.t.net||1))});
    var h='<div class="sd-h" style="margin-top:0">Store scorecard <span>tap a store to open it</span></div><div class="sd-tw"><table class="sd-t"><thead><tr><th>Store</th><th>Sales</th><th>Of target</th><th>Forecast</th><th>Behind pace</th><th>Needed / day</th><th>Nootie share</th><th>Avg bill</th><th>Items / bill</th><th>Groomings</th><th>Vet cases</th></tr></thead><tbody>';
    rs.forEach(function(r){var c=r.c,o=c.o,p=c.t.net?o.net*100/c.t.net:0;
      h+='<tr class="go" data-st="'+r.s.code+'"><td>'+e(r.s.name)+'</td><td>'+L(o.net)+'</td><td><span class="pc '+pcCls(p,c.tick)+'">'+P(p)+'</span></td><td>'+L(c.fc)+'</td><td>'+(c.behind>0?'<span class="pc bad">'+L(c.behind)+'</span>':'<span class="pc ok">Ahead '+L(-c.behind)+'</span>')+'</td><td>'+(c.left?L(c.need):'–')+'</td><td>'+P(o.net?o.nootie*100/o.net:0)+'</td><td>'+(o.bills?R(o.net/o.bills):'–')+'</td><td>'+(o.bills?(o.units/o.bills).toFixed(2):'–')+'</td><td>'+N(o.gc)+'</td><td>'+N(o.vc)+'</td></tr>'});
    var o=C.o;h+='<tr class="tot"><td>All stores</td><td>'+L(o.net)+'</td><td>'+P(C.t.net?o.net*100/C.t.net:0)+'</td><td>'+L(C.fc)+'</td><td>'+(C.behind>0?L(C.behind):'–')+'</td><td>'+(C.left?L(C.need):'–')+'</td><td>'+P(o.net?o.nootie*100/o.net:0)+'</td><td>'+(o.bills?R(o.net/o.bills):'–')+'</td><td>'+(o.bills?(o.units/o.bills).toFixed(2):'–')+'</td><td>'+N(o.gc)+'</td><td>'+N(o.vc)+'</td></tr>';
    return h+'</tbody></table></div>';
  }
  function daily(){
    var h='<div class="sd-h" style="margin-top:0">Day by day <span>against the daily target of '+L(C.tpd)+'</span></div><div class="sd-tw"><table class="sd-t"><thead><tr><th>Day</th><th>Total</th><th>vs target</th><th>Nootie</th><th>Food and 3PL</th><th>Grooming</th><th>Clinic</th><th>Bills</th><th>Avg bill</th></tr></thead><tbody>';
    C.A.days.slice().reverse().forEach(function(x){var df=x[1]-C.tpd;h+='<tr><td>'+x[0]+' '+MON[m]+'</td><td><b>'+R(x[1])+'</b></td><td><span class="pc '+(df>=0?'ok':'bad')+'">'+(df>=0?'+':'')+L(df)+'</span></td><td>'+L(x[2])+'</td><td>'+L(x[3])+'</td><td>'+L(x[4])+'</td><td>'+L(x[5])+'</td><td>'+N(x[6])+'</td><td>'+(x[6]?R(x[1]/x[6]):'–')+'</td></tr>'});
    return h+'</tbody></table></div>';
  }
  function draw(){
    C=calc(sel());
    var tabs=[['over','Overview'],['tgt','Targets']].concat(opt.ho&&S.store==='ALL'?[['st','Store scorecard']]:[]).concat([['day','Day by day']]);
    if(S.tab==='st'&&!(opt.ho&&S.store==='ALL'))S.tab='over';
    var h='<div class="sd"><div class="sd-top"><span class="sd-pill">Sales up to <b>'+(thr?thr+' '+MON[m]:'–')+'</b></span><span class="sd-pill">Days loaded <b>'+C.dl+' of '+dim+'</b></span><span class="sd-pill">From the billing register</span></div>';
    if(opt.ho)h+='<div class="sd-chips">'+[{code:'ALL',name:'All stores'}].concat(D.stores).map(function(s){return '<button class="sd-chip'+(S.store===s.code?' on':'')+'" data-st="'+s.code+'">'+e(s.name)+'</button>'}).join('')+'</div>';
    if(D.months&&D.months.length>1&&opt.onMonth)h+='<div class="sd-chips">'+D.months.map(function(ym){return '<button class="sd-chip'+(ym===D.month?' on':'')+'" data-ym="'+ym+'">'+MON[+ym.slice(5,7)-1]+' '+ym.slice(0,4)+'</button>'}).join('')+'</div>';
    h+='<div class="sd-tabs">'+tabs.map(function(t){return '<button class="sd-tab'+(S.tab===t[0]?' on':'')+'" data-tab="'+t[0]+'">'+t[1]+'</button>'}).join('')+'</div>';
    if(!C.A.days.length&&S.tab!=='tgt')h+='<div class="sd-box" style="margin-bottom:8px;color:var(--ink2);font-size:13px">No '+FULL[m]+' sales are loaded yet. Each day shows here once the billing register for it is loaded.</div>';
    h+=S.tab==='over'?over():S.tab==='tgt'?targets():S.tab==='st'?stores():daily();
    h+='<div class="sd-note">'+(D.monthTargets?'Targets set for '+FULL[m]+'. ':'Targets come from the store list. ')+'Food and 3PL target is the store total target less the Nootie, grooming and clinic targets. Forecast assumes the rest of the month runs at the pace so far.</div></div>';
    el.innerHTML=h;
  }
  el.onclick=function(ev){
    var t=ev.target.closest('[data-tab]');if(t){S.tab=t.getAttribute('data-tab');draw();return}
    t=ev.target.closest('[data-st]');if(t&&opt.ho){S.store=t.getAttribute('data-st');S.day=0;if(S.tab==='st'||S.tab==='tgt')S.tab=S.tab==='st'?'over':S.tab;draw();return}
    t=ev.target.closest('[data-ym]');if(t&&opt.onMonth){var ym=t.getAttribute('data-ym');if(ym!==D.month){S.day=0;el.style.opacity=.55;opt.onMonth(ym)}return}
    t=ev.target.closest('rect[data-d]');if(t){var d=+t.getAttribute('data-d');S.day=S.day===d?0:d;draw();return}
  };
  draw();
  return {set:function(nd){D=nd;m=+String(D.month).slice(5,7)-1;dim=D.dim||31;thr=+String(D.through||'').slice(8,10)||0;el.style.opacity='';
    if(S.store!=='ALL'&&!D.stores.some(function(x){return x.code===S.store}))S.store=opt.ho?'ALL':(D.stores[0]&&D.stores[0].code);draw()},
    store:function(c){S.store=c;draw()}};
}
window.SDB={mount:mount};
})();
