/* Botão "LogTower: atualizar Atlas" — usa o próprio botão Exportar da tela e captura o CSV que ela baixa */
(async()=>{ const B=window.LTB; const h=new Date(), f=new Date(Date.now()+5*864e5);
 const url=`https://atlasrevendas.ambev.com.br/marcacao/listagem?numero=&_order=descend&_page=1&_size=10&_sort=dataPuxada&dataInicio=${B.iso(h)}T03:00:00.000Z&dataFim=${B.iso(f)}T03:00:00.000Z`;
 if(!/\/marcacao\/listagem/.test(location.pathname)||!location.search.includes('dataInicio='+B.iso(h))){ B.msg('Abrindo a listagem de pedidos de hoje até '+f.toLocaleDateString('pt-BR')+'…\nQuando a lista carregar, clique de novo no favorito.'); location.href=url; return; }
 B.msg('Exportando os pedidos marcados…');
 const txt=await new Promise((res,rej)=>{ const op=XMLHttpRequest.prototype.open, sd=XMLHttpRequest.prototype.send; let feito=false;
  XMLHttpRequest.prototype.open=function(m,u){ this.__u=String(u); return op.apply(this,arguments); };
  XMLHttpRequest.prototype.send=function(){ if(/listagem-pedidos:exportar/.test(this.__u||'')) this.addEventListener('load',async()=>{ feito=true; XMLHttpRequest.prototype.open=op; XMLHttpRequest.prototype.send=sd; const r=this.response; res(r instanceof Blob?await r.text():typeof r==='string'?r:new TextDecoder().decode(r)); }); return sd.apply(this,arguments); };
  const btn=[...document.querySelectorAll('button')].find(b=>b.innerText.trim()==='Exportar'); if(!btn){ rej(new Error('botão Exportar não encontrado')); return; }
  let n=0; const tenta=()=>{ if(feito) return; if(!btn.disabled){ btn.click(); return; } if(++n>30) rej(new Error('o Exportar ficou desabilitado (a lista não carregou)')); else setTimeout(tenta,1000); }; tenta();
  setTimeout(()=>{ if(!feito) rej(new Error('tempo esgotado esperando o arquivo')); },60000); }).catch(e=>{ B.msg('⚠ '+e.message,'#ef4444'); return null; });
 if(!txt) return; const n=txt.split('\n').filter(l=>l.trim()).length-1;
 await B.enviar('atlas',[{q:'pux',name:'listagem_pedidos_'+B.iso(h)+'.csv',text:txt}],`Atlas: ${n} linhas de pedidos (${h.toLocaleDateString('pt-BR')} a ${f.toLocaleDateString('pt-BR')})`); })();
