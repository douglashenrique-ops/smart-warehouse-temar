/* Botão "LogTowerApp: atualizar HBNFE" — roda dentro do HBNFE já logado: gera o CSV de NF-e Recebidas pela própria tela (mesmo caminho do botão Exportar CSV), só o CNPJ da Revenda TEMAR, e envia para a aba Notas fora */
(async()=>{ const B=window.LTB, CNPJ='01279145000136';
 try{
  if(!window.angular||!angular.element(document.body).injector()){ B.msg('⚠ Abra o HBNFE (já logado) e clique de novo no favorito.','#ef4444'); return; }
  const inj=angular.element(document.body).injector(), R=inj.get('Restangular'), H=inj.get('$http');
  const br=d=>String(d.getDate()).padStart(2,'0')+'/'+String(d.getMonth()+1).padStart(2,'0')+'/'+d.getFullYear();
  const hoje=new Date(); const ult=localStorage.getItem('ltp_hb_ult');
  /* sem histórico neste navegador (ex.: aba anônima) → busca desde janeiro; com histórico, só os últimos 20 dias */
  let a=new Date(2026,0,1); if(ult){ const u=new Date(new Date(ult+'T12:00:00').getTime()-20*864e5); if(u>a) a=u; }
  /* o HBNFE aceita no máximo ~31 dias por pesquisa: vai em janelas de 30 dias */
  const jan=[]; for(let i=new Date(a);i<=hoje;){ const f=new Date(Math.min(hoje.getTime(),i.getTime()+29*864e5)); jan.push([new Date(i),f]); i=new Date(f.getTime()+864e5); }
  let head='', linhas=[], n=0; const PED={};
  for(const [k,[i,f]] of jan.entries()){ B.msg(`HBNFE · NF-e Recebidas\nBaixando ${br(i)} a ${br(f)}… (${k+1} de ${jan.length})`);
   const filtro={chNFes:null,numeroNotaInicial:null,numeroNotaFinal:null,serie:null,dataInicial:br(i),dataFinal:br(f),tpEmis:null,statusSefaz:null,origemRecebimento:null,empresa:null,ordenacao:[{campo:'dataAlteracao',ordem:'ASC'}],tipoNota:null,uf:null,geo:null,cstat:null,regiao:null,cnpjFornecedor:null,pedidoCompra:null,cfop:null};
   const r=await R.all('nfe').all('recebimento').all('download').post(filtro);
   const g=await H.get(window.url+'/nfe/recebimento/csv',{params:{key:r.content},responseType:'text',transformResponse:x=>x});
   const L=String(g.data||'').replace(/^\uFEFF/,'').split(/\r?\n/).filter(l=>l.trim()); if(!L.length) continue; if(!head) head=L[0];
   const iE=L[0].split(';').findIndex(h=>/cnpj_empresa/.test(h));
   L.slice(1).forEach(l=>{ const c=l.split(';'); if(iE<0||String(c[iE]||'').replace(/\D/g,'')===CNPJ){ linhas.push(l); n++; } });
   /* pedido de compra de cada nota (não vem no CSV): pela própria pesquisa da tela, em páginas */
   for(let pg=0;pg<60;pg++){ const b=await R.all('nfe').all('recebimento').customPOST(filtro,'busca',{size:500,page:pg},{}); (b.content||[]).forEach(x=>{ if(x.chNFe&&x.pedidoCompra) PED[x.chNFe]=[String(x.pedidoCompra).trim(),'']; }); if(b.last||!(b.content||[]).length) break; } }
  if(!head) throw new Error('o HBNFE não devolveu nenhuma nota no período');
  localStorage.setItem('ltp_hb_ult',B.iso(hoje));
  const espera=tipo=>new Promise(res=>{ const f=e=>{ if(e.origin!==B.LT||!e.data||e.data.lt!==tipo) return; window.removeEventListener('message',f); res(e.data); }; window.addEventListener('message',f); setTimeout(()=>{ window.removeEventListener('message',f); res(null); },180000); });
  const meus=new Set(linhas.map(l=>(l.split(';')[0]||'').replace(/\D/g,''))); Object.keys(PED).forEach(k=>{ if(!meus.has(k)) delete PED[k]; });
  const done1=espera('done'); await B.enviar('hbnfe',[{q:'hb',name:'hbnfe_recebidas_'+B.iso(hoje)+'.csv',text:[head].concat(linhas).join('\r\n')},{q:'hbped',name:'hbnfe_pedidos.json',text:JSON.stringify(PED)}],`HBNFE · ${n} NF-e recebidas da Revenda TEMAR (${br(a)} a ${br(hoje)})`); await done1;
  /* produtos: o LogTowerApp devolve as notas pendentes (fora, em trânsito, tratadas) que ainda não têm itens; baixa o XML de cada uma pela tela do HBNFE */
  const w=window.__ltw; if(!w||w.closed) return; const pp=espera('nfpend'); w.postMessage({lt:'nfpend'},B.LT); const P=await pp; const L=(P&&P.L)||[]; if(!L.length) return;
  const IT={}; let k=0, fal=0; const tick={}; linhas.forEach(l=>{ const c=l.split(';').map(x=>x.replace(/^"|"$/g,'').replace(/^'/,'')); const hh=head.split(';').map(x=>x.replace(/"/g,'')); const iC=hh.indexOf('chave'), iT=hh.indexOf('ticket'); if(iC>=0&&iT>=0) tick[c[iC]]=c[iT]; });
  for(const [ch,tk0,m] of L){ k++; if(k%10===1) B.msg(`HBNFE · baixando o XML das notas (produtos, motorista e paletes)… ${k} de ${L.length}`); const tk=tk0||tick[ch]; if(!tk){ fal++; continue; }
   try{ const r=await R.one('nfe').one('recebimento').one('xml',String(tk)).one(ch).get(); const d=new DOMParser().parseFromString(r.content,'text/xml'); const g=(p,t)=>((p.getElementsByTagName(t)[0]||{}).textContent||'').trim();
    const inf=[...d.getElementsByTagName('infCpl')].map(x=>x.textContent).join(' '); const mot=((inf.match(/Motorista:\s*([^/|;]{2,40})/i)||[])[1]||'').trim(); const xp=((d.getElementsByTagName('xPed')[0]||{}).textContent||'').trim();
    const pla=((inf.match(/PLACA[^A-Z0-9]{0,4}([A-Z]{3}-?\d[A-Z0-9]\d{2})/i)||[])[1]||((d.getElementsByTagName('veicTransp')[0]||{}).textContent||'').match(/[A-Z]{3}-?\d[A-Z0-9]\d{2}/)||[''])[0]; const pal=[...d.getElementsByTagName('vol')].reduce((t,v)=>{ const e=((v.getElementsByTagName('esp')[0]||{}).textContent||''); return /PAL/i.test(e)?t+(+((v.getElementsByTagName('qVol')[0]||{}).textContent)||0):t; },0);
    IT[ch]={m,mot,ped:xp,pla:String(pla||'').toUpperCase().replace('-',''),pal,it:[...d.getElementsByTagName('prod')].map(p=>[g(p,'cProd'),g(p,'xProd'),+g(p,'qCom')||0,g(p,'uCom'),+g(p,'vProd')||0])}; }catch(e){ fal++; } }
  if(Object.keys(IT).length){ const done2=espera('done'); await B.enviar('hbnfe',[{q:'hbit',name:'hbnfe_itens_'+B.iso(hoje)+'.json',text:JSON.stringify(IT)}],`HBNFE · produtos de ${Object.keys(IT).length} NF-e pendentes${fal?` (${fal} sem XML)`:''}`); await done2; }
 }catch(e){ B.msg('⚠ HBNFE: '+((e&&e.data&&(e.data.message||e.data.error))||e.message||e.status||e)+'\nSe a sessão expirou, faça login no HBNFE e clique de novo.','#ef4444'); }
})();
