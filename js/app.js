
var KEY="jogos-internos-v1",S,tab="tabela";
function seed(){var t=function(i,m,n){return{id:i,mod:m,name:n}};
return{active:"m1",mods:[{id:"m1",name:"Futsal"},{id:"m2",name:"Vôlei"}],
teams:[t("a","m1","Financeiro"),t("b","m1","Tecnologia"),t("c","m1","Comercial"),t("d","m1","Operações"),t("e","m2","RH"),t("f","m2","Marketing"),t("g","m2","Suporte")],
matches:[{id:"x1",mod:"m1",a:"a",b:"b",sa:3,sb:2,date:"2026-12-03",place:"Quadra 1"},{id:"x2",mod:"m1",a:"c",b:"d",sa:1,sb:1,date:"2026-12-03",place:"Quadra 1"},{id:"x3",mod:"m1",a:"a",b:"c",sa:null,sb:null,date:"2026-12-10",place:"Quadra 2"}]}}
function load(){try{var r=localStorage.getItem(KEY);if(r)return JSON.parse(r)}catch(e){}return seed()}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
S=load();
function $(id){return document.getElementById(id)}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function uid(){return Math.random().toString(36).slice(2,9)}
function teams(){return S.teams.filter(function(t){return t.mod===S.active})}
function tn(id){var t=S.teams.find(function(x){return x.id===id});return t?t.name:"?"}
function fmt(d){if(!d)return"Sem data";var p=d.split("-");return p[2]+"/"+p[1]+"/"+p[0]}
function standings(){var m={};teams().forEach(function(t){m[t.id]={n:t.name,p:0,j:0,v:0,e:0,d:0,gp:0,gc:0}});
S.matches.filter(function(x){return x.mod===S.active&&x.sa!=null&&x.sb!=null&&m[x.a]&&m[x.b]}).forEach(function(x){
var A=m[x.a],B=m[x.b];A.j++;B.j++;A.gp+=x.sa;A.gc+=x.sb;B.gp+=x.sb;B.gc+=x.sa;
if(x.sa>x.sb){A.v++;A.p+=3;B.d++}else if(x.sa<x.sb){B.v++;B.p+=3;A.d++}else{A.e++;B.e++;A.p++;B.p++}});
return Object.keys(m).map(function(k){return m[k]}).sort(function(a,b){return b.p-a.p||(b.gp-b.gc)-(a.gp-a.gc)||b.gp-a.gp||a.n.localeCompare(b.n)})}
function renderHead(){
$("mods").innerHTML=S.mods.map(function(m){return'<button class="chip" aria-pressed="'+(m.id===S.active)+'" data-m="'+m.id+'">'+esc(m.name)+'</button>'}).join("")+'<button class="chip add" id="addMod">+ Modalidade</button>';
var T=[["tabela","Classificação"],["jogos","Jogos"],["equipes","Equipes"]];
$("tabs").innerHTML=T.map(function(t){return'<button role="tab" aria-selected="'+(t[0]===tab)+'" data-t="'+t[0]+'">'+t[1]+'</button>'}).join("")}
function viewTabela(){var r=standings();
if(!r.length)return'<div class="card empty">Cadastre equipes na aba Equipes para ver a classificação.</div>';
return'<div class="card scroll"><table><thead><tr><th>#</th><th>Equipe</th><th>Pts</th><th>J</th><th>V</th><th>E</th><th>D</th><th>GP</th><th>GC</th><th>SG</th></tr></thead><tbody>'+
r.map(function(x,i){return'<tr class="'+(i===0&&x.j?"lead":"")+'"><td>'+(i+1)+'</td><td>'+esc(x.n)+'</td><td class="pts">'+x.p+'</td><td>'+x.j+'</td><td>'+x.v+'</td><td>'+x.e+'</td><td>'+x.d+'</td><td>'+x.gp+'</td><td>'+x.gc+'</td><td>'+(x.gp-x.gc)+'</td></tr>'}).join("")+'</tbody></table></div><p class="empty">Vitória vale 3 pontos e empate vale 1. Desempate por saldo de gols e gols pró.</p>'}
function viewJogos(){var ts=teams(),opts=ts.map(function(t){return'<option value="'+t.id+'">'+esc(t.name)+'</option>'}).join("");
var ms=S.matches.filter(function(x){return x.mod===S.active}).sort(function(a,b){return(a.date||"9").localeCompare(b.date||"9")});
var form=ts.length>1?'<div class="card"><h2>Agendar jogo</h2><div class="row"><label>Equipe A<select id="fa">'+opts+'</select></label><label>Equipe B<select id="fb">'+opts+'</select></label><label>Data<input type="date" id="fd"></label><label>Local<input id="fp" placeholder="Quadra 1"></label><button class="btn pri" id="addMatch">Agendar jogo</button></div><div class="row" style="margin-top:10px"><button class="btn" id="gen">Gerar todos contra todos</button></div></div>':'<div class="card empty">Cadastre ao menos duas equipes para agendar jogos.</div>';
var list=ms.length?ms.map(function(x){var done=x.sa!=null&&x.sb!=null;
return'<div class="match"><div class="t r '+(done&&x.sa>x.sb?"win":"")+'">'+esc(tn(x.a))+'</div><div class="score"><input type="number" min="0" aria-label="Gols de '+esc(tn(x.a))+'" data-s="a" data-id="'+x.id+'" value="'+(x.sa==null?"":x.sa)+'">×<input type="number" min="0" aria-label="Gols de '+esc(tn(x.b))+'" data-s="b" data-id="'+x.id+'" value="'+(x.sb==null?"":x.sb)+'"></div><div class="t '+(done&&x.sb>x.sa?"win":"")+'">'+esc(tn(x.b))+'</div><div class="meta"><span>'+fmt(x.date)+(x.place?" — "+esc(x.place):"")+" · "+(done?"Encerrado":"Agendado")+'</span><button class="x" aria-label="Excluir jogo" data-del="'+x.id+'">✕</button></div></div>'}).join(""):'<div class="empty">Nenhum jogo ainda. Agende o primeiro acima.</div>';
return form+'<div class="card"><h2>Calendário e resultados</h2>'+list+'</div>'}
function viewEquipes(){var ts=teams();
return'<div class="card"><h2>Nova equipe em '+esc(S.mods.find(function(m){return m.id===S.active}).name)+'</h2><div class="row"><label>Nome da equipe<input id="tname" placeholder="Ex.: Logística"></label><button class="btn pri" id="addTeam">Adicionar equipe</button></div></div><div class="card"><h2>Equipes ('+ts.length+')</h2>'+(ts.length?ts.map(function(t){return'<div class="li"><span>'+esc(t.name)+'</span><button class="x" aria-label="Remover '+esc(t.name)+'" data-dt="'+t.id+'">✕</button></div>'}).join(""):'<div class="empty">Nenhuma equipe cadastrada.</div>')+'</div><div class="card"><button class="btn" id="delMod">Excluir esta modalidade</button></div>'}
function render(){renderHead();$("view").innerHTML=tab==="tabela"?viewTabela():tab==="jogos"?viewJogos():viewEquipes()}
document.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;var d=b.dataset;
if(d.m){S.active=d.m}else if(d.t){tab=d.t}
else if(b.id==="addMod"){var n=prompt("Nome da modalidade (ex.: Vôlei, Xadrez)");if(!n||!n.trim())return;var id=uid();S.mods.push({id:id,name:n.trim()});S.active=id}
else if(b.id==="addTeam"){var v=$("tname").value.trim();if(!v){$("tname").focus();return}S.teams.push({id:uid(),mod:S.active,name:v})}
else if(d.dt){if(!confirm("Remover a equipe e os jogos dela?"))return;S.teams=S.teams.filter(function(t){return t.id!==d.dt});S.matches=S.matches.filter(function(x){return x.a!==d.dt&&x.b!==d.dt})}
else if(b.id==="delMod"){if(S.mods.length<2){alert("Mantenha ao menos uma modalidade.");return}if(!confirm("Excluir a modalidade com equipes e jogos?"))return;var a=S.active;S.mods=S.mods.filter(function(m){return m.id!==a});S.teams=S.teams.filter(function(t){return t.mod!==a});S.matches=S.matches.filter(function(x){return x.mod!==a});S.active=S.mods[0].id}
else if(b.id==="addMatch"){var A=$("fa").value,B=$("fb").value;if(A===B){alert("Escolha duas equipes diferentes.");return}S.matches.push({id:uid(),mod:S.active,a:A,b:B,sa:null,sb:null,date:$("fd").value,place:$("fp").value.trim()})}
else if(b.id==="gen"){var ts=teams(),n=0;for(var i=0;i<ts.length;i++)for(var j=i+1;j<ts.length;j++){var ex=S.matches.some(function(x){return x.mod===S.active&&((x.a===ts[i].id&&x.b===ts[j].id)||(x.a===ts[j].id&&x.b===ts[i].id))});if(!ex){S.matches.push({id:uid(),mod:S.active,a:ts[i].id,b:ts[j].id,sa:null,sb:null,date:"",place:""});n++}}if(!n)alert("Todos os confrontos já existem.")}
else if(d.del){S.matches=S.matches.filter(function(x){return x.id!==d.del})}
else return;
save();render()});
document.addEventListener("change",function(e){var i=e.target;if(!i.dataset.s)return;var x=S.matches.find(function(m){return m.id===i.dataset.id});
x[i.dataset.s==="a"?"sa":"sb"]=i.value===""?null:Math.max(0,parseInt(i.value,10)||0);save();render()});
render();
