/* Botão "LogTower: atualizar Atlas" — usa o próprio botão Exportar da tela e captura o CSV que ela baixa */
(async()=>{ const B=window.LTB; const h=new Date(), f=new Date(Date.now()+5*864e5);
 const url=`https://atlasrevendas.ambev.com.br/marcacao/listagem?numero=&_order=descend&_page=1&_size=10&_sort=dataPuxada&dataInicio=${B.iso(h)}T03:00:00.000Z&dataFim=${B.iso(f)}T03:00:00.000Z`;
 let W=window; const temE=W=>[...W.document.querySelectorAll('button')].some(b=>b.innerText.trim()==='Exportar');
 if(!/\/marcacao\/listagem/.test(location.pathname)||!location.search.includes('dataInicio='+B.iso(h))||!temE(window)){ B.msg('Abrindo a listagem de pedidos de hoje até '+f.toLocaleDateString('pt-BR')+' em segundo plano…'); W=await B.quadro(url,temE); if(!W){ B.msg('⚠ Não consegui abrir a listagem do Atlas. Confira se está logado e clique de novo.','#ef4444'); return; } }
 B.msg('Exportando os pedidos marcados…');
 const txt=await new Promise((res,rej)=>{ const op=W.XMLHttpRequest.prototype.open, sd=W.XMLHttpRequest.prototype.send; let feito=false;
  const shh=W.XMLHttpRequest.prototype.setRequestHeader; W.XMLHttpRequest.prototype.setRequestHeader=function(k,v){ if(/apim\.ambevdevs/.test(this.__u||'')){ (this.__h=this.__h||{})[k]=v; } return shh.apply(this,arguments); };
  /* não deixa o Atlas baixar o arquivo no computador: o conteúdo vai direto para o LogTower */
  const ac=W.HTMLAnchorElement.prototype.click, ms=W.navigator.msSaveOrOpenBlob; const libera=()=>{ W.HTMLAnchorElement.prototype.click=ac; };
  W.HTMLAnchorElement.prototype.click=function(){ const h=this.getAttribute('href')||''; if(this.hasAttribute('download')||/^blob:|^data:/.test(h)) return; return ac.apply(this,arguments); };
  setTimeout(libera,150000);
  let iniciou=false; W.XMLHttpRequest.prototype.open=function(m,u){ this.__u=String(u); if(/listagem-pedidos:exportar/.test(this.__u)) iniciou=true; return op.apply(this,arguments); };
  W.XMLHttpRequest.prototype.send=function(){ if(/listagem-pedidos:exportar/.test(this.__u||'')) this.addEventListener('load',async()=>{ feito=true; window.__ltAH=this.__h||null; setTimeout(libera,3000); W.XMLHttpRequest.prototype.open=op; W.XMLHttpRequest.prototype.send=sd; W.XMLHttpRequest.prototype.setRequestHeader=shh; const r=this.response; res(r instanceof Blob?await r.text():typeof r==='string'?r:new TextDecoder().decode(r)); }); return sd.apply(this,arguments); };
  const btn=[...W.document.querySelectorAll('button')].find(b=>b.innerText.trim()==='Exportar'); if(!btn){ rej(new Error('botão Exportar não encontrado')); return; }
  /* clica quando a lista terminou de carregar; se o pedido do arquivo não começar em 8 s, clica de novo (até 6 vezes) */
  const carregando=()=>!!W.document.querySelector('.ant-spin-spinning,.ant-table-placeholder .ant-spin,[aria-busy=true]');
  let n=0, cliques=0; const tenta=()=>{ if(feito||iniciou) return; const b=[...W.document.querySelectorAll('button')].find(x=>x.innerText.trim()==='Exportar')||btn;
   if(!b.disabled&&!carregando()){ b.click(); cliques++; B.msg('Exportando os pedidos marcados…'+(cliques>1?' (tentativa '+cliques+')':'')); if(cliques<6) setTimeout(()=>{ if(!iniciou&&!feito) tenta(); },8000); else setTimeout(()=>{ if(!iniciou&&!feito) rej(new Error('o Atlas não respondeu ao Exportar (6 tentativas). Abra Marcação › Listagem de pedidos e clique no botão de novo')); },8000); return; }
   if(++n>45) rej(new Error('a lista de pedidos não terminou de carregar')); else setTimeout(tenta,1000); }; tenta();
  setTimeout(()=>{ if(!feito) rej(new Error('tempo esgotado esperando o arquivo (2 min)')); },120000); }).catch(e=>{ B.msg('⚠ '+e.message,'#ef4444'); return null; });
 if(!txt) return; const n=txt.split('\n').filter(l=>l.trim()).length-1; const files=[{q:'pux',name:'listagem_pedidos_'+B.iso(h)+'.csv',text:txt}]; let res=`Atlas: ${n} linhas de pedidos (${h.toLocaleDateString('pt-BR')} a ${f.toLocaleDateString('pt-BR')})`;
 /* Extrato CC (Carta de Saldo / Balanço de Ativos): pede o arquivo, espera ficar pronto e baixa — só o período novo desde o último clique (5 dias de folga) */
 try{ const H=window.__ltAH; if(!H||!H.Authorization) throw new Error('sem autorização da tela'); const API='https://apim.ambevdevs.com.br/beesrevenda-carta-saldo/v1/api/file-exports';
  const ult=localStorage.getItem('lt_ext_ult'); const ini=ult?new Date(new Date(ult+'T12:00:00').getTime()-5*864e5):new Date(h.getFullYear(),h.getMonth()-1,1);
  B.msg(`${res}\n⏳ Extrato CC: pedindo o arquivo de ${ini.toLocaleDateString('pt-BR')} a ${h.toLocaleDateString('pt-BR')}…`); const t0=Date.now()-60000;
  const rq=await fetch(API,{method:'POST',headers:Object.assign({},H,{'Content-Type':'application/json'}),body:JSON.stringify({fileType:'Invoice',filter:{referenceStartDate:B.iso(ini),referenceEndDate:B.iso(h),wholesalerIds:[],breweryIds:[]}})}); if(!rq.ok) throw new Error('pedido recusado (HTTP '+rq.status+')');
  let it=null; for(let i=0;i<48&&!it;i++){ await new Promise(r=>setTimeout(r,5000)); const l=await (await fetch(API+'?fileType=Invoice',{headers:H})).json(); const x=(l.data||[]).filter(d=>new Date(d.createdAt).getTime()>t0).sort((a,b)=>b.createdAt.localeCompare(a.createdAt))[0]; if(x&&x.statusCode==='ReadyForDownload') it=x; else B.msg(`${res}\n⏳ Extrato CC: arquivo em processamento… (${(i+1)*5}s)`); }
  if(!it) throw new Error('o Atlas não terminou o arquivo em 4 min — clique de novo mais tarde');
  const et=await (await fetch(API+'/'+it.id+'?fileType=Invoice',{headers:H})).text(); const ne=et.split('\n').filter(l=>l.trim()).length-1;
  files.push({q:'ext',name:'AG_ExtratoCC_'+B.iso(h)+'.csv',text:et}); localStorage.setItem('lt_ext_ult',B.iso(h)); res+=`\n✓ Extrato CC: ${ne} lançamentos (${ini.toLocaleDateString('pt-BR')} a ${h.toLocaleDateString('pt-BR')})`; }
 catch(e){ res+='\n✕ Extrato CC: '+e.message; }
 /* Refugo: aferições de garrafa e garrafeira + documentos de cobrança (API do Atlas Refugo, mesma autorização da tela) */
 try{ const H=window.__ltAH; if(!H||!H.Authorization) throw new Error('sem autorização da tela'); const R='https://apim.ambevdevs.com.br/atlas-refugo/v1/api/';
  let wid='2b1264f6-b32d-49dd-8541-264c1b6eb41c'; try{ const w=await (await fetch(R+'wholesalers',{headers:H})).json(); const L=Array.isArray(w)?w:(w.data||w.items||[]); const t=L.find(x=>/029537|TEMAR\/PALMAS/i.test(JSON.stringify(x))); if(t&&t.id) wid=t.id; }catch(e){}
  /* a lista pode vir em j, j.data, j.data.items, j.content… acha o primeiro array (até 3 níveis) */ const arr=(o,n)=>{ if(Array.isArray(o)) return o; if(!o||typeof o!=='object'||(n||0)>3) return null; for(const k of ['data','items','content','results','rows','list','records','values']) if(k in o){ const a=arr(o[k],(n||0)+1); if(a) return a; } for(const k in o){ const a=arr(o[k],(n||0)+1); if(a) return a; } return null; };
  const lim=new Date(h.getFullYear()-1,h.getMonth(),1).toISOString().slice(0,10); const pega=async(ep,ord)=>{ const out=[]; for(let pg=1;pg<=60;pg++){ const r=await fetch(`${R}${ep}?wholesalerId=${wid}&_size=100&_page=${pg}&_order=${ord}&_sort=desc`,{headers:H}); if(!r.ok) throw new Error(ep+' HTTP '+r.status); const j=await r.json(); const L=arr(j); if(!L) throw new Error(ep+': resposta sem lista ('+Object.keys(j||{}).join(',').slice(0,80)+')'); out.push(...L); const ds=L.map(x=>String(x.date||x.issueDate||x.data||'')).filter(Boolean).sort(); if(L.length<100||(ds[0]&&ds[0].slice(0,10)<lim)) break; } return out; };
  B.msg(`${res}\n⏳ Refugo: aferições e documentos de cobrança…`); const ga=await pega('measurement:paginated','date'), gf=await pega('bottle-holder-measurement:paginated','date'), dc=await pega('billing-documents-issued:paginated','issueDate');
  files.push({q:'ref',name:'atlas_refugo_'+B.iso(h)+'.json',text:JSON.stringify({at:new Date().toISOString(),garrafa:ga,garrafeira:gf,docs:dc})}); res+=`\n✓ Refugo: ${ga.length} aferições de garrafa, ${gf.length} de garrafeira, ${dc.length} documentos de cobrança`; }
 catch(e){ res+='\n✕ Refugo: '+e.message; }
 await B.enviar('atlas',files,res); })();
