/* Botão "LogTowerApp: atualizar Atlas" — usa o próprio botão Exportar da tela e captura o CSV que ela baixa */
(async()=>{ const B=window.LTB; const h=new Date(), f=new Date(Date.now()+5*864e5);
 const url=`https://atlasrevendas.ambev.com.br/marcacao/listagem?numero=&_order=descend&_page=1&_size=10&_sort=dataPuxada&dataInicio=${B.iso(h)}T03:00:00.000Z&dataFim=${B.iso(f)}T03:00:00.000Z`;
 let W=window; const temE=W=>[...W.document.querySelectorAll('button')].some(b=>b.innerText.trim()==='Exportar');
 if(!/\/marcacao\/listagem/.test(location.pathname)||!location.search.includes('dataInicio='+B.iso(h))||!temE(window)){ B.msg('Abrindo a listagem de pedidos de hoje até '+f.toLocaleDateString('pt-BR')+' em segundo plano…'); W=await B.quadro(url,temE,150); if(!W){ /* plano B (Douglas 21/12, PC da Ana): abre a listagem nesta própria aba; no próximo clique o botão usa a tela aberta */ B.msg('⚠ A listagem do Atlas não abriu em segundo plano.\n\nVou abrir a listagem de pedidos NESTA aba agora.\nQuando a lista carregar (botão Exportar aparecendo), clique no favorito de novo.\nSe cair na tela de login, entre no Atlas primeiro.','#f59e0b'); setTimeout(()=>{ location.href=url; },4000); return; } }
 B.msg('Exportando os pedidos marcados…');
 const txt=await new Promise((res,rej)=>{ const op=W.XMLHttpRequest.prototype.open, sd=W.XMLHttpRequest.prototype.send; let feito=false;
  const shh=W.XMLHttpRequest.prototype.setRequestHeader; W.XMLHttpRequest.prototype.setRequestHeader=function(k,v){ if(/apim\.ambevdevs/.test(this.__u||'')){ (this.__h=this.__h||{})[k]=v; } return shh.apply(this,arguments); };
  /* não deixa o Atlas baixar o arquivo no computador: o conteúdo vai direto para o LogTowerApp */
  const ac=W.HTMLAnchorElement.prototype.click, ad=W.HTMLAnchorElement.prototype.dispatchEvent, of=W.fetch; const libera=()=>{ W.HTMLAnchorElement.prototype.click=ac; W.HTMLAnchorElement.prototype.dispatchEvent=ad; W.fetch=of; };
  W.HTMLAnchorElement.prototype.dispatchEvent=function(ev){ const h=this.getAttribute('href')||''; if(ev&&ev.type==='click'&&(this.hasAttribute('download')||/^blob:|^data:/.test(h))) return true; return ad.apply(this,arguments); };
  /* o Atlas pode pedir o arquivo por fetch em vez de XHR: pega por aqui também */
  W.fetch=function(u,o){ const url=String((u&&u.url)||u||''); const p=of.apply(W,arguments); if(/apim\.ambevdevs/.test(url)&&/export/i.test(url)){ iniciou=true; try{ const hh=o&&o.headers; if(hh) window.__ltAH=hh instanceof W.Headers?Object.fromEntries(hh.entries()):Object.assign({},hh); }catch(e){} p.then(r=>r.clone().text()).then(t=>{ if(!feito){ feito=true; setTimeout(libera,3000); res(t); } }).catch(()=>{}); } return p; };
  W.HTMLAnchorElement.prototype.click=function(){ const h=this.getAttribute('href')||''; if(this.hasAttribute('download')||/^blob:|^data:/.test(h)) return; return ac.apply(this,arguments); };
  setTimeout(libera,150000);
  let iniciou=false; W.XMLHttpRequest.prototype.open=function(m,u){ this.__u=String(u); if(/apim\.ambevdevs/.test(this.__u)&&/export/i.test(this.__u)) iniciou=true; return op.apply(this,arguments); };
  W.XMLHttpRequest.prototype.send=function(){ if(/apim\.ambevdevs/.test(this.__u||'')&&/export/i.test(this.__u||'')) this.addEventListener('load',async()=>{ feito=true; window.__ltAH=this.__h||null; setTimeout(libera,3000); W.XMLHttpRequest.prototype.open=op; W.XMLHttpRequest.prototype.send=sd; W.XMLHttpRequest.prototype.setRequestHeader=shh; const r=this.response; /* a tela escondida é outra janela: o Blob dela não é 'instanceof Blob' daqui — testa pelo jeito */ try{ res(r&&typeof r.text==='function'?await r.text():typeof r==='string'?r:new TextDecoder().decode(r)); }catch(e){ rej(new Error('não consegui ler o arquivo exportado: '+e.message)); } }); return sd.apply(this,arguments); };
  const btn=[...W.document.querySelectorAll('button')].find(b=>b.innerText.trim()==='Exportar'); if(!btn){ rej(new Error('botão Exportar não encontrado')); return; }
  /* clica quando a lista terminou de carregar; se o pedido do arquivo não começar em 8 s, clica de novo (até 6 vezes) */
  const carregando=()=>!!W.document.querySelector('.ant-spin-spinning,.ant-table-placeholder .ant-spin,[aria-busy=true]');
  let n=0, cliques=0; const tenta=()=>{ if(feito||iniciou) return; const b=[...W.document.querySelectorAll('button')].find(x=>x.innerText.trim()==='Exportar')||btn;
   if(!b.disabled&&!carregando()){ b.click(); cliques++; B.msg('Exportando os pedidos marcados…'+(cliques>1?' (tentativa '+cliques+')':'')); if(cliques<6) setTimeout(()=>{ if(!iniciou&&!feito) tenta(); },8000); else setTimeout(()=>{ if(!iniciou&&!feito) rej(new Error('o Atlas não respondeu ao Exportar (6 tentativas). Abra Marcação › Listagem de pedidos e clique no botão de novo')); },8000); return; }
   if(++n>45) rej(new Error('a lista de pedidos não terminou de carregar')); else setTimeout(tenta,1000); }; tenta();
  setTimeout(()=>{ if(!feito) rej(new Error('tempo esgotado esperando o arquivo (2 min)')); },120000); }).catch(e=>{ B.msg('⚠ '+e.message,'#ef4444'); return null; });
 if(!txt) return; const n=txt.split('\n').filter(l=>l.trim()).length-1; const files=[{q:'pux',name:'listagem_pedidos_'+B.iso(h)+'.csv',text:txt}]; let res=`Atlas: ${n} linhas de pedidos (${h.toLocaleDateString('pt-BR')} a ${f.toLocaleDateString('pt-BR')})`;
 /* Extrato CC e Refugo rodam ao mesmo tempo (antes um esperava o outro) — Douglas 21/12 */ const st={ext:'⏳ Extrato CC…',ref:'⏳ Refugo…',ass:'⏳ Assinatura mensal…',dem:'⏳ Crítica de demanda…'}, t00=Date.now(); const prog=()=>B.msg(`${res}\n${st.ext}\n${st.ref}\n${st.ass}\n${st.dem}\n(${Math.round((Date.now()-t00)/1000)} s)`); const tmr=setInterval(prog,3000);
 const pExt=(async()=>{
 /* Extrato CC (Carta de Saldo / Balanço de Ativos): pede o arquivo, espera ficar pronto e baixa — só o período novo desde o último clique (5 dias de folga) */
 try{ const H=window.__ltAH; if(!H||!H.Authorization) throw new Error('sem autorização da tela'); const API='https://apim.ambevdevs.com.br/beesrevenda-carta-saldo/v1/api/file-exports';
  const ult=localStorage.getItem('lt_ext_ult'); const ini=ult?new Date(new Date(ult+'T12:00:00').getTime()-5*864e5):new Date(h.getFullYear(),h.getMonth()-1,1);
  st.ext=`⏳ Extrato CC: pedindo o arquivo de ${ini.toLocaleDateString('pt-BR')} a ${h.toLocaleDateString('pt-BR')}…`; prog(); const t0=Date.now()-60000;
  const rq=await fetch(API,{method:'POST',headers:Object.assign({},H,{'Content-Type':'application/json'}),body:JSON.stringify({fileType:'Invoice',filter:{referenceStartDate:B.iso(ini),referenceEndDate:B.iso(h),wholesalerIds:[],breweryIds:[]}})}); if(!rq.ok) throw new Error('pedido recusado (HTTP '+rq.status+')');
  let it=null; for(let i=0;i<48&&!it;i++){ await new Promise(r=>setTimeout(r,5000)); const l=await (await fetch(API+'?fileType=Invoice',{headers:H})).json(); const x=(l.data||[]).filter(d=>new Date(d.createdAt).getTime()>t0).sort((a,b)=>b.createdAt.localeCompare(a.createdAt))[0]; if(x&&x.statusCode==='ReadyForDownload') it=x; else st.ext=`⏳ Extrato CC: arquivo em processamento no Atlas… (${(i+1)*5}s)`; }
  if(!it) throw new Error('o Atlas não terminou o arquivo em 4 min — clique de novo mais tarde');
  const et=await (await fetch(API+'/'+it.id+'?fileType=Invoice',{headers:H})).text(); const ne=et.split('\n').filter(l=>l.trim()).length-1;
  files.push({q:'ext',name:'AG_ExtratoCC_'+B.iso(h)+'.csv',text:et}); localStorage.setItem('lt_ext_ult',B.iso(h)); st.ext=`✓ Extrato CC: ${ne} lançamentos (${ini.toLocaleDateString('pt-BR')} a ${h.toLocaleDateString('pt-BR')})`; }
 catch(e){ st.ext='✕ Extrato CC: '+e.message; } })();
 const pRef=(async()=>{
 /* Refugo: aferições de garrafa e garrafeira + documentos de cobrança (API do Atlas Refugo, mesma autorização da tela) */
 try{ const H=window.__ltAH; if(!H||!H.Authorization) throw new Error('sem autorização da tela'); const R='https://apim.ambevdevs.com.br/atlas-refugo/v1/api/';
  let wid='2b1264f6-b32d-49dd-8541-264c1b6eb41c'; try{ const w=await (await fetch(R+'wholesalers',{headers:H})).json(); const L=Array.isArray(w)?w:(w.data||w.items||[]); const t=L.find(x=>/029537|TEMAR\/PALMAS/i.test(JSON.stringify(x))); if(t&&t.id) wid=t.id; }catch(e){}
  /* a lista pode vir em j, j.data, j.data.items, j.content… acha o primeiro array (até 3 níveis) */ const arr=(o,n)=>{ if(Array.isArray(o)) return o; if(!o||typeof o!=='object'||(n||0)>3) return null; for(const k of ['data','items','content','results','rows','list','records','values']) if(k in o){ const a=arr(o[k],(n||0)+1); if(a) return a; } for(const k in o){ const a=arr(o[k],(n||0)+1); if(a) return a; } return null; };
  const lim=new Date(h.getFullYear()-1,h.getMonth(),1).toISOString().slice(0,10); const pega=async(ep,ord)=>{ const out=[]; for(let pg=1;pg<=60;pg++){ const r=await fetch(`${R}${ep}?wholesalerId=${wid}&_size=100&_page=${pg}&_order=${ord}&_sort=desc`,{headers:H}); if(!r.ok) throw new Error(ep+' HTTP '+r.status); const j=await r.json(); const L=arr(j); if(!L) throw new Error(ep+': resposta sem lista ('+Object.keys(j||{}).join(',').slice(0,80)+')'); out.push(...L); const ds=L.map(x=>String(x.date||x.issueDate||x.data||'')).filter(Boolean).sort(); if(L.length<100||(ds[0]&&ds[0].slice(0,10)<lim)) break; } return out; };
  st.ref='⏳ Refugo: aferições e documentos de cobrança…'; const [ga,gf,dc]=await Promise.all([pega('measurement:paginated','date'),pega('bottle-holder-measurement:paginated','date'),pega('billing-documents-issued:paginated','issueDate')]);
  files.push({q:'ref',name:'atlas_refugo_'+B.iso(h)+'.json',text:JSON.stringify({at:new Date().toISOString(),garrafa:ga,garrafeira:gf,docs:dc})}); st.ref=`✓ Refugo: ${ga.length} aferições de garrafa, ${gf.length} de garrafeira, ${dc.length} documentos de cobrança`; }
 catch(e){ st.ref='✕ Refugo: '+e.message; } })();
 const pAss=(async()=>{
 /* Assinatura mensal da carta de saldo (Ativo de giro): as 3 últimas cartas (carta do mês M = movimentos de 06/M a 05/M+1) — Douglas 25/12 */
 try{ const H=window.__ltAH; if(!H||!H.Authorization) throw new Error('sem autorização da tela'); const API='https://apim.ambevdevs.com.br/beesrevenda-carta-saldo/v1/api/asset-balances/materials/monthly:export';
  const ms=[1,2,3].map(i=>{ const d=new Date(h.getFullYear(),h.getMonth()-i,1); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0'); }); let tot=0; const ok=[];
  for(const m of ms){ st.ass=`⏳ Assinatura mensal: carta ${m.slice(5)}/${m.slice(0,4)}…`; const r=await fetch(API+'?referencePeriod='+m+'-01&materialType=Z005',{headers:H}); if(!r.ok) throw new Error('carta '+m+': HTTP '+r.status); const t=await r.text(); const n=t.split('\n').filter(l=>/temar/i.test(l)).length; if(!n) continue; tot+=n; ok.push(m.slice(5)+'/'+m.slice(2,4)); files.push({q:'ass',name:'AG_ExportacaoAssinaturaMensal_'+m+'.csv',text:t}); }
  st.ass=`✓ Assinatura mensal: ${tot} linhas da TEMAR (cartas ${ok.join(', ')||'—'})`; }
 catch(e){ st.ass='✕ Assinatura mensal: '+e.message; } })();
 const pDem=(async()=>{
 /* Crítica de demanda (Logística › Crítica de Demanda): todas as revendas, de jan/2026 até 4 meses à frente — Douglas 28/12 */
 try{ const H=window.__ltAH; if(!H||!H.Authorization) throw new Error('sem autorização da tela'); const A='https://apim.ambevdevs.com.br/beesrevenda-critica-demanda/v1/api/';
  const F=['codigoSku','nomeSku','tipoProduto','tipoEmbalagem','propostaNextM1','estatisticoNextM1','criticaRevenda','criticaAmbev','demandaFinal','sellInLastYear','sellInLastM3','sellInLastM2','sellInLastM1','sellOutLastM3','sellOutLastM2','sellOutLastM1','demandaM0','indisponibildiadeLastM1','justificativaRevenda','justificativaAmbev','justificativaDemandaFinal'];
  const out={at:new Date().toISOString(),F,meses:{}}; let n=0, nm=0;
  for(let i=0;;i++){ const d=new Date(2026,i,1); if(d>new Date(h.getFullYear(),h.getMonth()+4,1)) break; const m=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0'); st.dem=`⏳ Crítica de demanda: ${m.slice(5)}/${m.slice(0,4)}…`;
   const r=await fetch(A+'demand?referenceDate='+m+'-01&_page=1&_size=50&_order=revenda&_sort=1',{headers:H}); if(!r.ok){ if(r.status===401||r.status===403) throw new Error('HTTP '+r.status); continue; } const L=((await r.json()).data)||[]; if(!L.length) continue;
   const M=out.meses[m]={}; nm++;
   for(const v of L){ const dj=await (await fetch(A+'demand/'+v.id,{headers:H})).json(); const P=(dj.produtos||[]).map(p=>F.map(k=>p[k]??null)); n+=P.length;
    M[v.codigoPuxada]={nome:v.revenda,status:v.status,tot:{proposto:v.proposto,revenda:v.totalCriticaRevenda,gc:v.totalCriticaGc,final:v.demandaFinal},p:P}; } }
  if(!nm) throw new Error('nenhum mês encontrado');
  files.push({q:'dem',name:'atlas_critica_demanda.json',text:JSON.stringify(out)}); st.dem=`✓ Crítica de demanda: ${nm} mês(es) · ${n} linhas de SKU`; }
 catch(e){ st.dem='✕ Crítica de demanda: '+e.message; } })();
 await Promise.all([pExt,pRef,pAss,pDem]); clearInterval(tmr); res+='\n'+st.ext+'\n'+st.ref+'\n'+st.ass+'\n'+st.dem;
 await B.enviar('atlas',files,res); })();
