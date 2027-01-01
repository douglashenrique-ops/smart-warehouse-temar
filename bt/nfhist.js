/* Botão "LogTowerApp: histórico de notas (09.10)" — para cada mês: 09.99 (Data Histórico = MM/AAAA) → 09.10 entradas com itens → 09.10 saídas com itens (operações 0 a 99999999)
   e grava tudo no LogTowerApp (Notas fiscais). Meses já gravados ficam salvos neste navegador e não são baixados de novo. Douglas 01/01/2027 */
(async()=>{ const B=window.LTB; const dec=b=>new TextDecoder('windows-1252').decode(b);
 if(!/promaxcloud\.com\.br/.test(location.host)){ B.msg('⚠ Use este favorito com o Promax aberto.','#ef4444'); return; }
 if(window.__ltNfhRodando){ B.msg('⏳ O histórico de notas já está rodando nesta aba.','#f59e0b'); return; } window.__ltNfhRodando=1;
 const base=new URL('/pw/cgi-bin/PP00100.exe',location.href).href;
 const frameSid=()=>{ const a=[]; const olha=(w,n)=>{ if(n>4) return; try{ const d=w.document; d.querySelectorAll('input[name=SessionID]').forEach(i=>i.value&&a.push(i.value)); [w.location.href,...[...d.querySelectorAll('frame,iframe,a,form')].map(e=>e.getAttribute('src')||e.getAttribute('href')||e.getAttribute('action')||'')].forEach(u=>{ const m=String(u).match(/SessionID=([^&"'#]+)/i); if(m) a.push(decodeURIComponent(m[1])); }); }catch(e){} try{ for(let i=0;i<w.frames.length;i++) olha(w.frames[i],n+1); }catch(e){} }; olha(window,0); try{ if(window.top!==window) olha(window.top,0); }catch(e){} return [...new Set(a)]; };
 const sub=()=>'k'+Math.floor(Math.random()*1e8);
 const get=async u=>dec(await(await fetch(new URL(u,base),{credentials:'include'})).arrayBuffer());
 const post=async(u,p)=>dec(await(await fetch(u,{method:'POST',body:p,credentials:'include'})).arrayBuffer());
 const abre=(s,call)=>get(base+'?SessionID='+s+'&ppopcao=7&call='+call+'&SubSessionID='+sub());
 let SID=null; async function sid(){ if(SID) return SID; for(const s of [...frameSid(),localStorage.getItem('ltp_sid')].filter(Boolean)){ try{ const t=await abre(s,'099900000000'); if(new DOMParser().parseFromString(t,'text/html').querySelectorAll('frame').length>=2){ SID=s; return s; } }catch(e){} } throw new Error('LOGIN'); }
 async function tela(call){ const s=await sid(); const t=await abre(s,call); const fr=[...new DOMParser().parseFromString(t,'text/html').querySelectorAll('frame')].map(f=>f.getAttribute('src')); if(fr.length<2) throw new Error('rotina '+call.slice(0,4)+' não abriu'); await get(fr[0]); const h=await get(fr[1]); return {fr,h,doc:new DOMParser().parseFromString(h,'text/html'),url:new URL(fr[1],base).href}; }
 /* 09.99: Salvar = opcao 2 enviado pelo quadro de baixo (bottom_rotina), igual ao EnviarFormulario do Promax; Excluir volta ao normal */
 async function hist(mm,opc){ const T=await tela('099900000000'); const f=T.doc.querySelector('form'); if(!f||!f.querySelector('[name=dataHistorico]')) throw new Error('tela 09.99 sem o campo Data Histórico');
  const bm=T.h.match(/bottom_rotina\.document\.location\.href\s*=\s*["']([^"']+)["']/); const urlB=bm?new URL(bm[1],T.url).href:(T.fr[2]?new URL(T.fr[2],base).href:null); if(!urlB) throw new Error('09.99 sem o quadro de envio');
  const fb=new DOMParser().parseFromString(await get(urlB),'text/html').querySelector('form'); const p=new URLSearchParams(); if(fb) [...fb.querySelectorAll('input')].forEach(e=>e.name&&p.append(e.name,e.value||''));
  [...f.elements].forEach(e=>{ if(!e.name||e.tagName==='BUTTON') return; let v=e.value||''; if(e.name==='dataHistorico') v=mm; if(e.name==='opcao') v=opc||'2'; p.append(e.name,v); });
  const t=await post(urlB,p); const al=(t.match(/alert\s*\(\s*['"]([^'"]{0,150})/)||[])[1]; if(al&&!/sucesso|salv|exclu/i.test(al)) throw new Error('09.99: '+al); }
 async function gen(call,params){ const T=await tela(call); const f=T.doc.querySelector('form'); const act=new URL(f.getAttribute('action')||T.fr[1],base).href; const p=new URLSearchParams();
  [...f.elements].forEach(e=>{ if(!e.name||e.type==='checkbox'||e.type==='radio'||e.type==='button'||e.type==='submit'||e.tagName==='BUTTON') return; p.set(e.name,e.value||''); }); for(const k in params) p.set(k,params[k]); p.set('opcao','1');
  let t=await post(act,p); const al=(t.match(/<script>\s*alert\s*\(\s*'([^']{0,150})/)||[])[1]; if(al) throw new Error(al);
  const ins=[...new DOMParser().parseFromString(t,'text/html').querySelectorAll('form input')]; if(!ins.some(e=>e.name==='paginaatual')) throw new Error(/Nenhuma informa/i.test(t)?'Nenhuma informação':'relatório não gerado');
  const p2=new URLSearchParams(ins.map(e=>[e.name,e.value])); p2.set('opcao','88'); p2.set('opcaorelat','3'); t=await post(act,p2); const m=t.match(/\.\.\/tmp\/rels\/[^"']+\.csv\.inf/); if(!m) throw new Error('sem CSV');
  return dec(await(await fetch(new URL(m[0],act),{credentials:'include'})).arrayBuffer()); }
 const num=x=>{ const t=String(x||'').trim().replace(/\./g,'').replace(',','.'); const v=parseFloat(t.replace(/-$/,'')); return isNaN(v)?0:(/-$/.test(t)?-v:v); };
 const dt=x=>{ const m=String(x||'').match(/(\d{2})\/(\d{2})\/(\d{4})/); return m?m[3]+'-'+m[2]+'-'+m[1]:''; };
 const z=x=>String(x||'').trim().replace(/^0+(?=\d)/,'');
 /* nota a nota, com os itens: [op, data operação/entrega, emissão, nota, série, status, cliente, nome, mapa, chave, total, [[produto, qtde, total]]] */
 function resume(txt,m,tp){ const L=txt.replace(/^\uFEFF/,'').split(/\r?\n/).filter(l=>l.trim()); const H=(L[0]||'').split(';').map(s=>s.trim()); const c=re=>H.findIndex(h=>re.test(h));
  const iO=c(/^Operacao/i), iD=c(/^Dt\./i), iE=c(/^Emissao/i), iN=c(/^Nota$/i), iSe=c(/^Serie$/i), iS=c(/^Status$/i), iC=c(/^Cliente$/i), iNm=c(/^Nome$/i), iP=c(/^Produto$/i), iU=c(/^Unidade$/i), iDs=c(/^Descri/i), iQ=c(/^Qtde$/i), iT=c(/^Total$/i), iM=c(/^Mapa$/i), iK=c(/^Chave de Acesso/i);
  if(iN<0||iO<0) throw new Error('09.10 sem as colunas Nota/Operação');
  const N=new Map(), SK={}; let it=0;
  for(let k=1;k<L.length;k++){ const r=L[k].split(';'); const nf=z(r[iN]); if(!nf) continue; const op=z(r[iO]), se=String(r[iSe]||'').trim(), cli=z(r[iC]); const key=op+'|'+nf+'|'+se+'|'+cli;
   let o=N.get(key); if(!o){ o=[op,dt(r[iD]),dt(r[iE]),nf,se,String(r[iS]||'').trim(),cli,String(r[iNm]||'').trim(),iM>=0?z(r[iM]):'',iK>=0?String(r[iK]||'').trim():'',0,[]]; N.set(key,o); }
   const tot=num(r[iT]); o[10]=Math.round((o[10]+tot)*100)/100; const pr=iP>=0?z(r[iP]):''; if(pr){ o[11].push([pr,num(r[iQ]),tot]); it++; if(!SK[pr]) SK[pr]=[String(r[iDs]||'').trim(),String(r[iU]||'').trim()]; } }
  return {v:1,m,tp,at:new Date().toISOString(),n:L.length-1,it,N:[...N.values()],SK}; }
 /* envia um arquivo e espera o LogTowerApp terminar de gravar antes do próximo */
 const LT=B.LT; let W=window.__ltw&&!window.__ltw.closed?window.__ltw:null;
 async function envia(files,resumo){ if(!W||W.closed) W=window.__ltw=window.open(LT+'/#carga','lt_bt'); if(!W) throw new Error('o Chrome bloqueou a janela do LogTowerApp (permita pop-ups)');
  return new Promise((res,rej)=>{ let mand=false; const to=setTimeout(()=>{ window.removeEventListener('message',on); rej(new Error('o LogTowerApp não respondeu (abra e faça login na aba do LogTowerApp)')); },300000);
   const on=e=>{ if(e.origin!==LT||!e.data) return; if(e.data.lt==='pong'&&!mand){ if(e.data.erro){ clearTimeout(to); window.removeEventListener('message',on); return rej(new Error(e.data.erro)); } mand=true; W.postMessage({lt:'bt',src:'nfh',files,resumo},LT); }
    if(e.data.lt==='done'&&mand){ clearTimeout(to); clearInterval(pi); window.removeEventListener('message',on); res(e.data.msg||''); } };
   window.addEventListener('message',on); const pi=setInterval(()=>{ if(!mand) try{ W.postMessage({lt:'ping'},LT); }catch(e){} else clearInterval(pi); },1000); }); }
 const br=(y,mo,d)=>String(d).padStart(2,'0')+'/'+String(mo).padStart(2,'0')+'/'+y;
 const P=(nt,a,b)=>({quebra1:'14',quebra1Inicial:'0',quebra1Final:'99999999',dataInicial:a,dataFinal:b,valorInicial:'0',valorFinal:'999999999',embalagemInicial:'0',embalagemFinal:'99999',mercadoriaInicial:'0',mercadoriaFinal:'9999999',statusNota:'E',itens:'S',notas:nt,visao:'E',idStTodos:'S',idVisaoMultiCdd:'G'});
 const OK='ltp_nfh_ok'; const feitos=new Set(JSON.parse(localStorage.getItem(OK)||'[]'));
 const todos=window.__ltNfhMeses||Array.from({length:12},(_,i)=>'2026-'+String(i+1).padStart(2,'0'));
 const fila=todos.filter(m=>!feitos.has(m+'E')||!feitos.has(m+'S')); const lin=[];
 try{ await sid(); }catch(e){ window.__ltNfhRodando=0; B.msg('⚠ Abra o Promax logado (tela do menu) e clique de novo.','#ef4444'); return; }
 if(!fila.length){ window.__ltNfhRodando=0; B.msg('✓ Histórico de notas: todos os meses já foram gravados ('+todos[0]+' a '+todos[todos.length-1]+'). Para baixar de novo, limpe com localStorage.removeItem("'+OK+'").','#22c55e'); return; }
 const t0=Date.now();
 try{
  for(const [i,m] of fila.entries()){ const [y,mo]=m.split('-').map(Number); const ult=new Date(y,mo,0).getDate();
   B.msg(`📚 Histórico de notas · ${String(mo).padStart(2,'0')}/${y} (${i+1} de ${fila.length})\n${lin.join('\n')}\n⏳ 09.99 → ${String(mo).padStart(2,'0')}/${y}…`);
   /* os últimos ~3 meses ainda não têm arquivo de histórico (09.99 recusa): esses saem direto da 030237, entradas e saídas (Douglas 01/01) */
   let rot='091000000000'; try{ await hist(String(mo).padStart(2,'0')+'/'+y); }catch(e){ if(!/hist[óo]rico n[ãa]o existe|n[ãa]o permite gera/i.test(e.message)) throw e; rot='030237000000'; }
   for(const [nt,tp,nm] of [['NE','E','entradas'],['NS','S','saídas']]){ if(feitos.has(m+tp)) continue;
    B.msg(`📚 Histórico de notas · ${String(mo).padStart(2,'0')}/${y} (${i+1} de ${fila.length})\n${lin.join('\n')}\n⏳ ${rot==='030237000000'?'030237':'09.10'} ${nm}…`);
    let d; try{ d=resume(await gen(rot,P(nt,br(y,mo,1),br(y,mo,ult))),m,tp); d.rot=rot==='030237000000'?'030237':'09.10'; }catch(e){ if(/nenhuma/i.test(e.message)) d={v:1,m,tp,at:new Date().toISOString(),n:0,it:0,N:[],SK:{}}; else throw new Error(String(mo).padStart(2,'0')+'/'+y+' '+nm+': '+e.message); }
    B.msg(`📚 Histórico de notas · ${String(mo).padStart(2,'0')}/${y}\n${lin.join('\n')}\n⏳ gravando ${nm} no LogTowerApp (${d.N.length.toLocaleString('pt-BR')} notas)…`);
    await envia([{q:'nfh',name:'nfh_'+m+'_'+tp+'.json',text:JSON.stringify(d)}],'Histórico de notas '+m+' '+nm);
    feitos.add(m+tp); localStorage.setItem(OK,JSON.stringify([...feitos]));
    lin.push(`✓ ${String(mo).padStart(2,'0')}/${y} ${nm} (${d.rot}): ${d.N.length.toLocaleString('pt-BR')} notas · ${d.it.toLocaleString('pt-BR')} itens`); } }
  B.msg(`✓ Histórico de notas gravado (${Math.round((Date.now()-t0)/60000)} min)\n${lin.join('\n')}`,'#22c55e');
 }catch(e){ B.msg(`⚠ Histórico de notas parou: ${e.message}\n${lin.join('\n')}\nClique de novo no botão: ele continua de onde parou.`,'#ef4444'); }
 finally{ window.__ltNfhRodando=0; }
})();
