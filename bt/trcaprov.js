/* Botão "LogTowerApp: aprovar trocas" — roda no Promax (tela do menu, já logado).
   1) lê a 03.18.05 da data escolhida e separa as TROCAS (justificativa Produto avariado / Quebra) pendentes;
   2) abre a 03.18.04 escondida nesta aba, consulta a data, marca "A" só nessas solicitações e clica em Salvar;
   3) mostra o resultado e registra no LogTowerApp. Reposições e o resto ficam como estão. */
(async()=>{ const B=window.LTB; const msg=(t,c)=>{ B.msg(t,c); try{ const P=window.__ltPop, st=P&&!P.closed&&P.document.getElementById('st'); if(st){ st.style.whiteSpace='pre-line'; st.style.color=c||''; st.textContent=t+'\n\n('+new Date().toLocaleTimeString('pt-BR')+')'; } }catch(e){} };
 if(!/promaxcloud\.com\.br/.test(location.host)){ msg('⚠ Use este favorito com o Promax aberto (tela do menu).','#ef4444'); return; }
 const esp=ms=>new Promise(r=>setTimeout(r,ms)), pad=n=>String(n).padStart(2,'0'), br=d=>pad(d.getDate())+'/'+pad(d.getMonth()+1)+'/'+d.getFullYear();
 const ontem=new Date(Date.now()-864e5);
 /* o dia é escolhido na própria janela que abriu no clique (um prompt ficaria escondido atrás dela) */
 const pede=()=>new Promise(res=>{ const P=window.__ltPop; if(!P||P.closed) return res(prompt('Aprovar as TROCAS pendentes abertas em qual dia? (dd/mm/aaaa)',br(ontem))||'');
   const D=P.document; D.open(); D.write(`<!doctype html><html><head><meta charset="utf-8"><title>Aprovar trocas · LogTowerApp</title></head><body style="font:15px Arial;background:#0f1b2d;color:#e6edf7;padding:30px"><h2 style="margin:0 0 6px">🔁 Aprovar trocas (03.18.04)</h2><div style="opacity:.8;margin-bottom:18px">Marca "A" só nas TROCAS pendentes (justificativa Produto avariado ou Quebra, pela 03.18.05) e salva. Reposições ficam para você.</div><label>Solicitações de <input id="d" value="${br(ontem)}" style="font:16px Arial;padding:6px;width:120px"></label> <label>até <input id="a" value="${br(ontem)}" style="font:16px Arial;padding:6px;width:120px"></label><div style="opacity:.7;font-size:13px;margin:6px 0 14px">As duas datas no mesmo mês (regra da 03.18.04).</div> <button id="ok" style="font:bold 15px Arial;padding:8px 18px;background:#f59e0b;border:0;border-radius:8px;cursor:pointer">Aprovar trocas</button> <button id="no" style="font:15px Arial;padding:8px 14px;margin-left:6px">Cancelar</button><div id="st" style="margin-top:20px;opacity:.8"></div></body></html>`); D.close();
   const go=()=>{ const v=D.getElementById('d').value.trim()+'|'+D.getElementById('a').value.trim(); D.getElementById('st').textContent='Lendo a 03.18.05… (acompanhe o aviso no canto da tela do Promax)'; res(v); };
   D.getElementById('ok').onclick=go; D.getElementById('d').onkeydown=D.getElementById('a').onkeydown=e=>{ if(e.key==='Enter') go(); }; D.getElementById('no').onclick=()=>res(''); D.getElementById('d').focus(); });
 const resp=String(window.__ltDry?window.__ltDryDt:await pede()).trim(); let [de,ate]=resp.split('|').map(x=>(x||'').trim()); if(!ate) ate=de;
 const okD=x=>/^\d{2}\/\d{2}\/\d{4}$/.test(x||''), iso=x=>x.split('/').reverse().join('-');
 if(okD(de)&&okD(ate)&&iso(de)>iso(ate)) [de,ate]=[ate,de];
 if(okD(de)&&okD(ate)&&de.slice(3)!==ate.slice(3)){ try{ window.__ltPop&&window.__ltPop.close(); }catch(e){} msg('⚠ As datas precisam estar no mesmo mês (regra da 03.18.04). Rode uma vez para cada mês.','#ef4444'); return; }
 const dt=okD(de)&&okD(ate)?ate:''; const per=de===ate?de:de+' a '+ate;
 if(!/^\d{2}\/\d{2}\/\d{4}$/.test(dt)){ try{ window.__ltPop&&window.__ltPop.close(); }catch(e){} msg('Cancelado.'); return; }
 const TROCA=/^(PRODUTO AVARIADO|QUEBRA)$/;
 const nrm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toUpperCase();
 /* sessão desta aba (a mesma que a tela usa) */
 const sids=[]; const olha=(w,n)=>{ if(n>4) return; try{ [w.location.href,...[...w.document.querySelectorAll('frame,iframe,a,form')].map(e=>e.getAttribute('src')||e.getAttribute('href')||e.getAttribute('action')||'')].forEach(u=>{ const m=String(u).match(/SessionID=([^&"'#]+)/i); if(m) sids.push(decodeURIComponent(m[1])); }); w.document.querySelectorAll('input[name=SessionID]').forEach(i=>i.value&&sids.push(i.value)); for(let i=0;i<w.frames.length;i++) olha(w.frames[i],n+1); }catch(e){} }; olha(window,0);
 const SID=sids[0]; if(!SID){ msg('⚠ Não achei a sessão do Promax nesta aba. Entre no Promax e clique no favorito na tela do menu.','#ef4444'); return; }
 const base=new URL('/pw/cgi-bin/PP00100.exe',location.href).href, sub=()=>Math.random().toString(36).slice(2,10);
 const dec=async r=>new TextDecoder('windows-1252').decode(await r.arrayBuffer()), get=async u=>dec(await fetch(new URL(u,base),{credentials:'include'}));
 /* 03.18.05 completa (mesma do botão do Promax): de 01/01 na 1ª vez ou últimos 60 dias — para o LogTowerApp ficar com os números atualizados depois da aprovação (Douglas 27/12) */
 const exp1805=async()=>{ const hj=new Date(), isoD=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate()); const ult=localStorage.getItem('ltp_trc_ult'); let a=new Date(hj.getFullYear(),0,1); if(ult){ const u=new Date(ult+'T12:00:00'); u.setDate(u.getDate()-60); if(u>a) a=u; }
  const t0=await get(base+'?SessionID='+encodeURIComponent(SID)+'&ppopcao=7&call=031805000000&SubSessionID='+sub()); const fr=[...new DOMParser().parseFromString(t0,'text/html').querySelectorAll('frame')].map(f=>f.getAttribute('src')); if(fr.length<2) throw new Error('a 03.18.05 não abriu');
  await get(fr[0]); const h=await get(fr[1]); const F=new DOMParser().parseFromString(h,'text/html').querySelector('form'); const act=new URL(F.getAttribute('action')||fr[1],base).href;
  const p=new URLSearchParams(); const dataRe=/^\d{2}\/\d{2}\/\d{4}$/; let nd=0; const lb=e=>((e.closest('td,tr,label')||e.parentElement||{}).textContent||'');
  [...F.elements].forEach(e=>{ if(!e.name||e.type==='button'||e.type==='submit') return; if(e.type==='radio'&&!e.checked) return; let v=e.value||'';
   if(e.type==='checkbox'){ if(/hecto|qlik|z[eé] seller/i.test(lb(e))||/hecto|qlik|zeseller/i.test(e.name)) return; p.set(e.name,e.value||'S'); return; }
   if(e.tagName==='SELECT'){ const o=[...e.options].find(x=>/^\s*todas/i.test(x.text)); if(o) v=o.value; } else if(dataRe.test(v)&&nd++===0) v=br(a);
   p.set(e.name,v); });
  p.set('dtReposicaoInicial',br(a)); p.set('dtReposicaoFinal',br(hj)); [['cdSolicitacaoInicial','0'],['cdSolicitacaoFinal','999999'],['cdClienteInicial','0'],['cdClienteFinal','99999999'],['nrNotaFiscalInicial','0'],['nrNotaFiscalFinal','999999999']].forEach(([k,v])=>p.set(k,v)); p.set('opcao','1');
  let t=await dec(await fetch(act,{method:'POST',body:p,credentials:'include'})); const al=(t.match(/<script>\s*alert\s*\(\s*'([^']{0,150})/)||[])[1]; if(al) throw new Error(al);
  const ins=[...new DOMParser().parseFromString(t,'text/html').querySelectorAll('form input')]; if(!ins.some(e=>e.name==='paginaatual')) throw new Error(/Nenhuma informa/i.test(t)?'Nenhuma informação':'relatório não gerado');
  const p2=new URLSearchParams(ins.map(e=>[e.name,e.value])); p2.set('opcao','88'); p2.set('opcaorelat','3'); t=await dec(await fetch(act,{method:'POST',body:p2,credentials:'include'})); const m=t.match(/\.\.\/tmp\/rels\/[^"']+\.csv\.inf/); if(!m) throw new Error('sem CSV');
  const tx=await dec(await fetch(new URL(m[0],act),{credentials:'include'})); const L=tx.split(/\r?\n/).filter(l=>l.trim()); const H=L[0].split(';').map(x=>x.trim());
  const keep=['Código Cliente','Nome Cliente','Solicitação Reposição','Tipo Solicitação','Data Solicitação','Hora','Status Solicitação','Data Ação','Usuario Ação','Mapa Reposição','Nota Fiscal/Serie','Status NF','Produto','Descrição Produto','Quantidade','U.M.','Valor','Justificativa','Mapa Origem','NF Origem','Placa','Nome Motorista','Nome Ajudante - Entrega','Sistema Origem','Opção de Reposição','Observação'];
  const ix=keep.map(k=>H.indexOf(k)).filter(i=>i>=0); const out='\ufeff'+L.map(l=>{ const c=l.split(';'); return ix.map(i=>(c[i]||'').trim()).join(';'); }).join('\r\n');
  localStorage.setItem('ltp_trc_ult',isoD(hj)); return {q:'trc',name:'promax_031805_'+isoD(hj)+'.csv',text:out,n:L.length-1}; };
 const comTrc=async(files,pre,cor)=>{ msg(pre+'\n⏳ Atualizando a 03.18.05 no LogTowerApp…',cor); try{ const f=await exp1805(); files.push(f); return '\n✓ 03.18.05 atualizada: '+f.n+' linhas'; }catch(e){ return '\n⚠ 03.18.05 não atualizou: '+(e.message||e); } };
 try{
  /* 1) 03.18.05 do dia */
  msg(`Aprovar trocas de ${per}\n⏳ Lendo a 03.18.05…`);
  const t0=await get(base+'?SessionID='+encodeURIComponent(SID)+'&ppopcao=7&call=031805000000&SubSessionID='+sub()); const fr=[...new DOMParser().parseFromString(t0,'text/html').querySelectorAll('frame')].map(f=>f.getAttribute('src')); if(fr.length<2) throw new Error('a 03.18.05 não abriu (sessão expirada?)');
  await get(fr[0]); const h=await get(fr[1]); const f=new DOMParser().parseFromString(h,'text/html').querySelector('form'); const act=new URL(f.getAttribute('action')||fr[1],base).href;
  const p=new URLSearchParams(); [...f.elements].forEach(e=>{ if(!e.name||e.type==='button'||e.type==='submit') return; if((e.type==='checkbox'||e.type==='radio')&&!e.checked) return; p.set(e.name,e.value||''); });
  p.set('dtReposicaoInicial',de); p.set('dtReposicaoFinal',ate); p.set('cdSolicitacaoInicial','0'); p.set('cdSolicitacaoFinal','999999'); p.set('cdClienteInicial','0'); p.set('cdClienteFinal','99999999'); p.set('nrNotaFiscalInicial','0'); p.set('nrNotaFiscalFinal','999999999'); p.set('opcao','1');
  let t=await dec(await fetch(act,{method:'POST',body:p,credentials:'include'})); const al=(t.match(/<script>\s*alert\s*\(\s*'([^']{0,150})/)||[])[1]; if(al) throw new Error('03.18.05: '+al);
  const ins=[...new DOMParser().parseFromString(t,'text/html').querySelectorAll('form input')]; if(!ins.some(e=>e.name==='paginaatual')) throw new Error(/Nenhuma informa/i.test(t)?'a 03.18.05 não tem solicitações em '+per:'a 03.18.05 não gerou o relatório');
  const p2=new URLSearchParams(ins.map(e=>[e.name,e.value])); p2.set('opcao','88'); p2.set('opcaorelat','3'); t=await dec(await fetch(act,{method:'POST',body:p2,credentials:'include'})); const m=t.match(/\.\.\/tmp\/rels\/[^"']+\.csv\.inf/); if(!m) throw new Error('03.18.05 sem CSV');
  const csv=await dec(await fetch(new URL(m[0],act),{credentials:'include'})); const L=csv.replace(/^\ufeff/,'').split(/\r?\n/).filter(l=>l.trim()).map(l=>l.split(';')); const H=L[0].map(x=>nrm(x)); const ix=n=>H.indexOf(nrm(n));
  const iS=ix('Solicitação Reposição'), iSt=ix('Status Solicitação'), iJ=ix('Justificativa'), iV=ix('Valor'), iC=ix('Nome Cliente'); if(iS<0||iJ<0) throw new Error('03.18.05 sem as colunas Solicitação/Justificativa');
  const S={}; L.slice(1).forEach(r=>{ const s=String(+r[iS]||''); if(!s) return; const o=S[s]||(S[s]={s,st:nrm(r[iSt]),js:new Set(),v:0,cli:(r[iC]||'').trim()}); o.js.add(nrm(r[iJ])); o.v+=+String(r[iV]||'0').replace(/\./g,'').replace(',','.')||0; });
  const TR={}; let nR=0; Object.values(S).forEach(o=>{ if(!/PENDENTE/.test(o.st)) return; const tudoTroca=[...o.js].every(j=>TROCA.test(j)); if(tudoTroca) TR[o.s]=o; else nR++; });
  const nT=Object.keys(TR).length; if(!nT){ const t1=`Aprovar trocas de ${per}\nNenhuma TROCA pendente na 03.18.05 (${nR} reposições pendentes ficaram para você).`; const fs=[]; const r1=await comTrc(fs,t1,'#f59e0b');
    if(fs.length){ if(!(window.__ltw&&!window.__ltw.closed)){ try{ window.__ltw=window.open(LTB.LT+'/#carga','lt_bt'); }catch(e){} } if(window.__ltw&&!window.__ltw.closed){ await B.enviar('trcaprov',fs,t1.replace('\n',' · ')+r1.replace('\n',' · ')); return; } }
    msg(t1+r1+(fs.length?'\n(o Chrome bloqueou a janela do LogTowerApp)':''),'#f59e0b'); return; }
  /* 2) 03.18.04 escondida nesta aba, com a correção do Promax no Chrome */
  msg(`Aprovar trocas de ${per}\n✓ 03.18.05: ${nT} trocas pendentes · ${nR} reposições ficam de fora\n⏳ Abrindo a 03.18.04…`);
  /* abre pelo Atalho do próprio menu (mesmo caminho que você usa), pegando a janela que ele abre */
  let mw=null; const ach=w=>{ try{ if(w.document.querySelector('input[name=atalho]')&&typeof w.AtalhoMenu==='function') mw=w; for(let i=0;i<w.frames.length;i++) ach(w.frames[i]); }catch(e){} }; ach(window); if(!mw) throw new Error('não achei o campo Atalho do menu do Promax');
  let pop=null; const o0=mw.open; const pre=window.__ltPop&&!window.__ltPop.closed?window.__ltPop:null;
  /* a janela já foi aberta no clique do favorito (o Chrome só deixa abrir janela no clique): o Promax usa ela no lugar de abrir outra */
  mw.open=function(u,n){ if(pre&&!pop){ try{ if(n) pre.name=n; if(u) pre.location.href=new URL(u,mw.location.href).href; pop=pre; return pre; }catch(e){} } const x=o0.apply(mw,arguments); if(x&&!pop) pop=x; return x; }; mw.document.querySelector('input[name=atalho]').value='031804'; mw.AtalhoMenu();
  for(let i=0;i<30&&!pop;i++) await esp(500); if(!pop) throw new Error('a 03.18.04 não abriu: o Chrome bloqueou a janela. Clique no ícone de pop-up bloqueado na barra de endereço, escolha "Sempre permitir" para o Promax e clique no favorito de novo');
  mw.open=o0; /* o menu abre a rotina um instante depois: só devolve o open original aqui */
  if(window.__ltJan&&!window.__ltJan.includes(pop)) window.__ltJan.push(pop);
  const ifr={remove(){ try{ pop.close(); }catch(e){} }};
  const W=()=>pop, rot=()=>{ try{ return W().frames['rotina']; }catch(e){ return null; } }, bot=()=>{ try{ return W().frames['bottom_rotina']; }catch(e){ return null; } };
  const pronto=()=>{ const r=rot(), b=bot(); try{ return r&&r.__ltVB&&r.document.querySelector('[name=dtInicial]')&&b&&b.document.querySelector('#ocultoSubmit,[name=ocultoSubmit]'); }catch(e){ return false; } };
  for(let i=0;i<60&&!pronto();i++) await esp(1000); if(!pronto()) throw new Error('a 03.18.04 não carregou (clique antes em "🧩 Promax no Chrome" nesta tela do menu)');
  let r=rot(), d=r.document; d.querySelector('[name=dtInicial]').value=de; d.querySelector('[name=dtFinal]').value=ate;
  d.querySelector('[name=BotConsultar]').click();
  let n=0; for(let i=0;i<240;i++){ await esp(1000); try{ r=rot(); d=r.document; n=parseInt(d.querySelector('[name=nrLinhas]').value,10)||0; if(n&&d.querySelector('[name=idAprovReprov'+n+']')) break; }catch(e){} }
  if(!n) throw new Error('a 03.18.04 não listou solicitações pendentes em '+per);
  if(window.__ltDry){ /* teste sem marcar nada */ const L2=[]; for(let a=1;a<=n;a++){ const c=d.getElementById('cdSolicitacao'+a)||d.querySelector('[name=cdSolicitacao'+a+']'); L2.push(String(parseInt((c&&(c.innerText||c.value))||'',10)||'')); } window.__ltDryRes={dt,n,lista:L2,trocas:Object.keys(TR),reposicoes:nR,marcaria:L2.filter(x=>TR[x])}; ifr.remove(); msg('Teste (sem marcar nada): '+window.__ltDryRes.marcaria.length+' de '+n+' seriam marcadas'); return; }
  /* 3) marca "A" só nas trocas */
  const marc=[], fora=[]; for(let a=1;a<=n;a++){ const c=d.getElementById('cdSolicitacao'+a)||d.querySelector('[name=cdSolicitacao'+a+']'); const s=String(parseInt((c&&(c.innerText||c.value))||'',10)||''); const rads=d.querySelectorAll('[name=idAprovReprov'+a+']');
    if(TR[s]&&rads[0]&&!rads[0].disabled){ rads[0].click(); marc.push(TR[s]); } else fora.push(s); }
  if(!marc.length) throw new Error('nenhuma das '+nT+' trocas da 03.18.05 apareceu como pendente na 03.18.04');
  const val=marc.reduce((t,o)=>t+o.v,0);
  msg(`Aprovar trocas de ${per}\n✓ ${marc.length} trocas marcadas com "A" (R$ ${val.toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2})})\n⏳ Salvando na 03.18.04…`);
  r.Salvar();
  /* 4) resultado do Promax */
  let sel=null, err=null; for(let i=0;i<300;i++){ await esp(1000); try{ const dd=rot().document, tc=dd.getElementById('DivTelaConfirmacao'); if(tc&&tc.style.display!=='none'){ sel=dd.querySelector('[name=qtSolicitacoesSelecionadas]').value; err=dd.querySelector('[name=qtSelecionadasComErro]').value; break; } }catch(e){} }
  const res={dt,de,ate,at:new Date().toISOString(),trocas:marc.map(o=>[o.s,o.cli,Math.round(o.v*100)/100]),fora:fora.length,reposicoes:nR,promax:{sel,err}};
  if(sel==null) throw new Error('marquei e cliquei em Salvar, mas a tela de resultado do Promax não apareceu em 5 min — confira na 03.18.04 se foram aprovadas');
  const ok=!(+err>0); msg(`${ok?'✓':'⚠'} Trocas de ${per}\nPromax: ${sel} solicitações salvas${+err>0?' · '+err+' com erro (abra a 03.18.04 e veja o log)':''}\nTrocas aprovadas: ${marc.length} · R$ ${val.toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2})}\nFicaram para você: ${fora.length} (reposições e outras)\n\nRegistrando no LogTowerApp…`,ok?'#22c55e':'#f59e0b');
  if(!(window.__ltw&&!window.__ltw.closed)){ try{ window.__ltw=window.open(LTB.LT+'/#carga','lt_bt'); }catch(e){} }
  if(!(window.__ltw&&!window.__ltw.closed)){ msg(`${ok?'✓':'⚠'} Trocas de ${per}: ${sel} solicitações salvas no Promax${+err>0?' · '+err+' com erro':''}\nAprovadas: ${marc.length} trocas · ficaram para você: ${fora.length}\n(o registro no LogTowerApp não foi feito: o Chrome bloqueou a janela do LogTowerApp)`,ok?'#22c55e':'#f59e0b'); return; }
  const fs=[{q:'trcaprov',name:'aprov_'+dt.replace(/\//g,'-')+'.json',text:JSON.stringify(res)}]; const r1=await comTrc(fs,`${ok?'✓':'⚠'} Trocas de ${per}: ${sel} solicitações salvas no Promax · ${marc.length} trocas aprovadas`,ok?'#22c55e':'#f59e0b');
  await B.enviar('trcaprov',fs,`Aprovação automática de trocas ${per}: ${marc.length} aprovadas`+r1.replace('\n',' · '));
 }catch(e){ try{ const P=window.__ltPop; if(P&&!P.closed&&/about:blank/.test(P.location.href)) P.close(); }catch(_){} msg('⚠ Aprovar trocas: '+(e.message||e)+'\nNada foi salvo além do que a mensagem indicar.','#ef4444'); }
})();
