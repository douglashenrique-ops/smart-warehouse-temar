/* Botão "LogTower: atualizar Atlas" — usa o próprio botão Exportar da tela e captura o CSV que ela baixa */
(async()=>{ const B=window.LTB; const h=new Date(), f=new Date(Date.now()+5*864e5);
 const url=`https://atlasrevendas.ambev.com.br/marcacao/listagem?numero=&_order=descend&_page=1&_size=10&_sort=dataPuxada&dataInicio=${B.iso(h)}T03:00:00.000Z&dataFim=${B.iso(f)}T03:00:00.000Z`;
 let W=window; const temE=W=>[...W.document.querySelectorAll('button')].some(b=>b.innerText.trim()==='Exportar');
 if(!/\/marcacao\/listagem/.test(location.pathname)||!location.search.includes('dataInicio='+B.iso(h))||!temE(window)){ B.msg('Abrindo a listagem de pedidos de hoje até '+f.toLocaleDateString('pt-BR')+' em segundo plano…'); W=await B.quadro(url,temE); if(!W){ B.msg('⚠ Não consegui abrir a listagem do Atlas. Confira se está logado e clique de novo.','#ef4444'); return; } }
 B.msg('Exportando os pedidos marcados…');
 const txt=await new Promise((res,rej)=>{ const op=W.XMLHttpRequest.prototype.open, sd=W.XMLHttpRequest.prototype.send; let feito=false;
  const shh=W.XMLHttpRequest.prototype.setRequestHeader; W.XMLHttpRequest.prototype.setRequestHeader=function(k,v){ if(/apim\.ambevdevs/.test(this.__u||'')){ (this.__h=this.__h||{})[k]=v; } return shh.apply(this,arguments); };
  W.XMLHttpRequest.prototype.open=function(m,u){ this.__u=String(u); return op.apply(this,arguments); };
  W.XMLHttpRequest.prototype.send=function(){ if(/listagem-pedidos:exportar/.test(this.__u||'')) this.addEventListener('load',async()=>{ feito=true; window.__ltAH=this.__h||null; W.XMLHttpRequest.prototype.open=op; W.XMLHttpRequest.prototype.send=sd; W.XMLHttpRequest.prototype.setRequestHeader=shh; const r=this.response; res(r instanceof Blob?await r.text():typeof r==='string'?r:new TextDecoder().decode(r)); }); return sd.apply(this,arguments); };
  const btn=[...W.document.querySelectorAll('button')].find(b=>b.innerText.trim()==='Exportar'); if(!btn){ rej(new Error('botão Exportar não encontrado')); return; }
  let n=0; const tenta=()=>{ if(feito) return; if(!btn.disabled){ btn.click(); return; } if(++n>30) rej(new Error('o Exportar ficou desabilitado (a lista não carregou)')); else setTimeout(tenta,1000); }; tenta();
  setTimeout(()=>{ if(!feito) rej(new Error('tempo esgotado esperando o arquivo')); },60000); }).catch(e=>{ B.msg('⚠ '+e.message,'#ef4444'); return null; });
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
  const lim=new Date(h.getFullYear()-1,h.getMonth(),1).toISOString().slice(0,10); const pega=async(ep,ord)=>{ const out=[]; for(let pg=1;pg<=60;pg++){ const r=await fetch(`${R}${ep}?wholesalerId=${wid}&_size=100&_page=${pg}&_order=${ord}&_sort=desc`,{headers:H}); if(!r.ok) throw new Error(ep+' HTTP '+r.status); const j=await r.json(); const L=Array.isArray(j)?j:(j.data||j.items||j.content||j.results||[]); out.push(...L); const ds=L.map(x=>String(x.date||x.issueDate||x.data||'')).filter(Boolean).sort(); if(L.length<100||(ds[0]&&ds[0].slice(0,10)<lim)) break; } return out; };
  B.msg(`${res}\n⏳ Refugo: aferições e documentos de cobrança…`); const ga=await pega('measurement:paginated','date'), gf=await pega('bottle-holder-measurement:paginated','date'), dc=await pega('billing-documents-issued:paginated','issueDate');
  files.push({q:'ref',name:'atlas_refugo_'+B.iso(h)+'.json',text:JSON.stringify({at:new Date().toISOString(),garrafa:ga,garrafeira:gf,docs:dc})}); res+=`\n✓ Refugo: ${ga.length} aferições de garrafa, ${gf.length} de garrafeira, ${dc.length} documentos de cobrança`; }
 catch(e){ res+='\n✕ Refugo: '+e.message; }
 await B.enviar('atlas',files,res); })();
