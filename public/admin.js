var $=function(i){return document.getElementById(i)},cur=null,img="";
var CAT={bolo:"Bolo /kg",kit:"Kit",salgado:"Salgado /un",doce:"Doce /un"};
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function R(v){return "R$ "+Number(v).toFixed(2).replace(".",",")}
function api(m,u,b){var o={method:m,headers:{}};if(b instanceof FormData)o.body=b;else if(b){o.headers["Content-Type"]="application/json";o.body=JSON.stringify(b)}
 return fetch(u,o).then(function(r){return r.json().catch(function(){return{}}).then(function(d){if(!r.ok){if(r.status===401)showLogin();throw new Error(d.erro||"Erro")}return d})})}
function showLogin(){$("app").style.display="none";$("login").style.display="block"}
function showApp(){$("login").style.display="none";$("app").style.display="block";tab("produtos")}
function tab(t){["produtos","pedidos","config"].forEach(function(x){$("t-"+x).style.display=x===t?"block":"none";$("b-"+x).className=x===t?"on":""});
 if(t==="produtos")loadProds();if(t==="pedidos")loadPeds();if(t==="config")loadConf()}
["produtos","pedidos","config"].forEach(function(t){$("b-"+t).onclick=function(){tab(t)}});
$("entrar").onclick=function(){api("POST","/api/admin/login",{senha:$("senha").value}).then(function(){$("senha").value="";showApp()}).catch(function(e){$("lerr").textContent=e.message})};
$("senha").onkeydown=function(e){if(e.key==="Enter")$("entrar").click()};
$("sair").onclick=function(){api("POST","/api/admin/logout").then(showLogin)};

function loadProds(){api("GET","/api/admin/produtos").then(function(ps){
 $("lista").innerHTML=ps.map(function(p){return '<div class="r'+(p.ativo===false?' off':'')+'"><div style="display:flex;gap:10px;align-items:center">'+(p.imagem?'<img src="'+esc(p.imagem)+'" alt="">':'')+'<div><strong>'+esc(p.nome)+'</strong><br><small>'+CAT[p.cat]+' · '+R(p.preco)+(p.ativo===false?' · oculto':'')+'</small></div></div><div><button class="g" data-e="'+esc(p.id)+'">Editar</button> <button class="g" data-d="'+esc(p.id)+'">Excluir</button></div></div>'}).join("")||'<p class="m">Nenhum produto.</p>';
 $("lista").onclick=function(e){var t=e.target;if(t.dataset.e)abrir(ps.filter(function(p){return p.id===t.dataset.e})[0]);
  if(t.dataset.d&&confirm("Excluir este produto?"))api("DELETE","/api/admin/produtos/"+t.dataset.d).then(loadProds)}})}
function kitVis(){$("w-inclui").style.display=$("f-cat").value==="kit"?"block":"none"}
function prev(){$("prev").innerHTML=img?'<img src="'+esc(img)+'" style="width:120px;border-radius:10px"> <button class="g" id="rmimg">Remover foto</button>':'';if(img)$("rmimg").onclick=function(){img="";prev()}}
function abrir(p){cur=p||null;p=p||{cat:"bolo",ativo:true};img=p.imagem||"";
 $("f-cat").value=p.cat;$("f-nome").value=p.nome||"";$("f-sabor").value=p.sabor||"";$("f-desc").value=p.desc||"";$("f-preco").value=p.preco!=null?String(p.preco).replace(".",","):"";
 $("f-hora-inicio").value=p.horaInicio||"08:00";$("f-hora-fim").value=p.horaFim||"20:00";
 $("f-inclui").value=(p.inclui||[]).join("\n");$("f-ativo").checked=p.ativo!==false;$("f-foto").value="";$("ferr").textContent="";kitVis();prev();$("form").style.display="block";$("form").scrollIntoView()}
$("novo").onclick=function(){abrir(null)};$("cancelar").onclick=function(){$("form").style.display="none"};$("f-cat").onchange=kitVis;
$("f-foto").onchange=function(){var f=this.files[0];if(!f)return;var fd=new FormData();fd.append("imagem",f);
 api("POST","/api/admin/upload",fd).then(function(d){img=d.imagem;prev()}).catch(function(e){$("ferr").textContent=e.message})};
$("salvar").onclick=function(){var b={cat:$("f-cat").value,nome:$("f-nome").value,sabor:$("f-sabor").value,desc:$("f-desc").value,preco:parseFloat($("f-preco").value.replace(",",".")),
 horaInicio:$("f-hora-inicio").value,horaFim:$("f-hora-fim").value,inclui:$("f-inclui").value.split("\n"),ativo:$("f-ativo").checked,imagem:img};
 api(cur&&cur.id?"PUT":"POST","/api/admin/produtos"+(cur&&cur.id?"/"+cur.id:""),b).then(function(){$("form").style.display="none";loadProds()}).catch(function(e){$("ferr").textContent=e.message})};

function loadPeds(){api("GET","/api/admin/pedidos").then(function(ps){
 $("peds").innerHTML=ps.map(function(p){return '<div class="box"><strong>Pedido #'+p.numero+'</strong> <small>'+new Date(p.criadoEm).toLocaleString("pt-BR")+'</small><br>'+(p.nome?esc(p.nome)+' · ':'')+(p.data?'para '+esc(String(p.data).split('-').reverse().join('/'))+(p.hora?' às '+esc(p.hora):''):'')+
  '<ul>'+p.itens.map(function(i){return '<li>'+i.qtd+(i.cat==="salgado"||i.cat==="doce"?' un ':'x ')+esc(i.nome)+(i.kg?' ('+String(i.kg).replace(".",",")+' kg)':'')+' – '+R(i.sub/100)+'</li>'}).join("")+'</ul><strong>Total: '+R(p.total/100)+'</strong> '+
  '<select data-n="'+p.numero+'" style="width:auto">'+["novo","confirmado","entregue","cancelado"].map(function(s){return '<option'+(s===p.status?' selected':'')+'>'+s+'</option>'}).join("")+'</select></div>'}).join("")||'<p class="m">Nenhum pedido ainda.</p>';
 $("peds").onchange=function(e){if(e.target.dataset.n)api("PATCH","/api/admin/pedidos/"+e.target.dataset.n,{status:e.target.value})}})}
function loadConf(){api("GET","/api/admin/config").then(function(c){$("c-loja").value=c.loja;$("c-zap").value=c.whatsapp})}
$("c-salvar").onclick=function(){api("PUT","/api/admin/config",{loja:$("c-loja").value,whatsapp:$("c-zap").value}).then(function(){$("cerr").textContent="Salvo!"}).catch(function(e){$("cerr").textContent=e.message})};
api("GET","/api/admin/sessao").then(showApp).catch(function(){});
