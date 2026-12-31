/* Botão "LogTowerApp: atualizar WMS" — usa a sessão aberta do WMS (a mesma autorização que a própria tela usa) e manda os relatórios ao LogTowerApp */
(async()=>{ const B=window.LTB;
 if(!/wms-revendas\.ambevtech\.com\.br/.test(location.host)){ B.msg('⚠ Use este favorito com o WMS aberto.','#ef4444'); return; }
 if(/\/login/.test(location.pathname)){ B.msg('⚠ Faça login no WMS e clique de novo.','#ef4444'); return; }
 let W=window; const temC=W=>[...W.document.querySelectorAll('button')].some(b=>b.innerText.trim()==='Consultar');
 if(!/\/wmsnew\/task-management/.test(location.pathname)||!temC(window)){ B.msg('Abrindo "Monitorar tarefas" do WMS em segundo plano…'); W=await B.quadro('https://wms-revendas.ambevtech.com.br/wmsnew/task-management',temC); if(!W){ B.msg('⚠ Não consegui abrir o Monitorar tarefas. Confira se o WMS está logado e clique de novo.','#ef4444'); return; } }
 B.msg('Conectando ao WMS…');
 /* pega a autorização da própria tela: clica em Consultar e lê o cabeçalho que ela envia (não sai do WMS) */
 const auth=await new Promise(res=>{ const sh=W.XMLHttpRequest.prototype.setRequestHeader, op=W.XMLHttpRequest.prototype.open; let a=null;
  W.XMLHttpRequest.prototype.open=function(m,u){ this.__u=String(u); return op.apply(this,arguments); };
  W.XMLHttpRequest.prototype.setRequestHeader=function(k,v){ if(!a&&/^authorization$/i.test(k)&&/\/api\//.test(this.__u||'')){ a=v; W.XMLHttpRequest.prototype.setRequestHeader=sh; W.XMLHttpRequest.prototype.open=op; res(a); } return sh.apply(this,arguments); };
  const b=[...W.document.querySelectorAll('button')].find(b=>b.innerText.trim()==='Consultar'); if(b) b.click(); setTimeout(()=>{ if(!a){ W.XMLHttpRequest.prototype.setRequestHeader=sh; W.XMLHttpRequest.prototype.open=op; res(null); } },15000); });
 if(!auth){ B.msg('⚠ Não consegui conectar ao WMS. Confira se está logado (tela Monitorar tarefas aberta) e clique de novo.','#ef4444'); return; }
 const H={Authorization:auth,Accept:'application/json, text/plain, */*'};
 const pad=n=>String(n).padStart(2,'0'), hoje=new Date(), ontem=new Date(Date.now()-864e5), amanha=new Date(Date.now()+864e5), ini=new Date(hoje.getFullYear(),hoje.getMonth(),1);
 const ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate()), ysl=d=>d.getFullYear()+'/'+pad(d.getMonth()+1)+'/'+pad(d.getDate());
 const UID='332c12ea-fcbc-4f0c-afb7-ad550154a0fd', WH='a30f24fc-d871-4c83-a3e8-ad55014e3a47';
 const csvCel=v=>{ v=v==null?'':String(v); return /[;"\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v; };
 /* o WMS às vezes demora e devolve 502/503/504: tenta de novo e, se o mês inteiro não sair, busca semana a semana e junta */
 const esp=ms=>new Promise(r=>setTimeout(r,ms));
 async function getJ(id,a,b){ let st=0; for(let t=0;t<3;t++){ const r=await fetch(`/api/outbound-reports/report/${id}/GetData?initialDateTime=${ymd(a)}&finalDateTime=${ymd(b)}&userId=${UID}&warehouseId=${WH}`,{headers:H}); if(r.ok) return r.json(); st=r.status; if(st<500) break; await esp(4000*(t+1)); }
   /* o WMS recusa (400) período que passa da virada do mês/ano — ex.: 01/12 a 01/01 no dia 31. Corta no último dia do mês do início */
   if(st===400&&(a.getMonth()!==b.getMonth()||a.getFullYear()!==b.getFullYear())){ const f=new Date(a.getFullYear(),a.getMonth()+1,0); if(f>=a&&f<b) return getJ(id,a,f); }
   throw new Error('HTTP '+st); }
 const RJ={}; /* cada relatório é buscado uma vez só, mesmo quando dois envios usam o mesmo (ex.: Tempo por Item para KPIs e para a remuneração) */
 async function relJ(id){ let j; try{ j=await getJ(id,ini,amanha); }catch(e){ if(!/HTTP 5\d\d/.test(e.message)) throw e;
    j={columns:null,lines:[]}; for(let a=new Date(ini); a<=amanha; a=new Date(a.getTime()+7*864e5)){ const b=new Date(Math.min(a.getTime()+6*864e5,amanha.getTime())); const p=await getJ(id,a,b); j.columns=j.columns||p.columns; j.lines.push(...(p.lines||[])); } } return j; }
 async function rel(id,keep,filt){ const j=await (RJ[id]=RJ[id]||relJ(id));
  let cols=j.columns||[]; const all=cols; if(keep) cols=keep.map(l=>cols.find(c=>c.label===l)).filter(Boolean); const L=(j.lines||[]).filter(l=>!filt||filt(l,all));
  return {txt:'﻿'+[cols.map(c=>csvCel(c.label)).join(';'),...L.map(l=>cols.map(c=>csvCel(l[c.field])).join(';'))].join('\r\n'),n:L.length}; }
 async function bruto(u){ const r=await fetch(u,{headers:Object.assign({},H,{Accept:'*/*'})}); if(!r.ok) throw new Error('HTTP '+r.status); const b=await r.arrayBuffer(); let t=new TextDecoder('utf-8').decode(b); if(t.includes('�')) t=new TextDecoder('windows-1252').decode(b); return t; }
 const JOBS=[
  ['Ocorrências','kperr','Ocorrencias-de-Conferencia-'+ymd(hoje)+'.csv',async()=>{ const x=await rel(11); return [x.txt,x.n]; }],
  ['Tempo por Paleta','kperr','Tempo-de-Separacao-por-Palete-'+ymd(hoje)+'.csv',async()=>{ const x=await rel(10); return [x.txt,x.n]; }],
  ['Monitorar tarefas','kperr','Relatorio Monitorar Tarefas_'+ymd(hoje)+'.csv',async()=>{ const t=await bruto(`/api/task-management/taskmanager/csv?_Size=100000&_Page=1&documentNumber=&locationCode=&fromLocationCode=&trailerPlate=&startDate=${ymd(ontem)}%200%3A00%3A00&endDate=${ymd(hoje)}%2023%3A59%3A59`); return [t,t.split('\n').filter(l=>l.trim()).length-1]; }],
  ['Tempo por Item','kperr2','TempoItem_lt.csv',async()=>{ const x=await rel(16,['Inicio','Duração (s)','Quantidade','Usuário','Área de Separação']); return [x.txt,x.n]; }],
  /* remuneração variável: só os itens de paletes NAO_PALETIZADO, com todas as colunas na ordem do relatório (mesmo arquivo que o admin sobe à mão) */
  ['Remuneração · não paletizados','rvit','Tempo-de-Separacao-por-Item-'+ymd(hoje)+'.csv',async()=>{ const x=await rel(16,null,(l,cols)=>{ const c=cols[1]; return /NAO_PAL+ETIZADO/i.test(String(c?l[c.field]:'')); }); return [x.txt,x.n]; }],
  /* remuneração · marketplace: Mapa, Palete e Origem de todos os itens (itens TB = marketplace; o total de linhas do palete faz a proporção) */
  ['Remuneração · marketplace','rvmk','Marketplace-itens-'+ymd(hoje)+'.csv',async()=>{ const x=await rel(16,['Mapa','Palete','Código Item','Origem']); return [x.txt,x.n]; }],
  ['Detalhes da separação (ICC)','icc','csv-detalhes-da-separacao_'+ymd(hoje)+'.csv',async()=>{ const its=[]; for(let pg=1;pg<20;pg++){ const r=await fetch(`/api/outbound-reports/api/PalletItem/get-all?initialDate=${ymd(hoje)}%2000%3A00%3A00&finalDate=${ymd(amanha)}%2023%3A59%3A59&pageIndex=${pg}&itemsByPage=10000&search=`,{headers:H}); if(!r.ok) throw new Error('HTTP '+r.status); const j=await r.json(); const a=j.items||[]; its.push(...a); if(!a.length||its.length>=(j.totalItems||0)) break; }
    if(!its.length) throw new Error('sem separação para hoje/amanhã'); const br=s=>{ const m=String(s||'').match(/^(\d{4})-(\d{2})-(\d{2})/); return m?m[3]+'/'+m[2]+'/'+m[1]:''; };
    const L=[['Mapas','Palete','Caixa','Sequência','Status','Código do Item','Item','Qtd','Unidade','Data de Entrega','Placa'].join(';'),...its.map(x=>[x.documentNumber,x.palletDescription,x.containerIdentification||'-',x.sequence,x.statusPalletItemDescription,x.itemCode,x.itemDescription,x.quantity,x.unitMeasureDescriptionType||x.unitOfMeasurementCode,br(x.deliveryDate),x.licensePlate].map(csvCel).join(';'))];
    return ['\ufeff'+L.join('\r\n'),its.length]; }],
  ...(hoje.getDay()===5?[['Usuários do WMS (sexta)','usr','Usuarios.csv',async()=>{ const t=await bruto('/wms/new/security/v1/users/export-csv'); const P=l=>{ const o=[]; let c='',q=false; for(let i=0;i<l.length;i++){ const ch=l[i]; if(q){ if(ch=='"'&&l[i+1]=='"'){ c+='"'; i++; } else if(ch=='"') q=false; else c+=ch; } else if(ch=='"') q=true; else if(ch==';'){ o.push(c); c=''; } else c+=ch; } o.push(c); return o; };
    const R=t.replace(/^\ufeff/,'').split(/\r?\n/).filter(l=>l.trim()).map(P); const h=R[0].map(x=>x.trim()); const ix=['Nome','Login','Ativo','Funções'].map(k=>h.indexOf(k)); if(ix[0]<0||ix[1]<0) throw new Error('lista de usuários sem Nome/Login');
    /* só nome, login, ativo e funções: CPF, e-mail e nascimento não saem do WMS */ return ['\ufeff'+R.map(r=>ix.map(i=>i<0?'':csvCel(r[i])).join(';')).join('\r\n'),R.length-1]; }]]:[]),
  ['Contagem','cont','contagens.csv',async()=>{ const t=await bruto(`/api/stock-count-tracking/v1/stock-count/export-box?itemsByPage=100000&pageIndex=1&isValid=true&search=&stockCountDateStart=${encodeURIComponent(ysl(hoje))}&stockCountDateEnd=${encodeURIComponent(ysl(hoje)+' 23:59:59')}&stockCountType=&totalItems=0`); const n=t.split('\n').filter(l=>l.trim()).length-1; if(n<5) throw new Error('sem contagem hoje'); return [t,n]; }]];
 const files=[], lin=[];
 /* 3 relatórios ao mesmo tempo (antes era um por vez e demorava muito no fim do mês) — Douglas 21/12 */
 const andam=new Set(), t0=Date.now(); let prox=0; const tick=()=>B.msg(`Gerando relatórios do WMS… (${lin.length}/${JOBS.length} prontos · ${Math.round((Date.now()-t0)/1000)} s)\n${lin.join('\n')}${andam.size?'\n⏳ '+[...andam].join(' · '):''}`);
 const tmr=setInterval(tick,3000);
 const worker=async()=>{ while(prox<JOBS.length){ const [nome,q,fn,run]=JOBS[prox++]; andam.add(nome); tick();
   try{ const [text,n]=await run(); files.push({q,name:fn,text}); lin.push(`✓ ${nome}: ${Number(n).toLocaleString('pt-BR')} linhas`); }catch(e){ lin.push(`${/sem contagem/.test(e.message)?'·':'✕'} ${nome}: ${e.message}`); } andam.delete(nome); tick(); } };
 await Promise.all([worker(),worker(),worker()]); clearInterval(tmr);
 if(!files.length){ B.msg('⚠ Nada foi gerado:\n'+lin.join('\n'),'#ef4444'); return; }
 await B.enviar('wms',files,'WMS:\n'+lin.join('\n'));
 /* ===== Histórico da montagem (uma vez por computador): mês a mês, do mais recente para trás, até não ter mais dado.
    Só resumos (contagens e médias) vão para o LogTowerApp; nada é baixado no computador. ===== */
 const HK='lt_hist_mont_v1'; if(!window.__ltHist) return; /* só roda quando o LogTowerApp (usuário admin) pede e o histórico ainda não está completo */
 await esp(4000);
 const num=v=>{ if(typeof v==='number') return v; if(v==null||v==='') return null; const t=String(v).trim(); if(!/^-?[\d.]+(,\d+)?$|^-?\d+(\.\d+)?$/.test(t)) return null; return /,/.test(t)?+t.replace(/\./g,'').replace(',','.'):+t; };
 const PESS=/usu|ajud|separad|operad|conferent|colab|funcion|respons/i;
 const disc={}; B.msg('📚 Histórico da montagem: lendo os relatórios do WMS…');
 for(let id=1;id<=45;id++){ try{ const r=await fetch(`/api/outbound-reports/report/${id}/GetData?initialDateTime=${ymd(ontem)}&finalDateTime=${ymd(ontem)}&userId=${UID}&warehouseId=${WH}`,{headers:H}); if(!r.ok){ disc[id]={st:r.status}; continue; } const j=await r.json(); disc[id]={cols:(j.columns||[]).map(c=>c.label),n:(j.lines||[]).length}; }catch(e){ disc[id]={st:String(e.message||e).slice(0,40)}; } }
 const IDS=Object.keys(disc).map(Number).filter(id=>disc[id].cols&&id!==16&&(id===10||disc[id].cols.some(l=>/peso|ajudante|caixa|palete|pallet/i.test(l))));
 async function piMes(a,b){ const A={pal:{},maps:new Set(),pl:new Set(),un:{},lin:0,nk:{},keys:null};
   for(let x=new Date(a); x<=b; x=new Date(x.getTime()+7*864e5)){ const y=new Date(Math.min(x.getTime()+6*864e5,b.getTime()));
     for(let pg=1;pg<60;pg++){ let j=null; for(let t=0;t<3&&!j;t++){ const r=await fetch(`/api/outbound-reports/api/PalletItem/get-all?initialDate=${ymd(x)}%2000%3A00%3A00&finalDate=${ymd(y)}%2023%3A59%3A59&pageIndex=${pg}&itemsByPage=10000&search=`,{headers:H}); if(r.ok) j=await r.json(); else if(r.status<500) throw new Error('PalletItem HTTP '+r.status); else await esp(4000*(t+1)); }
       if(!j) throw new Error('PalletItem sem resposta'); const its=j.items||[]; if(its.length&&!A.keys) A.keys=Object.keys(its[0]);
       for(const it of its){ A.lin++; const k=it.documentNumber+'|'+it.palletDescription; const P=A.pal[k]||(A.pal[k]={s:new Set(),q:0,l:0}); P.s.add(it.itemCode); P.q+=+it.quantity||0; P.l++; A.maps.add(it.documentNumber); if(it.licensePlate) A.pl.add(it.licensePlate); const u=it.unitMeasureDescriptionType||it.unitOfMeasurementCode||'?'; A.un[u]=(A.un[u]||0)+(+it.quantity||0);
         for(const f in it){ if(/id$|Id$|sequence|code|Code|number|Number/.test(f)) continue; const v=it[f]; if(typeof v==='number') A.nk[f]=(A.nk[f]||0)+v; } }
       if(!its.length||pg*10000>=(j.totalItems||0)) break; } }
   const P=Object.values(A.pal), n=P.length, hb={'1':0,'2-3':0,'4-6':0,'7-10':0,'11+':0}, fx=v=>v<=5?'1-5':v<=10?'6-10':v<=15?'11-15':v<=20?'16-20':v<=25?'21-25':'26+', hi={}, hc={}; let sk=0,q=0,mix=0; P.forEach(p=>{ const z=p.s.size; sk+=z; q+=p.q; if(z>1) mix++; hb[z<=1?'1':z<=3?'2-3':z<=6?'4-6':z<=10?'7-10':'11+']++; hi[fx(z)]=(hi[fx(z)]||0)+1; const c=Math.round(p.q); hc[fx(c)]=(hc[fx(c)]||0)+1; });
   return {pal:n,lin:A.lin,maps:A.maps.size,placas:A.pl.size,skuPal:n?+(sk/n).toFixed(2):0,qPal:n?+(q/n).toFixed(1):0,qTot:Math.round(q),mistos:mix,hist:hb,hi,hc,un:A.un,num:A.nk,keys:A.keys}; }
 async function repMes(id,a,b){ let L=[],cols=null; const get=async(x,y)=>getJ(id,x,y);
   try{ const j=await get(a,b); cols=j.columns||[]; L=j.lines||[]; }catch(e){ if(!/HTTP 5\d\d/.test(e.message)) throw e; for(let x=new Date(a); x<=b; x=new Date(x.getTime()+7*864e5)){ const y=new Date(Math.min(x.getTime()+6*864e5,b.getTime())); const j=await get(x,y); cols=cols||j.columns||[]; L.push(...(j.lines||[])); } }
   const C={}; (cols||[]).forEach(c=>{ const vs=L.map(l=>l[c.field]); const nums=vs.map(num).filter(v=>v!=null); const o={}; if(nums.length>=vs.length*0.8&&nums.length) o.sum=+nums.reduce((s,v)=>s+v,0).toFixed(2); const ds=new Set(vs.filter(v=>v!=null&&v!=='')); o.dist=ds.size;
     if(PESS.test(c.label)&&!o.sum){ const m={}; vs.forEach(v=>{ if(v) m[v]=(m[v]||0)+1; }); o.cnt=m; } C[c.label]=o; });
   return {n:L.length,c:C}; }
 const pad2=n=>String(n).padStart(2,'0'); const H0=new Date(); let vaz=0, lote={}, tot=0; const out={m:{},disc};
 const manda=async fim=>{ const k=Object.keys(lote); if(!k.length&&!fim) return; await B.enviar('wmshist',[{q:'wmshist',name:'hist.json',text:JSON.stringify({m:lote,disc,fim:!!fim,v:2})}],`Histórico da montagem: ${tot} mês(es) lidos${fim?' · concluído':''}`); lote={}; await esp(3000); };
 const MAXK=window.__ltHist==='mes'?(new Date().getDate()<=3?2:1):96; /* no dia a dia: só o mês atual (e o anterior nos 3 primeiros dias, para fechar o mês) */ /* depois do histórico completo: só mês atual e anterior, 1x por dia */
 for(let k=0;k<MAXK&&vaz<3;k++){ const a=new Date(H0.getFullYear(),H0.getMonth()-k,1), b=k===0?new Date(H0.getFullYear(),H0.getMonth(),H0.getDate()):new Date(H0.getFullYear(),H0.getMonth()-k+1,0); const mk=a.getFullYear()+'-'+pad2(a.getMonth()+1);
   B.msg(`📚 Histórico da montagem (pode continuar usando o computador)\nLendo ${pad2(a.getMonth()+1)}/${a.getFullYear()}… (${tot} meses prontos)\nNão feche esta aba do WMS.`);
   const o={}; try{ o.pi=await piMes(a,b); }catch(e){ o.piErr=String(e.message||e).slice(0,80); }
   o.rep={}; for(const id of IDS){ try{ o.rep[id]=await repMes(id,a,b); }catch(e){ o.rep[id]={err:String(e.message||e).slice(0,60)}; } }
   const temDado=(o.pi&&o.pi.pal)||Object.values(o.rep).some(r=>r.n); vaz=temDado?0:vaz+1; if(temDado){ lote[mk]=o; tot++; } if(Object.keys(lote).length>=4) await manda(false); }
 await manda(true); B.msg(`✓ Histórico da montagem enviado ao LogTowerApp: ${tot} meses.`,'#22c55e'); })();
