(function(){
'use strict';
var CFG=window.PP_CONFIG||{}, API=CFG.apiUrl||'', DEMO=!!CFG.demo;
var tok=sessionStorage.getItem('pp_tok')||'', me=null;
try{ me=JSON.parse(sessionStorage.getItem('pp_me')||'null'); }catch(e){ me=null; }
var $=function(id){return document.getElementById(id)};
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function inr(n){n=Number(n);return isFinite(n)?'₹'+n.toLocaleString('en-IN',{maximumFractionDigits:0}):''}
function inrk(n){n=Number(n);if(!isFinite(n))return '';return n>=1e7?'₹'+(n/1e7).toFixed(2)+' Cr':n>=1e5?'₹'+(n/1e5).toFixed(2)+' L':inr(n)}
function toast(m){var t=document.createElement('div');t.id='toast';t.textContent=m;document.body.appendChild(t);setTimeout(function(){t.remove()},2600)}
var IC={trash:'<path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="M6 7l1 13h10l1-13"/>',archive:'<rect x="3" y="4" width="18" height="4" rx="1"/><path d="M5 8v11a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8"/><path d="M10 12h4"/>',undo:'<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>',bag:'<path d="M5 8h14l-1 12H6zM9 8V6a3 3 0 016 0v2"/>',key:'<path d="M14 10a4 4 0 11-1.2-2.8L21 7v3h-2v2h-2v2h-3.2"/>',edit:'<path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4"/>',plus:'<path d="M12 5v14M5 12h14"/>',home:'<path d="M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10"/>',bank:'<path d="M3 10l9-6 9 6M5 10v8M9 10v8M15 10v8M19 10v8M3 20h18"/>',receipt:'<path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6"/>',wallet:'<path d="M3 7h16a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2zM3 7l12-3v3M16 14h2"/>',chart:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',camera:'<path d="M4 8h3l2-3h6l2 3h3v11H4zM12 17a3.5 3.5 0 100-7 3.5 3.5 0 000 7z"/>',tool:'<path d="M14 6a4 4 0 005 5l-9 9a2.1 2.1 0 01-3-3zM14 6l3-3 4 4-3 3"/>',box:'<path d="M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10"/>',pin:'<path d="M12 21s7-6.5 7-12a7 7 0 10-14 0c0 5.5 7 12 7 12zM12 11.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5z"/>',cal:'<path d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4"/>',target:'<path d="M12 21a9 9 0 100-18 9 9 0 000 18zM12 16a4 4 0 100-8 4 4 0 000 8z"/>',star:'<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',chat:'<path d="M4 5h16v11H9l-5 4z"/>',refresh:'<path d="M20 11a8 8 0 10-2.3 5.7M20 4v7h-7"/>',menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',logout:'<path d="M15 4h4a1 1 0 011 1v14a1 1 0 01-1 1h-4M10 8l-4 4 4 4M6 12h10"/>',check:'<path d="M5 12l5 5 9-10"/>',users:'<path d="M16 19v-1a4 4 0 00-4-4H7a4 4 0 00-4 4v1M9.5 10a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM21 19v-1a4 4 0 00-3-3.9M16 3.2a3.5 3.5 0 010 6.6"/>'};
function ic(n,c){return '<svg class="i '+(c||'')+'" viewBox="0 0 24 24">'+(IC[n]||'')+'</svg>'}

/* ---------- api ---------- */
var FRESH=0;
function call(action,params){
  if(DEMO) return window.PPDemo.call(action,params||{},{me:me});
  var fr=(FRESH&&Date.now()-FRESH<4000)?{fresh:1}:{};
  var body=JSON.stringify(Object.assign({action:action,token:tok},params||{},fr));
  return fetch(API,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:body}).then(function(r){return r.json()}).then(function(j){
    if(!j.ok){ if(/^SESSION/.test(j.error||'')){ logout(); } throw new Error(String(j.error||'Something went wrong.').replace(/^SESSION: /,'')); }
    return j;
  });
}
function logout(){ tok=''; me=null; sessionStorage.clear(); $('app').classList.add('hide'); $('login').classList.remove('hide'); }

/* ---------- views ---------- */
var HO=['Owner','Head Office'];
var VIEWS=[
 {k:'overview',t:'Overview',i:'home',d:'How every store is doing today'},
 {k:'sales',t:'Sales dashboard',i:'chart',ho:1,d:'Sales against target for every store, from the billing register'},
 {sec:'Money',ho:1},
 {k:'cash',t:'Cash & deposits',i:'bank',ho:1,d:'Daily cash counts and bank deposits to verify',money:['Cash Sales','Cash Expenses','Deposited','Expected Cash','Counted Cash','Difference'],status:['Submitted','Verified','Query'],act:'cash'},
 {k:'expenses',t:'Store expenses',i:'receipt',ho:1,d:'Expenses logged by stores',money:['Amount'],status:['Logged','Verified','Rejected'],act:'exp'},
 {k:'drr',t:'Daily sales',i:'chart',ho:1,d:'Daily revenue report for every store',money:['Total Sale','Online','Cash','Expense','Grooming Amount','Clinic Amount','Banking','Cash In Counter','MTD Sales','Target']},
 {sec:'Stores'},
 {k:'photos',t:'Store photos',i:'camera',ho:1,d:'Daily display, counter and staff photos',cards:1},
 {k:'issues',t:'Store issues',i:'tool',ho:1,d:'Problems raised by stores. Update the status and the store sees it.',status:['Open','Assigned','In Progress','Resolved','Closed','Rejected'],act:'upd',kind:'issue'},
 {k:'supplies',t:'Store supplies',i:'box',ho:1,d:'Supply requests from stores. Update the status and the store sees it.',status:['Open','Approved','Ordered','Dispatched','Delivered','Rejected'],act:'upd',kind:'supply'},
 {k:'demands',t:'Stock demands',i:'bag',ho:1,d:'Products stores asked for. Add the PO number and it turns Fulfilled when the store receives that PO.',status:['Open','Approved','PO Raised','Dispatched','Fulfilled','Rejected'],act:'upd',kind:'demand'},
 {sec:'People'},
 {k:'incentives',t:'Incentives',i:'target',d:'Incentive entries by store and person',money:['Amount'],status:['Pending','Approved','Rejected']},
 {k:'reviews',t:'Google reviews',i:'star',d:'Reviews staff say they earned. Verify them for incentives.',status:['Pending','Verified','Rejected'],act:'review'},
 {k:'tickets',t:'Help desk',i:'chat',d:'Questions and requests from staff',status:['Open','In Progress','Resolved','Closed'],act:'ticket'},
 {k:'people',t:'People',i:'users',d:'Add, edit or deactivate staff, and reset a password',custom:1}
];
function isHO(){return me&&me.roles.some(function(r){return HO.indexOf(r)>=0})}
function allowed(v){return !v.ho||isHO()}
var cur='overview', filt={}, imgCache={}, imgQueue=[], imgBusy=0, rtok=0, rowsState=[], lastRes=null, OV=null;

function buildNav(){
  var h='', pend=OV&&OV.badges||{};
  VIEWS.forEach(function(v,idx){
    if(v.sec){ var any=false; for(var j=idx+1;j<VIEWS.length&&!VIEWS[j].sec;j++){ if(allowed(VIEWS[j])) any=true; } if(any) h+='<div class="sec">'+esc(v.sec)+'</div>'; return; }
    if(!allowed(v)) return;
    h+='<a data-k="'+v.k+'" class="'+(cur===v.k?'on':'')+'">'+ic(v.i)+esc(v.t)+(pend[v.k]?'<em>'+pend[v.k]+'</em>':'')+'</a>';
  });
  $('nav').innerHTML=h;
  $('nav').querySelectorAll('a[data-k]').forEach(function(a){a.onclick=function(){go(a.getAttribute('data-k'));$('side').classList.remove('open')}});
}
function go(k){ cur=k; filt={offset:0}; buildNav(); render(); window.scrollTo(0,0); }
function vOf(k){return VIEWS.filter(function(v){return v.k===k})[0]}
function skel(rows){var h='<div class="grid g4">';for(var i=0;i<4;i++)h+='<div class="card kpi"><div class="sk" style="height:12px;width:50%"></div><div class="sk" style="height:28px;width:70%;margin:10px 0 6px"></div><div class="sk" style="height:11px;width:40%"></div></div>';h+='</div><div class="card" style="margin-top:16px">';for(i=0;i<(rows||6);i++)h+='<div class="sk" style="height:16px;margin:14px 0"></div>';return h+'</div>'}

function render(){
  rtok++; var v=vOf(cur); $('title').textContent=v.t; $('sub').textContent=v.d||'';
  $('body').innerHTML=skel();
  if(cur==='overview') return overview();
  if(cur==='sales') return salesPage();
  if(cur==='people') return people();
  list(false);
}
$('reload').innerHTML=ic('refresh')+'<span>Refresh</span>'; $('menu').innerHTML=ic('menu'); $('out').innerHTML=ic('logout');
$('reload').onclick=function(){ FRESH=Date.now(); render(); };
$('menu').onclick=function(){ $('side').classList.toggle('open'); };
$('out').onclick=logout;

/* ---------- sales dashboard ---------- */
var SDM='', sdApi=null;
function salesPage(){
  var my=rtok;
  call('salesDash',{month:SDM}).then(function(r){
    if(my!==rtok) return;
    $('body').innerHTML='<div class="card" style="padding:14px"><div id="sdbx"></div></div>';
    sdApi=SDB.mount($('sdbx'),r,{ho:true,store:'ALL',onMonth:function(ym){SDM=ym;var m2=rtok;call('salesDash',{month:ym}).then(function(x){if(m2===rtok&&$('sdbx'))sdApi.set(x)}).catch(showErr)}});
  }).catch(showErr);
}
/* ---------- overview ---------- */
function regDay(d){var m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(String(d||''));return m?(+m[3])+' '+['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][+m[2]-1]:'–'}
function kpi(icn,bg,fg,k,v,s,extra){ return '<div class="card kpi"><div class="k"><span class="ic" style="background:'+bg+';color:'+fg+'">'+ic(icn)+'</span>'+esc(k)+'</div><div class="v">'+v+'</div><div class="s">'+s+'</div>'+(extra||'')+'</div>' }
function tile(n,l,k,hot,icn){ return '<div class="card tile'+(hot&&n>0?' hot':'')+'" data-go="'+k+'"><span class="ic" style="width:38px;height:38px;border-radius:11px;background:'+(hot&&n>0?'#FFF1EA':'#F1F3F6')+';color:'+(hot&&n>0?'var(--brand)':'#6B7280')+'">'+ic(icn)+'</span><div><div class="n">'+esc(n)+'</div><div class="l">'+esc(l)+'</div></div></div>'; }
function overview(){
  var my=rtok;
  call('webOverview').then(function(o){
    if(my!==rtok) return; OV=o;
    var b=o.badges||{cash:(o.cashToSend||0)+(o.cashQuery||0),expenses:o.expLogged,reimb:o.reimbPending,issues:o.issuesOpen,supplies:o.suppliesOpen,demands:o.demandsOpen,leave:o.leavePending,tickets:o.ticketsOpen,reviews:o.reviewsPending}; OV.badges=b; buildNav();
    $('sub').textContent=o.today+' · '+o.storeCount+' stores';
    var h='';
    if(o.ho){
      h+='<div class="grid g4">'+
       kpi('receipt','#FFF1EA','var(--brand)','Sales today',inrk(o.saleToday),o.storesReported+' of '+o.storeCount+' stores have reported','<div class="bar"><i style="width:'+Math.round(o.storesReported*100/Math.max(1,o.storeCount))+'%"></i></div>')+
       kpi('chart','#E8EFFD','var(--clin)','Sales this month',inrk(o.regMonth!=null?o.regMonth:o.saleMonth),(o.regMonth!=null?'Register to '+regDay(o.regThrough)+' · store reports '+(inrk(o.saleMonth)||'₹0'):'')+(o.monthTarget?(o.regMonth!=null?' · ':'')+Math.round((o.regMonth!=null?o.regMonth:o.saleMonth)*100/o.monthTarget)+'% of '+inrk(o.monthTarget)+' target':(o.regMonth!=null?'':'All stores combined')),o.monthTarget?'<div class="bar"><i style="width:'+Math.min(100,Math.round((o.regMonth!=null?o.regMonth:o.saleMonth)*100/o.monthTarget))+'%"></i></div>':'')+
       kpi('bank','#E7F6EE','var(--ok)','Banked today',inrk(o.bankedToday),'Cash deposited today')+
       kpi('wallet','#F1F3F6','#6B7280','Deposited this month',inrk(o.depositedMonth),'Verified and unverified')+'</div>';
    }
    h+='<div class="sech">Needs your action</div><div class="tiles">';
    if(o.ho){
      h+=tile(o.cashToSend,'Cash entries to verify','cash',1,'bank')+tile(o.cashQuery,'Cash entries with a query','cash',1,'bank')+tile(o.expLogged,'Expenses to verify','expenses',1,'receipt')+tile(o.issuesOpen,'Open store issues','issues',1,'tool')+tile(o.suppliesOpen,'Open supply requests','supplies',1,'box')+tile(o.demandsOpen,'Open stock demands','demands',1,'bag');
    }
    h+=tile(o.ticketsOpen,'Help desk open','tickets',1,'chat')+tile(o.reviewsPending,'Reviews to check','reviews',1,'star');
    h+='</div>';
    if(o.ho&&o.stores&&o.stores.length){
      h+='<div class="sech">Stores today</div><div class="card" style="padding:0"><div class="tw" style="max-height:none"><table><thead><tr><th>Store</th><th class="num">Sales today</th><th class="num">This month</th><th>Against target</th><th>Cash banking</th><th class="num">Open issues</th><th>Checked in</th></tr></thead><tbody>'+
        o.stores.map(function(s){var pc=s.target?Math.round(s.mtd*100/s.exp):0,cls=pc>=95?'t-ok':pc>=80?'t-warn':'t-bad';
          return '<tr class="go" data-store="'+esc(s.code)+'"><td class="nm">'+esc(s.name)+'</td><td class="num">'+(s.reported?inr(s.today):'<span class="tag t-warn">Pending</span>')+'</td><td class="num">'+inrk(s.mtd)+'</td><td><div class="pb"><div class="bar'+(pc>=95?' g':'')+'"><i style="width:'+Math.min(100,pc)+'%"></i></div><span>'+pc+'%</span></div></td><td>'+(s.banked?'<span class="tag t-ok">Banked</span>':'<span class="tag t-mut">Not yet</span>')+'</td><td class="num">'+(s.issues?'<span class="tag t-warn">'+s.issues+'</span>':'<span class="mut">0</span>')+'</td><td>'+s.present+' of '+s.staff+'</td></tr>'}).join('')+'</tbody></table></div></div>';
    }
    if(o.ho) h+='<div class="sech">Today</div><div class="tiles">'+tile(o.photoSets,'Photo sets today','photos',0,'camera')+'</div>';
    $('body').innerHTML=h;
    $('body').querySelectorAll('[data-go]').forEach(function(t){t.onclick=function(){go(t.getAttribute('data-go'))}});
    $('body').querySelectorAll('tr[data-store]').forEach(function(t){t.onclick=function(){cur='drr';filt={store:t.getAttribute('data-store'),offset:0};buildNav();render()}});
  }).catch(showErr);
}
function showErr(e){ $('body').innerHTML='<div class="card empty" style="color:var(--bad)">'+esc(e.message)+'</div>'; }

/* ---------- lists ---------- */
function list(append){
  var v=vOf(cur), my=rtok;
  var p={view:cur,store:filt.store||'',from:filt.from||'',to:filt.to||'',status:filt.status||'',q:filt.q||'',offset:append?rowsState.length:0,limit:40};
  call('webView',p).then(function(r){
    if(my!==rtok) return;
    lastRes=r; rowsState=append?rowsState.concat(r.rows):r.rows;
    if(!append) drawShell(v,r);
    drawRows(v,r);
  }).catch(showErr);
}
function drawShell(v,r){
  var h='<div class="card" style="padding:0;overflow:hidden"><div class="tbar"><select id="fs"><option value="">All stores</option>'+(r.stores||[]).map(function(s){return '<option value="'+esc(s.code)+'"'+(filt.store===s.code?' selected':'')+'>'+esc(s.name)+'</option>'}).join('')+'</select>';
  h+='<input type="date" id="ff" value="'+esc(filt.from||'')+'" title="From"><input type="date" id="ft" value="'+esc(filt.to||'')+'" title="To">';
  if(v.status) h+='<select id="fst"><option value="">Any status</option>'+v.status.map(function(s){return '<option'+(filt.status===s?' selected':'')+'>'+esc(s)+'</option>'}).join('')+'</select>';
  h+='<input id="fq" placeholder="Search" value="'+esc(filt.q||'')+'"><button class="btn sec sm" id="fclr">Clear</button></div><div id="res"></div></div>';
  $('body').innerHTML=h;
  var apply=function(){ filt={store:$('fs').value,from:$('ff').value,to:$('ft').value,status:$('fst')?$('fst').value:'',q:$('fq').value.trim()}; $('res').innerHTML='<div style="padding:16px">'+skel(4).split('</div><div class="card"')[0].slice(0,0)+'<div class="sk" style="height:16px;margin:12px 0"></div><div class="sk" style="height:16px;margin:12px 0"></div><div class="sk" style="height:16px;margin:12px 0"></div></div>'; list(false); };
  ['fs','ff','ft','fst'].forEach(function(id){ if($(id)) $(id).onchange=apply; }); $('fq').onkeydown=function(e){if(e.key==='Enter')apply()}; $('fq').onchange=apply;
  $('fclr').onclick=function(){ filt={}; render(); };
}
function tag(s){
  var t=String(s||''), c='t-mut';
  if(/^(Verified|Approved|Paid|Resolved|Closed|Present|Delivered|Fulfilled|Done|Yes|Active)/i.test(t)) c='t-ok';
  else if(/^(Rejected|Query|Absent|Short|Resigned|Inactive|Cancelled)/i.test(t)) c='t-bad';
  else if(/^(Pending|Submitted|Open|Logged|Late|Half|Notice)/i.test(t)) c='t-warn';
  else if(/^(In Progress|Ordered|Assigned|PO Raised|Dispatched)/i.test(t)) c='t-c';
  return t?'<span class="tag '+c+'">'+esc(t)+'</span>':'';
}
function cellHtml(v,col,val){
  if(col==='Status'||/ OK \(HO\)$/.test(col)||col==='HOStatus') return tag(val);
  if(v.money&&v.money.indexOf(col)>=0&&val!==''&&!isNaN(Number(val))){
    var n=Number(val), cls=(col==='Difference'&&n!==0)?' style="color:var(--bad);font-weight:700"':'';
    return '<span'+cls+'>'+inr(n)+'</span>';
  }
  return esc(val);
}
function picsHtml(imgs){
  if(!imgs.length) return '<span class="mut">–</span>';
  return '<div class="pics">'+imgs.map(function(im){return '<figure class="pic"><img class="th ph" data-id="'+esc(im.id)+'" data-l="'+esc(im.l)+'" alt="'+esc(im.l)+'"><figcaption>'+esc(im.l)+'</figcaption></figure>'}).join('')+'</div>';
}
function actsHtml(v,idx,row){
  if(!v.act) return '';
  var si=lastRes.cols.indexOf('Status'), st=String(row.f[si>=0?si:0]||'');
  var b=function(label,cls,a){return '<button class="btn sm '+cls+'" data-a="'+a+'" data-i="'+idx+'">'+label+'</button>'};
  if(v.act==='cash'&&(st==='Submitted'||st==='Query')) return '<div class="acts">'+b('Verify','ok','Verified')+b('Query','sec','Query')+'</div>';
  if(v.act==='exp'&&(st==='Logged'||st==='')) return '<div class="acts">'+b('Verify','ok','Verified')+b('Reject','bad','Rejected')+'</div>';
  if(v.act==='reimb'&&st==='Pending') return '<div class="acts">'+b('Approve','ok','Approved')+b('Reject','bad','Rejected')+'</div>';
  if(v.act==='reimb'&&st==='Approved') return '<div class="acts">'+b('Mark paid','','Paid')+'</div>';
  if(v.act==='leave'&&st==='Pending') return '<div class="acts">'+b('Approve','ok','Approved')+b('Reject','bad','Rejected')+'</div>';
  if(v.act==='ticket'&&(st==='Open'||st==='In Progress')) return '<div class="acts">'+b('Reply','ok','Resolved')+b('In progress','sec','In Progress')+'</div>';
  if(v.act==='review'&&st==='Pending') return '<div class="acts">'+b('Verify','ok','Verified')+b('Reject','bad','Rejected')+'</div>';
  if(v.act==='upd'&&st!=='Cancelled') return '<div class="acts">'+b('Update','sec','__upd')+'</div>';
  return '';
}
function drawRows(v,r){
  var host=$('res'); if(!host) return;
  if(!rowsState.length){ host.innerHTML='<div class="empty">'+ic('check','big')+'<div class="b" style="margin-top:6px">Nothing here</div>No entries match these filters.</div>'; return; }
  var h='';
  if(v.cards){
    h='<div class="cards">'+rowsState.map(function(row){
      var f=row.f, c=r.cols, ix=function(n){return f[c.indexOf(n)]};
      return '<div class="pcard"><h4>'+esc(ix('Store'))+'</h4><div class="m">'+esc(ix('Date'))+' · by '+esc(ix('Filled By'))+(ix('Note')?' · '+esc(ix('Note')):'')+'</div>'+picsHtml(row.img)+
        '<div class="row" style="margin-top:12px;gap:6px">'+['Display OK (HO)','Counter OK (HO)','Staff OK (HO)'].map(function(n){return ix(n)?'<span class="xs mut">'+esc(n.replace(' OK (HO)',''))+'</span>'+tag(ix(n)):''}).join('')+'</div>'+(ix('HO Remark')?'<div class="m" style="margin:8px 0 0">'+esc(ix('HO Remark'))+'</div>':'')+'</div>';
    }).join('')+'</div>';
  } else {
    var hasImg=rowsState.some(function(x){return x.img.length}), hasAct=!!v.act;
    h='<div class="tw"><table><thead><tr>'+(hasImg?'<th>Pictures</th>':'')+r.cols.map(function(c){return '<th'+(v.money&&v.money.indexOf(c)>=0?' class="num"':'')+'>'+esc(c)+'</th>'}).join('')+(hasAct?'<th class="ac"></th>':'')+'</tr></thead><tbody>'+
      rowsState.map(function(row,i){
        return '<tr>'+(hasImg?'<td>'+picsHtml(row.img)+'</td>':'')+row.f.map(function(val,j){
          var col=r.cols[j], isNum=v.money&&v.money.indexOf(col)>=0, long=/Description|Details|Problem|Note|Remark|Reply|Subject|Reason/.test(col);
          return '<td class="'+(isNum?'num':long?'long':col==='ID'?'id':(col==='Store'||col==='Employee')?'nm':'')+'">'+cellHtml(v,col,val)+'</td>';
        }).join('')+(hasAct?'<td class="ac">'+actsHtml(v,i,row)+'</td>':'')+'</tr>';
      }).join('')+'</tbody></table></div>';
  }
  h+='<div class="foot"><span>Showing '+rowsState.length+' of '+r.total+'</span>'+(r.total>rowsState.length?'<button class="btn sec sm" id="more">Show '+Math.min(40,r.total-rowsState.length)+' more</button>':'')+'</div>';
  host.innerHTML=h;
  if($('more')) $('more').onclick=function(){ $('more').disabled=true; list(true); };
  host.querySelectorAll('[data-a]').forEach(function(b){ b.onclick=function(){ var row=rowsState[Number(b.getAttribute('data-i'))], a=b.getAttribute('data-a'); if(a==='__upd') updReq(v,row); else decide(v,row,a); }; });
  lazyImages(host);
}

/* ---------- pictures ---------- */
var io=('IntersectionObserver' in window)?new IntersectionObserver(function(es){es.forEach(function(e){ if(e.isIntersecting){ io.unobserve(e.target); want(e.target); } })},{rootMargin:'300px'}):null;
function lazyImages(host){ host.querySelectorAll('img.th[data-id]').forEach(function(im){ var id=im.getAttribute('data-id'); if(imgCache[id]&&imgCache[id].src){ paint(im,imgCache[id]); } else if(io) io.observe(im); else want(im); }); }
function paint(im,d){
  if(d.err||!d.b64){ im.classList.add('ph'); im.removeAttribute('src'); im.alt=d.err||'no preview'; im.onclick=function(){ openFull(im.getAttribute('data-id'),im.getAttribute('data-l')); }; return; }
  im.src='data:'+d.mime+';base64,'+d.b64; im.classList.remove('ph');
  im.onclick=function(){ openFull(im.getAttribute('data-id'),im.getAttribute('data-l')); };
}
function want(im){
  var id=im.getAttribute('data-id'); var c=imgCache[id];
  if(c&&c.src){ paint(im,c); return; }
  if(!c) c=imgCache[id]={waiting:[]}; c.waiting=c.waiting||[]; c.waiting.push(im);
  if(!c.queued){ c.queued=true; imgQueue.push(id); pump(); }
}
function pump(){
  if(imgBusy>=2||!imgQueue.length) return;
  var ids=imgQueue.splice(0,8); imgBusy++;
  call('webImage',{ids:ids,size:'thumb'}).then(function(r){
    ids.forEach(function(id){ var d=r.images[id]||{err:'missing'}; var c=imgCache[id]; d.src=true; d.waiting=[]; var w=(c&&c.waiting)||[]; imgCache[id]=d; w.forEach(function(im){ if(document.contains(im)) paint(im,d); }); });
  }).catch(function(){ ids.forEach(function(id){ var c=imgCache[id]; if(c) c.queued=false; }); }).then(function(){ imgBusy--; pump(); });
}
function openFull(id,label){
  var ov=document.createElement('div'); ov.className='ov'; ov.id='lb'; ov.innerHTML='<div style="color:#ccc">Opening picture…</div>';
  ov.onclick=function(){ ov.remove(); }; document.body.appendChild(ov);
  call('webImage',{ids:[id],size:'full'}).then(function(r){
    var d=r.images[id]; if(!d||d.err||!d.b64) throw new Error((d&&d.err)||'Could not open');
    ov.innerHTML='<img alt=""><div class="cap"></div>'; ov.querySelector('img').src='data:'+d.mime+';base64,'+d.b64; ov.querySelector('.cap').textContent=label||'';
  }).catch(function(e){ ov.innerHTML='<div style="color:#fff">'+esc(e.message)+'</div>'; });
}

/* ---------- approvals ---------- */
function decide(v,row,status){
  var c=lastRes.cols, id=row.f[c.indexOf('ID')]; if(!id) return;
  var needNote=(status==='Rejected'||status==='Query'||(v.act==='ticket'&&status!=='In Progress'));
  var label=v.act==='ticket'?'Reply the employee will see':'Remark (required when rejecting)';
  var m=$('modal'); m.innerHTML='<div class="ov"><div class="box"><h3>'+esc(v.act==='ticket'&&status==='Resolved'?'Reply':status)+' · '+esc(id)+'</h3>'+(v.act==='ticket'?'<div id="hth" class="hth"><div class="mut xs">Loading conversation…</div></div>':'')+'<label class="l" style="margin-top:0">'+esc(label)+'</label><textarea id="rm" maxlength="600"></textarea><div class="err" id="re"></div><div class="row" style="justify-content:flex-end;margin-top:6px"><button class="btn sec" id="rc">Cancel</button><button class="btn" id="rok">Save</button></div></div></div>';
  $('rc').onclick=function(){ m.innerHTML=''; };
  if(v.act==='ticket') call('helpThread',{id:id}).then(function(r){ if(!$('hth')) return; $('hth').innerHTML=(r.thread||[]).map(function(x){ return '<div class="hm '+(x.who==='hq'?'hq':'st')+'"><div class="mut xs">'+esc(x.who==='hq'?'HR'+(x.name?' ('+x.name+')':''):(x.name||'Employee'))+(x.at?' · '+esc(x.at):'')+'</div>'+esc(x.text)+'</div>'; }).join('')||'<div class="mut xs">No messages.</div>'; $('hth').scrollTop=$('hth').scrollHeight; }).catch(function(e){ if($('hth')) $('hth').innerHTML='<div class="mut xs">'+esc(e.message)+'</div>'; });
  $('rok').onclick=function(){
    var txt=$('rm').value.trim(); if(needNote&&!txt){ $('re').textContent='Please write a note.'; return; }
    $('rok').disabled=true;
    var map={cash:['cashDecide',{id:id,status:status,remark:txt}],exp:['expDecide',{id:id,status:status,remark:txt}],reimb:['reimbDecide',{id:id,status:status,remark:txt}],leave:['attDecide',{id:id,status:status,remark:txt}],ticket:['helpReply',{id:id,status:status,reply:txt}],review:['reviewDecide',{id:id,status:status,remark:txt}]}[v.act];
    call(map[0],map[1]).then(function(){ m.innerHTML=''; toast('Saved'); list(false); }).catch(function(e){ $('re').textContent=e.message; $('rok').disabled=false; });
  };
}

/* ---------- updates: issues, supplies, stock demands ---------- */
function updReq(v,row){
  var c=lastRes.cols, ix=function(n){var i=c.indexOf(n);return i<0?'':String(row.f[i]==null?'':row.f[i])};
  var id=ix('ID'); if(!id) return;
  var st=ix('Status'), what=ix('Problem')||ix('Item')||ix('Product'), m=$('modal');
  var h='<div class="ov"><div class="box"><h3>Update '+esc(id)+'</h3><div class="mut xs" style="margin:-6px 0 8px">'+esc(ix('Store'))+(what?' · '+esc(what):'')+'</div>'+
    '<label class="l" style="margin-top:0">Status</label><select id="us">'+v.status.map(function(s){return '<option'+(s===st?' selected':'')+'>'+esc(s)+'</option>'}).join('')+'</select>';
  if(v.kind==='issue') h+='<label class="l">Assigned to</label><input id="ua" maxlength="60" value="'+esc(ix('Assigned To'))+'" placeholder="Name of the person fixing it">';
  if(v.kind==='demand') h+='<label class="l">PO number</label><input id="up" maxlength="40" value="'+esc(ix('PO No'))+'" placeholder="Needed for PO Raised">';
  h+='<label class="l">Remark the store will see</label><textarea id="ur" maxlength="300" placeholder="Short and clear">'+esc(ix('Remarks')||ix('HO Remarks'))+'</textarea>'+
    '<div class="err" id="ue"></div><div class="row" style="justify-content:flex-end;margin-top:6px;gap:8px"><button class="btn sec" id="uc">Cancel</button><button class="btn" id="uok">Save</button></div></div></div>';
  m.innerHTML=h;
  $('uc').onclick=function(){ m.innerHTML=''; };
  $('uok').onclick=function(){
    var p={kind:v.kind,id:id,status:$('us').value,remark:$('ur').value.trim()};
    if($('ua')) p.assign=$('ua').value.trim(); if($('up')) p.po=$('up').value.trim();
    if(p.status==='Rejected'&&!p.remark){ $('ue').textContent='Write a reason for rejecting.'; return; }
    if(p.status==='PO Raised'&&!p.po){ $('ue').textContent='Type the PO number.'; return; }
    $('uok').disabled=true;
    call('reqUpdate',p).then(function(){ m.innerHTML=''; toast('Saved. The store can see it now.'); list(false); }).catch(function(e){ $('ue').textContent=e.message; $('uok').disabled=false; });
  };
}

/* ---------- people ---------- */
var PPL=null, pq='', pstore='', pshow='active';
function people(){
  var my=rtok;
  call('peopleList').then(function(r){ if(my!==rtok) return; PPL=r; drawPeople(); }).catch(showErr);
}
function drawPeople(){
  var r=PPL, sn={}; r.stores.forEach(function(s){sn[s.code]=s.name});
  var rows=r.people.filter(function(x){
    if(pshow==='active'&&!x.active) return false; if(pshow==='inactive'&&x.active) return false;
    if(pstore&&x.store!==pstore) return false;
    return !pq||(x.id+' '+x.name+' '+x.roles+' '+x.phone).toLowerCase().indexOf(pq.toLowerCase())>=0;
  });
  var h='<div class="card" style="padding:0;overflow:hidden"><div class="tbar"><select id="pst"><option value="">All stores</option>'+r.stores.map(function(s){return '<option value="'+esc(s.code)+'"'+(pstore===s.code?' selected':'')+'>'+esc(s.name)+'</option>'}).join('')+'</select>'+
    '<select id="psh"><option value="active"'+(pshow==='active'?' selected':'')+'>Working</option><option value="inactive"'+(pshow==='inactive'?' selected':'')+'>Archived</option><option value="all"'+(pshow==='all'?' selected':'')+'>Everyone</option></select>'+
    '<input id="pq" placeholder="Search name, ID or phone" value="'+esc(pq)+'"><button class="btn sm" id="padd">'+ic('plus')+'Add person</button></div>';
  h+='<div class="tw"><table class="ptab"><thead><tr><th>ID</th><th>Name</th><th>Position</th><th>Store</th><th>Status</th><th>Last login</th><th class="ac"></th></tr></thead><tbody>'+
    (rows.length?rows.map(function(x){var i=r.people.indexOf(x);
      return '<tr'+(x.active?'':' style="opacity:.6"')+'><td class="id">'+esc(x.id)+'</td><td class="nm">'+esc(x.name)+'</td><td>'+esc(x.pos||x.roles)+'</td><td>'+esc(sn[x.store]||x.store||'–')+'</td><td>'+tag(x.status)+'</td><td class="mut xs">'+esc(String(x.lastLogin||'–').slice(0,16))+'</td>'+
        '<td class="ac"><div class="acts">'+(x.inDirectory?'<button class="btn sm sec ib" title="Edit" aria-label="Edit" data-pe="'+i+'">'+ic('edit')+'</button>'+(x.active?'<button class="btn sm sec ib" title="Remove (archive)" aria-label="Remove" data-prm="'+i+'">'+ic('archive')+'</button>':'<button class="btn sm sec ib" title="Bring back" aria-label="Bring back" data-pbk="'+i+'">'+ic('undo')+'</button>'+(r.canResetHO&&/^E\d{3,}$/.test(x.id)&&!/^Deleted employee/.test(x.name)?'<button class="btn sm sec ib" title="Delete for good" aria-label="Delete for good" data-pdl="'+i+'">'+ic('trash')+'</button>':'')):'')+'<button class="btn sm sec ib" title="Reset password" aria-label="Reset password" data-pw="'+i+'">'+ic('key')+'</button></div></td></tr>';
    }).join(''):'<tr><td colspan="7" class="empty">Nobody matches.</td></tr>')+'</tbody></table></div>'+
    '<div class="foot"><span>'+rows.length+' people · changes go to the Staff Directory and reach the apps at once</span></div></div>';
  $('body').innerHTML=h;
  $('pst').onchange=function(){pstore=this.value;drawPeople()}; $('psh').onchange=function(){pshow=this.value;drawPeople()};
  $('pq').oninput=function(){pq=this.value;var p=this.selectionStart;drawPeople();$('pq').focus();try{$('pq').setSelectionRange(p,p)}catch(e){}};
  $('padd').onclick=function(){ personEdit(null); };
  $('body').querySelectorAll('[data-pe]').forEach(function(b){b.onclick=function(){personEdit(PPL.people[+b.getAttribute('data-pe')])}});
  $('body').querySelectorAll('[data-pw]').forEach(function(b){b.onclick=function(){pwReset(PPL.people[+b.getAttribute('data-pw')])}});
  $('body').querySelectorAll('[data-prm]').forEach(function(b){b.onclick=function(){personArchive(PPL.people[+b.getAttribute('data-prm')],true)}});
  $('body').querySelectorAll('[data-pbk]').forEach(function(b){b.onclick=function(){personArchive(PPL.people[+b.getAttribute('data-pbk')],false)}});
  $('body').querySelectorAll('[data-pdl]').forEach(function(b){b.onclick=function(){personDelete(PPL.people[+b.getAttribute('data-pdl')])}});
}
/* Delete for good: head office only, archived people only, type the ID. Records stay as "Deleted employee". */
function personDelete(x){
  var m=$('modal');
  m.innerHTML='<div class="ov"><div class="box" style="max-width:420px"><h3>Delete '+esc(x.name)+' for good?</h3><div class="mut xs" style="margin:-6px 0 8px">'+esc(x.id)+' · this cannot be undone</div>'+
    '<p class="xs" style="margin:0 0 8px">Their name, phone, e-mail, password, profile picture and attendance selfies are erased. Their attendance, leave, incentives and payouts stay as "Deleted employee '+esc(x.id)+'", so past totals do not change. '+esc(x.id)+' is never given to anyone else.</p>'+
    '<label class="l" style="margin-top:0">Type '+esc(x.id)+' to confirm</label><input id="pdc" maxlength="10" autocomplete="off">'+
    '<div class="err" id="pde"></div><div class="row" style="justify-content:flex-end;margin-top:8px;gap:8px"><button class="btn sec" id="pdx">Cancel</button><button class="btn bad" id="pdok" disabled>Delete for good</button></div></div></div>';
  $('pdx').onclick=function(){m.innerHTML=''};
  $('pdc').oninput=function(){ $('pdok').disabled=this.value.trim().toUpperCase()!==x.id; };
  $('pdok').onclick=function(){
    if($('pdc').value.trim().toUpperCase()!==x.id) return;
    $('pdok').disabled=true;
    call('personDelete',{id:x.id,confirm:$('pdc').value.trim()}).then(function(){ m.innerHTML=''; toast(x.id+' deleted. Past records now show "Deleted employee '+x.id+'".'); people(); })
      .catch(function(e){$('pde').textContent=e.message;$('pdok').disabled=false});
  };
}
/* Remove = archive: the login closes, the ID stays theirs for good, every record is kept. Bring back reopens it. */
function personArchive(x,off){
  var m=$('modal');
  m.innerHTML='<div class="ov"><div class="box" style="max-width:420px"><h3>'+(off?'Remove ':'Bring back ')+esc(x.name)+'?</h3><div class="mut xs" style="margin:-6px 0 8px">'+esc(x.id)+' · '+esc(x.pos||x.roles)+'</div>'+
    (off?'<p class="xs" style="margin:0 0 8px">Their login closes at once and they leave rosters, attendance and incentive lists. '+esc(x.id)+' stays theirs and is never given to anyone else. Their past attendance, leave, incentives and payouts are kept under Archived.</p>'+
      '<label class="l" style="margin-top:0">Reason</label><select id="pra"><option>Resigned</option><option>Inactive</option></select>'
     :'<p class="xs" style="margin:0 0 8px">They can sign in again with the same ID '+esc(x.id)+' and their old password, and their old records are still there.</p>')+
    '<div class="err" id="pre"></div><div class="row" style="justify-content:flex-end;margin-top:8px;gap:8px"><button class="btn sec" id="prc">Cancel</button><button class="btn'+(off?' bad':'')+'" id="prok">'+(off?'Remove':'Bring back')+'</button></div></div></div>';
  $('prc').onclick=function(){m.innerHTML=''};
  $('prok').onclick=function(){
    $('prok').disabled=true;
    call('personSave',{id:x.id,name:x.name,pos:x.pos,store:x.store,status:off?$('pra').value:'Active'}).then(function(o){ m.innerHTML='';
      if(o.synced===false) toast('Saved in the directory, but it could not reach the apps: '+(o.problems||[]).join('; '));
      else toast(off?x.name+' removed. '+x.id+' is kept under Archived.':x.name+' is back with '+x.id+'.');
      people();
    }).catch(function(e){$('pre').textContent=e.message;$('prok').disabled=false});
  };
}
function personEdit(x){
  var r=PPL, m=$('modal'), opt=function(list,val,lab){return list.map(function(o){var v=typeof o==='string'?o:o.code,t=typeof o==='string'?o:o.name;return '<option value="'+esc(v)+'"'+(v===val?' selected':'')+'>'+esc(t)+'</option>'}).join('')};
  m.innerHTML='<div class="ov"><div class="box"><h3>'+(x?'Edit '+esc(x.id):'Add a person')+'</h3>'+
    '<label class="l" style="margin-top:0">Full name</label><input id="pn" maxlength="60" value="'+esc(x?x.name:'')+'">'+
    '<div class="row" style="gap:10px"><div style="flex:1"><label class="l">Position</label><select id="pp"><option value="">Choose</option>'+opt(r.positions,x?x.pos:'')+'</select></div>'+
    '<div style="flex:1"><label class="l">Store</label><select id="ps"><option value="">Choose</option>'+opt(r.stores,x?x.store:'')+'</select></div></div>'+
    '<label class="l">Status</label><select id="pt">'+opt(r.statuses,x?x.status:'Active')+'</select>'+
    '<div class="mut xs" style="margin-top:6px">Resigned or Inactive closes their login at once. History stays.</div>'+
    '<div class="err" id="pe"></div><div class="row" style="justify-content:flex-end;margin-top:8px;gap:8px"><button class="btn sec" id="pc">Cancel</button><button class="btn" id="pok">Save</button></div></div></div>';
  $('pc').onclick=function(){m.innerHTML=''};
  $('pok').onclick=function(){
    var p={id:x?x.id:'',name:$('pn').value.trim(),pos:$('pp').value,store:$('ps').value,status:$('pt').value};
    if(p.name.length<2){$('pe').textContent='Type the full name.';return} if(!p.pos){$('pe').textContent='Choose a position.';return} if(!p.store){$('pe').textContent='Choose a store.';return}
    $('pok').disabled=true;
    call('personSave',p).then(function(o){ m.innerHTML='';
      if(o.synced===false) toast('Saved in the directory, but it could not reach the apps: '+(o.problems||[]).join('; '));
      else toast(o.isNew?'Added as '+o.id+'. Set a password next.':'Saved');
      people();
    }).catch(function(e){$('pe').textContent=e.message;$('pok').disabled=false});
  };
}
function pwReset(x){
  var m=$('modal');
  m.innerHTML='<div class="ov"><div class="box"><h3>New password for '+esc(x.name)+'</h3><div class="mut xs" style="margin:-6px 0 8px">'+esc(x.id)+' · they will be signed out everywhere</div>'+
    '<label class="l" style="margin-top:0">Temporary password (8 or more characters)</label><input id="pw1" type="password" autocomplete="new-password" maxlength="40">'+
    '<div class="mut xs" style="margin-top:6px">Tell them one to one, never in a group. It is saved only in coded form, so nobody can read it later.</div>'+
    '<div class="err" id="pwe"></div><div class="row" style="justify-content:flex-end;margin-top:8px;gap:8px"><button class="btn sec" id="pwc">Cancel</button><button class="btn" id="pwok">Set password</button></div></div></div>';
  $('pwc').onclick=function(){m.innerHTML=''};
  $('pwok').onclick=function(){ var v=$('pw1').value; if(v.length<8){$('pwe').textContent='Use 8 or more characters.';return}
    $('pwok').disabled=true;
    call('passwordReset',{id:x.id,temp:v}).then(function(){ $('pw1').value=''; m.innerHTML=''; toast('Password set for '+x.name); }).catch(function(e){$('pwe').textContent=e.message;$('pwok').disabled=false}); };
}


/* A reset password has to be replaced before the site opens. */
function mustChange(tkey, done){
  if(DEMO){ done(); return; }
  call('pwStatus',{}).then(function(r){
    if(!r||!r.mustChange){ done(); return; }
    var m=$('modal');
    m.innerHTML='<div class="ov"><div class="box" style="max-width:380px"><h3 style="margin:0 0 4px">Set your own password</h3>'+
      '<div class="mut xs" style="margin-bottom:8px">Your password was reset. Choose a new one that only you know.</div>'+
      '<label class="l">Temporary password</label><input id="mc0" type="password" autocomplete="current-password">'+
      '<label class="l">New password (8 or more characters)</label><input id="mc1" type="password" autocomplete="new-password">'+
      '<label class="l">New password again</label><input id="mc2" type="password" autocomplete="new-password">'+
      '<div class="err" id="mce"></div><div class="row" style="justify-content:flex-end;gap:8px;margin-top:8px"><button class="btn sec" id="mcx">Sign out</button><button class="btn" id="mcok">Save password</button></div></div></div>';
    $('mcx').onclick=function(){ m.innerHTML=''; logout(); };
    $('mcok').onclick=function(){
      var a=$('mc0').value,b=$('mc1').value,c=$('mc2').value; $('mce').textContent='';
      if(b.length<8){ $('mce').textContent='Use 8 or more characters.'; return; }
      if(b!==c){ $('mce').textContent='The two new passwords are not the same.'; return; }
      $('mcok').disabled=true;
      call('changePassword',{old:a,next:b}).then(function(j){ tok=j.token; sessionStorage.setItem(tkey,tok); m.innerHTML=''; done(); })
        .catch(function(e){ $('mce').textContent=e.message; $('mcok').disabled=false; });
    };
  }).catch(function(){ done(); });
}
/* ---------- login & start ---------- */
$('lf').onsubmit=function(ev){
  ev.preventDefault(); $('lerr').textContent=''; $('lbtn').disabled=true; $('lbtn').textContent='Signing in…';
  var body=JSON.stringify({action:'login',emp:$('emp').value.trim(),password:$('pw').value});
  fetch(API,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:body}).then(function(r){return r.json()}).then(function(j){
    if(!j.ok) throw new Error(j.error||'Could not sign in.');
    var ok=j.me.roles.some(function(r){return r==='Owner'||r==='Head Office'||r==='HR'});
    if(!ok) throw new Error('This website is for Head Office, HR and the CEO. Please use the staff app.');
    tok=j.token; me=j.me; sessionStorage.setItem('pp_tok',tok); sessionStorage.setItem('pp_me',JSON.stringify(me)); $('pw').value=''; mustChange('pp_tok',start);
  }).catch(function(e){ $('lerr').textContent=e.message; }).then(function(){ $('lbtn').disabled=false; $('lbtn').textContent='Sign in'; });
};
function start(){
  $('login').classList.add('hide'); $('app').classList.remove('hide'); cur='overview'; filt={}; OV=null;
  $('uname').textContent=me.name; $('urole').textContent=me.roles.join(', '); $('uav').textContent=me.name.split(' ').map(function(x){return x[0]}).slice(0,2).join('');
  $('demoBox').classList.toggle('hide',!DEMO); $('ribbon').classList.toggle('hide',!DEMO);
  buildNav(); render();
}
var DEMO_ROLES=[['Head office','Anmol Mishra',['Head Office'],'HO1'],['CEO','Akshay Mahendru',['Owner'],'CEO1'],['HR','Riya Kapoor',['HR'],'HR1']];
if(DEMO){
  var s=document.createElement('script'); s.src='demo.js?v=1';
  s.onload=function(){
    $('roleSel').innerHTML=DEMO_ROLES.map(function(r,i){return '<option value="'+i+'">'+r[0]+'</option>'}).join('');
    var i=+(sessionStorage.getItem('ppdemo_role')||0); $('roleSel').value=i; var r=DEMO_ROLES[i]; me={id:r[3],name:r[1],roles:r[2]};
    $('roleSel').onchange=function(){ sessionStorage.setItem('ppdemo_role',this.value); var r=DEMO_ROLES[+this.value]; me={id:r[3],name:r[1],roles:r[2]}; start(); };
    start();
  };
  document.head.appendChild(s);
} else if(tok&&me) start();
})();
