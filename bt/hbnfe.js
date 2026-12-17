/* Botão "LogTower: atualizar HBNFE" — roda dentro do HBNFE já logado: gera o CSV de NF-e Recebidas pela própria tela (mesmo caminho do botão Exportar CSV), só o CNPJ da Revenda TEMAR, e envia para a aba Notas fora */
(async()=>{ const B=window.LTB, CNPJ='01279145000136';
 try{
  if(!window.angular||!angular.element(document.body).injector()){ B.msg('⚠ Abra o HBNFE (já logado) e clique de novo no favorito.','#ef4444'); return; }
  const inj=angular.element(document.body).injector(), R=inj.get('Restangular'), H=inj.get('$http');
  const br=d=>String(d.getDate()).padStart(2,'0')+'/'+String(d.getMonth()+1).padStart(2,'0')+'/'+d.getFullYear();
  const hoje=new Date(); const ult=localStorage.getItem('ltp_hb_ult');
  let a=new Date(2026,7,1); if(ult){ const u=new Date(new Date(ult+'T12:00:00').getTime()-20*864e5); if(u>a) a=u; }
  /* o HBNFE aceita no máximo ~31 dias por pesquisa: vai em janelas de 30 dias */
  const jan=[]; for(let i=new Date(a);i<=hoje;){ const f=new Date(Math.min(hoje.getTime(),i.getTime()+29*864e5)); jan.push([new Date(i),f]); i=new Date(f.getTime()+864e5); }
  let head='', linhas=[], n=0;
  for(const [k,[i,f]] of jan.entries()){ B.msg(`HBNFE · NF-e Recebidas\nBaixando ${br(i)} a ${br(f)}… (${k+1} de ${jan.length})`);
   const filtro={chNFes:null,numeroNotaInicial:null,numeroNotaFinal:null,serie:null,dataInicial:br(i),dataFinal:br(f),tpEmis:null,statusSefaz:null,origemRecebimento:null,empresa:null,ordenacao:[{campo:'dataAlteracao',ordem:'ASC'}],tipoNota:null,uf:null,geo:null,cstat:null,regiao:null,cnpjFornecedor:null,pedidoCompra:null,cfop:null};
   const r=await R.all('nfe').all('recebimento').all('download').post(filtro);
   const g=await H.get(window.url+'/nfe/recebimento/csv',{params:{key:r.content},responseType:'text',transformResponse:x=>x});
   const L=String(g.data||'').replace(/^\uFEFF/,'').split(/\r?\n/).filter(l=>l.trim()); if(!L.length) continue; if(!head) head=L[0];
   const iE=L[0].split(';').findIndex(h=>/cnpj_empresa/.test(h));
   L.slice(1).forEach(l=>{ const c=l.split(';'); if(iE<0||String(c[iE]||'').replace(/\D/g,'')===CNPJ){ linhas.push(l); n++; } }); }
  if(!head) throw new Error('o HBNFE não devolveu nenhuma nota no período');
  localStorage.setItem('ltp_hb_ult',B.iso(hoje));
  await B.enviar('hbnfe',[{q:'hb',name:'hbnfe_recebidas_'+B.iso(hoje)+'.csv',text:[head].concat(linhas).join('\r\n')}],`HBNFE · ${n} NF-e recebidas da Revenda TEMAR (${br(a)} a ${br(hoje)})`);
 }catch(e){ B.msg('⚠ HBNFE: '+((e&&e.data&&(e.data.message||e.data.error))||e.message||e.status||e)+'\nSe a sessão expirou, faça login no HBNFE e clique de novo.','#ef4444'); }
})();
