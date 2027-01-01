/* Botão "LogTowerApp: atualizar Ponto" — roda no Gestão do Ponto (Senior), já logado como gestor.
   Lê, desde jan/2026 até o mês atual: totais do mês por colaborador (faltas, horas extras), saldo do banco de horas (horas e valor em R$)
   e as ocorrências com data (faltas, atestados, suspensões, folgas…). Usa a mesma sessão da tela (o cabeçalho
   que a própria tela manda para o servidor) — nada de senha. O LogTowerApp guarda só quem está no cadastro do time. */
(async()=>{ const B=window.LTB; const msg=(t,c)=>B.msg(t,c);
 if(!/pontoeletronico\.tcemar\.com\.br/.test(location.host)){ msg('⚠ Use este favorito com o Gestão do Ponto aberto (já logado).','#ef4444'); return; }
 if(/\/login/i.test(location.pathname)){ msg('⚠ Entre no Gestão do Ponto primeiro e clique no favorito de novo.','#ef4444'); return; }
 const API='/gestaoponto-backend/api/', esp=ms=>new Promise(r=>setTimeout(r,ms)), pad=n=>String(n).padStart(2,'0');
 /* 1) pega o cabeçalho de sessão que a própria tela usa nas chamadas ao servidor */
 if(!window.__ltPH){ const sh=XMLHttpRequest.prototype.setRequestHeader, op=XMLHttpRequest.prototype.open;
  XMLHttpRequest.prototype.open=function(m,u){ this.__ltu=String(u); return op.apply(this,arguments); };
  XMLHttpRequest.prototype.setRequestHeader=function(k,v){ try{ if(/gestaoponto-backend/.test(this.__ltu||'')&&!/^if-modified-since$/i.test(k)) (window.__ltPH=window.__ltPH||{})[k]=v; }catch(e){} return sh.apply(this,arguments); }; }
 const temH=()=>window.__ltPH&&Object.keys(window.__ltPH).some(k=>/assertion|authorization/i.test(k));
 if(!temH()){ msg('⏳ Ponto: preparando a leitura…');
  try{ const a=[...document.querySelectorAll('.page-sidebar a, nav a, a')].find(x=>/^\s*Analytics\s*$/i.test(x.textContent||'')); if(a) a.click(); }catch(e){}
  for(let i=0;i<8&&!temH();i++) await esp(500);
  if(!temH()){ msg('👉 Ponto: clique em qualquer item do menu à esquerda (ex.: Analytics ou Acertos da minha equipe).\nAssim que a tela carregar, a leitura começa sozinha.','#f59e0b'); for(let i=0;i<120&&!temH();i++) await esp(500); }
  if(!temH()){ msg('⚠ Ponto: não consegui ler a sessão desta tela. Recarregue a página (F5) e clique no favorito de novo.','#ef4444'); return; } }
 const H=Object.assign({},window.__ltPH,{Accept:'application/json'});
 const g=async u=>{ const r=await fetch(API+u,{headers:H}); const t=await r.text(); let j=null; try{ j=JSON.parse(t); }catch(e){} if(!r.ok) throw new Error((j&&j.mensagens&&j.mensagens[0])||('HTTP '+r.status)+' em '+u.split('?')[0]); return j; };
 const lista=j=>Array.isArray(j)?j:(j&&Array.isArray(j.result)?j.result:(j&&j.result&&Array.isArray(j.result.data)?j.result.data:[]));
 /* acha a lista de pessoas em qualquer formato de resposta: primeiro o padrão, depois a 1ª lista de objetos que aparecer */
 const listaQ=(j,d=0)=>{ const L=d?[]:lista(j); if(L.length) return L; if(!j||typeof j!=='object'||d>4) return []; if(Array.isArray(j)) return j.length&&typeof j[0]==='object'?j:[]; for(const v of Object.values(j)){ const x=listaQ(v,d+1); if(x.length) return x; } return []; };
 const cp=(o,k)=>{ if(!o) return null; if(o[k]!=null) return o[k]; return k.split('.').reduce((a,p)=>a==null?null:a[p],o); };
 const pag=async u=>{ const out=[]; for(let s=0;s<20000;s+=50){ const L=lista(await g(u+(u.includes('?')?'&':'?')+'limit=50&start='+s)); out.push(...L); if(L.length<50) break; } return out; };
 const hoje=new Date(), isoD=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
 /* mês fechado não muda: lê só o mês anterior e o atual (em janeiro: dezembro e janeiro). Os meses antigos já estão no LogTowerApp e continuam lá (Douglas 01/01/2027) */
 const meses=[]; for(let d=new Date(hoje.getFullYear(),hoje.getMonth()-1,1); d<=hoje; d=new Date(d.getFullYear(),d.getMonth()+1,1)) meses.push(d.getFullYear()+'-'+pad(d.getMonth()+1));
 let errD=0; const t0=Date.now(); const out={v:2,at:new Date().toISOString(),de:'2026-01-01',ate:isoD(hoje),filtros:[],meses:{},oc:[],avisos:[]};
 try{
  /* filtros do gestor (ARMAZEM, ENTREGA…): lê todos; o LogTowerApp separa pelo cadastro do time */
  let F=[]; try{ F=lista(await g('filtros-usuarios?gestor=S&limit=50&q=&start=0')).map(x=>({c:x.codigo,n:x.nome})); }catch(e){} out.filtros=F; const FS=F.length?F:[{c:'',n:'(sem filtro)'}];
  const temArm=FS.some(f=>/armaz/i.test(f.n)); /* dia a dia: só o filtro ARMAZEM, se existir */ let jaLeu=false; try{ jaLeu=localStorage.getItem('lt_jor_ok')==='1'; }catch(e){}
  const fq=f=>f.c!==''?'&filtroUsuario='+f.c:'';
  for(const [i,m] of meses.entries()){ msg(`⏳ Ponto: mês ${m.slice(5)}/${m.slice(0,4)} (${i+1} de ${meses.length})…`);
   let cc=null; try{ const j=await g('codigos-calculo/buscar-codigo-calculo-competencia?competencia='+m+'-01&empresa=1&gestor=S&isTelaColaborador=N'); cc=j&&j.result&&j.result.codigoCalculo; }catch(e){ out.avisos.push(m+': '+e.message); }
   if(!cc||!cc.codigoCalculo){ out.avisos.push(m+': sem código de cálculo'); continue; }
   const M=out.meses[m]={cc:cc.codigoCalculo,ini:cc.inicioApuracao,fim:cc.fimApuracao,tot:[],bh:[],vl:[]}; const vistos=new Set(), vistosB=new Set(), PS=[];
   for(const f of FS){
    try{ (await pag('empresas/1/acerto-ponto-gestor/totalizadores-colaboradores?codigoCalculo='+cc.codigoCalculo+fq(f)+'&gestor=S&q=')).forEach(x=>{ const c=x.colaborador||{}; if(vistos.has(c.id)) return; vistos.add(c.id); if(!temArm||/armaz/i.test(f.n)) PS.push(c);
      M.tot.push([c.numeroCadastro,c.nome,(x.totalizadores||[]).map(t=>[(t.totalizador||{}).codigo,(t.totalizador||{}).descricao,t.quantidadeHoras,t.quantidadeMinutos]),f.n]); }); }catch(e){ out.avisos.push(m+' totais '+f.n+': '+e.message); }
    try{ (await pag('contas-bancos-horas/resumo?codigoCalculo='+cc.codigoCalculo+'&empresa=1'+fq(f)+'&gestor=S&somenteAbertas=true')).forEach(x=>{ const c=x.colaborador||{}, s=x.saldo||{}, k=c.id+'|'+((x.bancoHoras||{}).codigo); if(vistosB.has(k)) return; vistosB.add(k);
      M.bh.push([c.numeroCadastro,c.nome,(x.bancoHoras||{}).descricao||'',s.saldoHorasInicial,s.horasPositivas,s.horasNegativas,s.saldoHorasFinal]); }); }catch(e){ out.avisos.push(m+' banco '+f.n+': '+e.message); }
   }
   /* dia a dia (DSR trabalhado): só os dias de folga e feriado. Na 1ª vez lê todos os meses; depois, só os 2 últimos */
   if(!jaLeu||i>=meses.length-2){ msg(`⏳ Ponto: jornadas de ${m.slice(5)}/${m.slice(0,4)} (${PS.length} pessoas)…`); M.dias=[]; M.mar=[]; const fila=PS.slice(); let er=0; await Promise.all([1,2,3,4].map(async()=>{ while(fila.length){ const c=fila.shift(); try{
     const j=await g('acertoPontoColaboradorPeriodo/colaborador/'+c.id+'?codigoCalculo='+cc.codigoCalculo+'&dataFinal='+cc.fimApuracao+'&dataInicial='+cc.inicioApuracao+'&gestor=S&isTelaColaborador=N&orderby=dataApuracao'); const L=[], A=[];
     ((j&&j.apuracao)||[]).forEach(d=>{ const mx=(d.marcacoes||[]).map(x=>(x.dataAcesso>d.dataApuracao?'+':x.dataAcesso<d.dataApuracao?'-':'')+x.horaAcesso); if(mx.length) A.push([d.dataApuracao,mx,(d.situacoesApuradas||[]).some(s=>(s.situacao||{}).codigo===999)?1:0]); /* todas as marcações: intra e interjornada */
      const h=String((d.horario||{}).descricao||''), t=/^\s*dsr/i.test(h)?'D':/descanso/i.test(h)?'S':/feriado/i.test(h)?'F':''; if(!t) return; const mk=(d.marcacoes||[]).map(x=>x.horaAcesso), st=d.situacoesApuradas||[];
      const min=st.filter(s=>/extra.*100\s*%/i.test((s.situacao||{}).descricao||'')).reduce((a,s)=>{ const q=String(s.quantidadeHoras||'').split(':'); return a+(+q[0]||0)*60+(+q[1]||0); },0);
      L.push([d.dataApuracao,t,min,mk,mk.length%2===1||(mk.length>0&&!min)||st.some(s=>(s.situacao||{}).codigo===999)?1:0]); });
     M.dias.push([c.numeroCadastro,c.nome,L]); M.mar.push([c.numeroCadastro,c.nome,A]); }catch(e){ er++; } } })); if(er){ errD+=er; out.avisos.push(m+': dias de '+er+' pessoa(s) não lidos'); if(er>PS.length/10){ delete M.dias; delete M.mar; } } }
   /* valor (R$) do banco de horas por pessoa: a mesma consulta do Analytics › Banco de Horas. Cada tipo traz uma parte das pessoas; junta por pessoa + banco */
   const V={}; let forma=''; for(const tp of ['SALDO_POSITIVO','SALDO_NEGATIVO','CREDITO','DEBITO']){ try{ const vis=new Set(); for(let s=0;s<20000;){ const R=await g('analytics/bancos-horas/projecoes/detalhes?competencia='+m+'-01&empresa=1&gestor=S&limit=50&orderBy=-totalHoras.saldo&q=&showFinancialValues=S&start='+s+'&tipo='+tp); const L=listaQ(R); if(!L.length&&!s&&!forma) forma=R&&typeof R==='object'?Object.keys(R).slice(0,6).join(','):typeof R; let novo=0;
      L.forEach(x=>{ const c=x.colaborador||{}, cd=c.numeroCadastro!=null?c.numeroCadastro:cp(x,'colaborador.numeroCadastro'), bc=cp(x,'bancoHoras.codigo'), k=cd+'|'+bc; if(cd==null) return; if(vis.has(k)) return; vis.add(k); novo++; const o=V[k]=V[k]||[cd,c.nome||cp(x,'colaborador.nome')||'',bc,null,null,null]; ['Pagar','Descontar','Saldo'].map(n=>cp(x,'totalHoras.valorHoras'+n)).forEach((v,i)=>{ if(v!=null&&o[3+i]==null) o[3+i]=v; }); });
      if(!L.length||!novo) break; s+=L.length; } }catch(e){ out.avisos.push(m+' valor '+tp+': '+e.message); } }
   M.vl=Object.values(V); if(!M.vl.length) out.avisos.push(m+': valores (R$) vieram vazios'+(forma?' ['+forma+']':'')); if(M.vl.length&&!M.vl.some(x=>x[5]!=null)) out.avisos.push(m+': o Ponto não devolveu os valores em R$');
  }
  /* ocorrências com data (afastamentos/situações): o período inteiro */
  msg('⏳ Ponto: ocorrências (faltas, atestados, suspensões…) desde 01/01…'); const vistosO=new Set();
  for(const f of FS){ try{ (await pag('historicos/afastamentos?gestor=S&empresa=1'+fq(f)+'&dataInicial=2026-01-01&dataFinal='+isoD(hoje))).forEach(x=>{ if(vistosO.has(x.id)) return; vistosO.add(x.id); const c=x.colaborador||{}, s=x.situacao||{};
     if((x.dataFinal||'9999')<'2026-01-01') return; out.oc.push([c.numeroCadastro,c.nome,s.codigo,String(s.descricao||'').trim(),x.dataInicial,x.dataFinal,x.horaInicial||'',x.horaFinal||'']); }); }catch(e){ out.avisos.push('ocorrências '+f.n+': '+e.message); } }
 }catch(e){ msg('⚠ Ponto: '+(e.message||e),'#ef4444'); return; }
 const nT=Object.values(out.meses).reduce((t,M)=>t+M.tot.length,0);
 const res=`Ponto: ${Object.keys(out.meses).length} mês(es) · ${nT} totais de colaborador · ${out.oc.length} ocorrências · valores (R$) de ${Math.max(0,...Object.values(out.meses).map(M=>M.vl.length))} pessoas (${Math.round((Date.now()-t0)/1000)} s)`+(out.avisos.length?'\n⚠ '+out.avisos.slice(0,4).join('\n⚠ '):'');
 if(!(window.__ltw&&!window.__ltw.closed)){ try{ window.__ltw=window.open(B.LT+'/#carga','lt_bt'); }catch(e){} }
 /* só depois que o LogTowerApp confirmar a gravação dos dias as próximas leituras ficam curtas */
 const okD=e=>{ if(e.origin!==B.LT||!e.data||e.data.lt!=='done') return; window.removeEventListener('message',okD); if(e.data.ok&&/intra\/interjornada(?! não)/.test(e.data.msg||'')&&!errD) try{ localStorage.setItem('lt_jor_ok','1'); }catch(x){} }; window.addEventListener('message',okD);
 await B.enviar('ponto',[{q:'ponto',name:'ponto_'+isoD(hoje)+'.json',text:JSON.stringify(out)}],res);
})();
