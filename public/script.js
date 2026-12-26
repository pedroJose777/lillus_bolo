// ====== CONFIGURAÇÃO (produtos e WhatsApp ficam no painel /admin) ======
var QTD_PADRAO = 10;          // quantidade inicial de salgados/doces
var ITENS = [];
var ABAS = [["todos","Todos"],["bolo","Bolos"],["kit","Kits"],["salgado","Salgados"],["doce","Doces"]];
var NOTAS = {todos:"Todos os produtos em um só lugar: bolos por kg, kits, salgados e doces por unidade.",bolo:"Bolos vendidos por quilo. Escolha o peso e toque em Reservar.",kit:"Kits com preço fechado.",salgado:"Preço por unidade. Escolha a quantidade.",doce:"Preço por unidade. Escolha a quantidade."};
var NOME_CAT = {bolo:"Bolo",kit:"Kit",salgado:"Salgado",doce:"Doce"};
var ROTULO = {bolo:"Sabor",kit:"Tipo",salgado:"Sabor",doce:"Sabor"};
// ============================
var aba="todos",cart={};
function $(i){return document.getElementById(i)}
function fmt(v){return "R$ "+v.toFixed(2).replace(".",",")}
function kgTxt(v){return String(v).replace(".",",")+" kg"}
function find(id){return ITENS.filter(function(b){return b.id===id})[0]}
function un(it){return it.cat==="bolo"?" /kg":(it.cat==="kit"?"":" /un")}

function art(b){
 if(b.imagem)return '<img src="'+b.imagem+'" alt="'+b.nome+'" loading="lazy" style="width:100%;aspect-ratio:13/10;object-fit:cover;display:block">';
 b=pad(b);
 var s='<svg viewBox="0 0 260 200" role="img" aria-label="'+b.nome+'">',i,x;
 if(b.cat==="bolo"){
  var t="";
  if(b.top==="choc")t='<path d="M95 62l10-8 6 9 8-10 6 8 9-7 7 9" stroke="#2a150d" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="130" cy="58" r="7" fill="#c9a36a"/>';
  if(b.top==="morango")t='<g fill="#e0244f"><path d="M92 58q8-18 18 0q-9 8-18 0z"/><path d="M122 56q8-18 18 0q-9 8-18 0z"/><path d="M152 58q8-18 18 0q-9 8-18 0z"/></g><g fill="#3f8f3f"><circle cx="101" cy="46" r="3"/><circle cx="131" cy="44" r="3"/><circle cx="161" cy="46" r="3"/></g>';
  if(b.top==="coco")t='<g fill="#fff"><circle cx="100" cy="64" r="3"/><circle cx="112" cy="60" r="3"/><circle cx="125" cy="65" r="3"/><circle cx="138" cy="60" r="3"/><circle cx="150" cy="65" r="3"/><circle cx="162" cy="61" r="3"/></g><circle cx="130" cy="52" r="8" fill="#c9a36a"/>';
  if(b.top==="migalha")t='<g fill="#b3263e"><circle cx="105" cy="62" r="4"/><circle cx="125" cy="58" r="5"/><circle cx="148" cy="62" r="4"/><circle cx="162" cy="58" r="3"/></g>';
  if(b.top==="limao")t='<circle cx="130" cy="54" r="15" fill="#f7d83b"/><circle cx="130" cy="54" r="10" fill="#fff3a6"/><path d="M130 44v20M120 54h20" stroke="#f7d83b" stroke-width="2"/>';
  return s+'<ellipse cx="130" cy="168" rx="105" ry="16" fill="#00000022"/><ellipse cx="130" cy="160" rx="105" ry="16" fill="#ffffffcc"/><rect x="55" y="105" width="150" height="52" rx="10" fill="'+b.massa+'"/><rect x="55" y="123" width="150" height="9" fill="'+b.rec+'"/><path d="M55 78q0-14 14-14h122q14 0 14 14v34q-10 12-20 0q-10 12-20 0q-10 12-20 0q-10 12-20 0q-10 12-20 0q-10 12-20 0q-10 12-20 0z" fill="'+b.cob+'"/><rect x="55" y="64" width="150" height="14" rx="7" fill="'+b.cob+'"/>'+t+'</svg>';
 }
 if(b.cat==="kit"){
  return s+'<ellipse cx="130" cy="172" rx="95" ry="12" fill="#00000022"/><rect x="50" y="98" width="160" height="72" rx="8" fill="'+b.cor+'"/><rect x="44" y="78" width="172" height="26" rx="8" fill="'+b.cor+'"/><rect x="44" y="78" width="172" height="26" rx="8" fill="#00000026"/><rect x="122" y="78" width="16" height="92" fill="#ffffffe6"/><ellipse cx="108" cy="68" rx="22" ry="12" fill="#fff" transform="rotate(-18 108 68)"/><ellipse cx="152" cy="68" rx="22" ry="12" fill="#fff" transform="rotate(18 152 68)"/><circle cx="130" cy="72" r="7" fill="#ffffff"/></svg>';
 }
 s+='<ellipse cx="130" cy="156" rx="112" ry="22" fill="#fff"/>';
 for(i=0;i<3;i++){
  x=[70,130,190][i];
  if(b.cat==="salgado"){
   var sh="";
   if(b.forma==="drop")sh='<path d="M0-38C10-38 32 0 28 18C24 34-24 34-28 18C-32 0-10-38 0-38z" fill="'+b.cor+'"/>';
   if(b.forma==="oval")sh='<ellipse rx="32" ry="20" fill="'+b.cor+'" transform="rotate(-20)"/>';
   if(b.forma==="half")sh='<path d="M-30 20Q-30-26 0-26Q30-26 30 20z" fill="'+b.cor+'"/>';
   if(b.forma==="round")sh='<circle r="26" fill="'+b.cor+'"/>';
   if(b.forma==="roll")sh='<rect x="-34" y="-14" width="68" height="28" rx="14" fill="'+b.cor+'"/><path d="M-14-14v28M4-14v28M22-14v28" stroke="#0002" stroke-width="3"/>';
   s+='<g transform="translate('+x+' 118)">'+sh+'<ellipse cx="-8" cy="-8" rx="9" ry="5" fill="#fff" opacity=".3"/></g>';
  }else{
   s+='<g transform="translate('+x+' 122)"><path d="M-22 4h44l-6 26h-32z" fill="'+b.copo+'"/><circle cy="-8" r="26" fill="'+b.cor+'"/><circle cx="-9" cy="-18" r="2.5" fill="#fff"/><circle cx="8" cy="-14" r="2.5" fill="#ffd54f"/><circle cx="-2" cy="-2" r="2.5" fill="#fff"/><circle cx="12" cy="0" r="2.5" fill="#f48fb1"/></g>';
  }
 }
 return s+'</svg>';
}

function ctl(it){
 if(it.cat==="bolo")return '<select class="ctl" aria-label="Quilos">'+[1,1.5,2,2.5,3,4,5].map(function(v){return '<option value="'+v+'">'+kgTxt(v)+'</option>'}).join("")+'</select>';
 if(it.cat==="kit")return "";
 return '<input class="ctl" type="number" min="1" step="1" inputmode="numeric" value="'+QTD_PADRAO+'" aria-label="Quantidade em unidades">';
}

function render(){
 $("tabs").innerHTML=ABAS.map(function(a){return '<button data-t="'+a[0]+'" class="'+(a[0]===aba?"on":"")+'">'+a[1]+'</button>'}).join("");
 $("note").textContent=NOTAS[aba];
 $("grid").innerHTML=ITENS.filter(function(b){return aba==="todos"||b.cat===aba}).map(function(b){
  return '<article class="card" data-box><button class="pic" data-v="'+b.id+'" aria-label="Ver detalhes de '+b.nome+'">'+art(b)+'</button><div class="info"><h3>'+b.nome+'</h3><small>'+(aba==="todos"?NOME_CAT[b.cat]+" · ":"")+'Toque na imagem para ver os detalhes</small><div class="row"><span class="price">'+fmt(b.preco)+'<small>'+un(b)+'</small></span></div><div class="buy">'+ctl(b)+'<button class="res" data-r="'+b.id+'" style="margin-left:auto">Reservar</button></div></div></article>';
 }).join("");
}

function toast(m){var t=$("toast");t.textContent=m;t.style.display="block";clearTimeout(toast.h);toast.h=setTimeout(function(){t.style.display="none"},1600)}

function reservar(id,box){
 var it=find(id),c=box.querySelector(".ctl"),v=c?parseFloat(c.value):1,key=id,q=1;
 if(it.cat==="bolo")key=id+"|"+v;
 else if(it.cat!=="kit")q=Math.max(1,Math.floor(v)||1);
 cart[key]=(cart[key]||0)+q;draw();toast("Adicionado ao carrinho");
}

function showModal(id){
 var b=find(id),extra="";
 if(b.cat==="kit")extra='<p style="margin-bottom:0"><strong>O que vem no kit:</strong></p><ul>'+b.inclui.map(function(i){return '<li>'+i+'</li>'}).join("")+'</ul>';
 $("modal").innerHTML='<button class="x" id="mx" aria-label="Fechar">✕</button><div style="background:var(--pist)">'+art(b)+'</div><div class="body" data-box><h2>'+b.nome+'</h2><p><span class="tag">'+ROTULO[b.cat]+': '+b.sabor+'</span></p><p>'+b.desc+'</p>'+extra+'<div class="row"><span class="price">'+fmt(b.preco)+'<small>'+un(b)+'</small></span></div><div class="buy">'+ctl(b)+'<button class="res" data-r="'+b.id+'" style="margin-left:auto">Reservar</button></div></div>';
 $("ov").classList.add("on");$("mx").onclick=closeModal;
}
function closeModal(){$("ov").classList.remove("on")}

function linha(k){
 var p=k.split("|"),it=find(p[0]),kg=p[1]?parseFloat(p[1]):0;
 return {it:it,kg:kg,pu:kg?it.preco*kg:it.preco,nome:it.nome+(kg?" ("+kgTxt(kg)+")":"")};
}

function draw(){
 var ks=Object.keys(cart).filter(function(k){return cart[k]>0}),tot=0,n=0;
 $("items").innerHTML=ks.length?ks.map(function(k){
  var l=linha(k),q=cart[k],ud=l.it.cat==="salgado"||l.it.cat==="doce";
  tot+=l.pu*q;n+=q;
  return '<div class="it"><div><strong>'+l.nome+'</strong><br><small>'+fmt(l.pu)+(ud?' /un':'')+' · '+fmt(l.pu*q)+'</small></div><div class="q"><button data-m="'+k+'" aria-label="Diminuir">−</button><span>'+q+'</span><button data-p="'+k+'" aria-label="Aumentar">+</button></div></div>';
 }).join(""):'<p class="empty">Seu carrinho está vazio.<br>Escolha um item e toque em Reservar.</p>';
 $("total").textContent=fmt(tot);$("cnt").textContent=n;setLink();aplicarHorario();
}

function setLink(){
 var ok=Object.keys(cart).some(function(k){return cart[k]>0});
 if(ok)$("fin").removeAttribute("aria-disabled");else $("fin").setAttribute("aria-disabled","true");
}
function aplicarHorario(){
 var ks=Object.keys(cart).filter(function(k){return cart[k]>0}),inicio="08:00",fim="20:00";
 if(ks.length){
  inicio=ks.map(function(k){var p=find(k.split("|")[0]);return p.horaInicio||"08:00"}).reduce(function(a,b){return a>b?a:b},"00:00");
  fim=ks.map(function(k){var p=find(k.split("|")[0]);return p.horaFim||"20:00"}).reduce(function(a,b){return a<b?a:b},"23:59");
 }
 if(inicio>fim){
  $("hora").disabled=true;$("hora").value="";
  $("fin").setAttribute("aria-disabled","true");
  $("hora").title="Os produtos do carrinho não têm um horário em comum";
 }else{
  $("hora").disabled=false;$("hora").min=inicio;$("hora").max=fim;$("hora").title="Horário entre "+inicio+" e "+fim;
  if($("hora").value&&($("hora").value<inicio||$("hora").value>fim))$("hora").value="";
 }
}
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function limpa(p){var o={};for(var k in p){var v=p[k];o[k]=typeof v==="string"?esc(v):(Array.isArray(v)?v.map(function(x){return esc(x)}):v)}return o}
function pad(b){var d={massa:"#8b5a3c",rec:"#fff7ef",cob:"#fffaf5",top:"migalha",cor:"#c2185b",forma:"round",copo:"#d9468f"},o={},k;for(k in d)o[k]=d[k];for(k in b)if(b[k]!=null)o[k]=b[k];return o}
function enviar(){
 if($("nome").value.trim().length<2){toast("Informe seu nome");$("nome").focus();return}
 if(!$("data").value){toast("Escolha a data desejada");$("data").focus();return}
 if(!$("hora").value){toast("Escolha o horário desejado");$("hora").focus();return}
 if($("hora").value<$("hora").min||$("hora").value>$("hora").max){toast("Escolha um horário entre "+$("hora").min+" e "+$("hora").max);$("hora").focus();return}
 var itens=Object.keys(cart).filter(function(k){return cart[k]>0}).map(function(k){var p=k.split("|");return {id:p[0],kg:p[1]?parseFloat(p[1]):null,qtd:cart[k]}});
 var b=$("fin");b.setAttribute("aria-disabled","true");b.textContent="Enviando...";
 fetch("/api/pedidos",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({nome:$("nome").value,data:$("data").value,hora:$("hora").value,itens:itens})})
 .then(function(r){return r.json().then(function(d){if(!r.ok)throw new Error(d.erro||"Erro ao enviar");return d})})
 .then(function(d){cart={};draw();window.location.href=d.url})
 .catch(function(e){toast(e.message||"Erro ao enviar")})
 .then(function(){b.textContent="Finalizar no WhatsApp";setLink()});
}

document.addEventListener("click",function(e){
 var t=e.target,pic=t.closest(".pic");
 if(pic)showModal(pic.dataset.v);
 if(t.dataset.t){aba=t.dataset.t;render()}
 if(t.dataset.r){reservar(t.dataset.r,t.closest("[data-box]"));if(t.closest(".modal"))closeModal()}
 if(t.dataset.p){cart[t.dataset.p]++;draw()}
 if(t.dataset.m){cart[t.dataset.m]--;draw()}
 if(t===$("ov"))closeModal();
});
$("open").onclick=function(){$("drawer").classList.add("on")};
$("close").onclick=function(){$("drawer").classList.remove("on")};
(function(){var d=new Date();$("data").min=d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")})();
$("fin").onclick=function(e){e.preventDefault();if(this.getAttribute("aria-disabled")!=="true")enviar()};
document.addEventListener("keydown",function(e){if(e.key==="Escape"){closeModal();$("drawer").classList.remove("on")}});
fetch("/api/produtos").then(function(r){return r.json()}).then(function(d){ITENS=d.produtos.map(limpa);render();draw()}).catch(function(){$("grid").innerHTML='<p class="empty">Não foi possível carregar os produtos. Tente novamente.</p>'});
