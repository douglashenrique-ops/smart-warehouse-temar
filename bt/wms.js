/* Botão "LogTower: atualizar WMS" — usa a sessão aberta do WMS (a mesma autorização que a própria tela usa) e manda os relatórios ao LogTower */
(async()=>{ const B=window.LTB;
 if(!/wms-revendas\.ambevtech\.com\.br/.test(location.host)){ B.msg('⚠ Use este favorito com o WMS aberto.','#ef4444'); return; }
 if(!/\/wmsnew\/task-management/.test(location.pathname)){ B.msg('Abrindo "Monitorar tarefas" do WMS…\nQuando a tela carregar, clique de novo no favorito.'); location.href='https://wms-revendas.ambevtech.com.br/wmsnew/task-management'; return; }
 if(/\/login/.test(location.pathname)){ B.msg('⚠ Faça login no WMS e clique de novo.','#ef4444'); return; }
 B.msg('Conectando ao WMS…');
 /* pega a autorização da própria tela: clica em Consultar e lê o cabeçalho que ela envia (não sai do WMS) */
 const auth=await new Promise(res=>{ const sh=XMLHttpRequest.prototype.setRequestHeader, op=XMLHttpRequest.prototype.open; let a=null;
  XMLHttpRequest.prototype.open=function(m,u){ this.__u=String(u); return op.apply(this,arguments); };
  XMLHttpRequest.prototype.setRequestHeader=function(k,v){ if(!a&&/^authorization$/i.test(k)&&/\/api\//.test(this.__u||'')){ a=v; XMLHttpRequest.prototype.setRequestHeader=sh; XMLHttpRequest.prototype.open=op; res(a); } return sh.apply(this,arguments); };
  const b=[...document.querySelectorAll('button')].find(b=>b.innerText.trim()==='Consultar'); if(b) b.click(); setTimeout(()=>{ if(!a){ XMLHttpRequest.prototype.setRequestHeader=sh; XMLHttpRequest.prototype.open=op; res(null); } },15000); });
 if(!auth){ B.msg('⚠ Não consegui conectar ao WMS. Confira se está logado (tela Monitorar tarefas aberta) e clique de novo.','#ef4444'); return; }
 const H={Authorization:auth,Accept:'application/json, text/plain, */*'};
 const pad=n=>String(n).padStart(2,'0'), hoje=new Date(), ontem=new Date(Date.now()-864e5), amanha=new Date(Date.now()+864e5), ini=new Date(hoje.getFullYear(),hoje.getMonth(),1);
 const ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate()), ysl=d=>d.getFullYear()+'/'+pad(d.getMonth()+1)+'/'+pad(d.getDate());
 const UID='332c12ea-fcbc-4f0c-afb7-ad550154a0fd', WH='a30f24fc-d871-4c83-a3e8-ad55014e3a47';
 const csvCel=v=>{ v=v==null?'':String(v); return /[;"\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v; };
 /* o WMS às vezes demora e devolve 502/503/504: tenta de novo e, se o mês inteiro não sair, busca semana a semana e junta */
 const esp=ms=>new Promise(r=>setTimeout(r,ms));
 async function getJ(id,a,b){ let st=0; for(let t=0;t<3;t++){ const r=await fetch(`/api/outbound-reports/report/${id}/GetData?initialDateTime=${ymd(a)}&finalDateTime=${ymd(b)}&userId=${UID}&warehouseId=${WH}`,{headers:H}); if(r.ok) return r.json(); st=r.status; if(st<500) break; await esp(4000*(t+1)); } throw new Error('HTTP '+st); }
 async function rel(id,keep){ let j; try{ j=await getJ(id,ini,amanha); }catch(e){ if(!/HTTP 5\d\d/.test(e.message)) throw e;
    j={columns:null,lines:[]}; for(let a=new Date(ini); a<=amanha; a=new Date(a.getTime()+7*864e5)){ const b=new Date(Math.min(a.getTime()+6*864e5,amanha.getTime())); const p=await getJ(id,a,b); j.columns=j.columns||p.columns; j.lines.push(...(p.lines||[])); } }
  let cols=j.columns||[]; if(keep) cols=keep.map(l=>cols.find(c=>c.label===l)).filter(Boolean);
  return {txt:'﻿'+[cols.map(c=>csvCel(c.label)).join(';'),...(j.lines||[]).map(l=>cols.map(c=>csvCel(l[c.field])).join(';'))].join('\r\n'),n:(j.lines||[]).length}; }
 async function bruto(u){ const r=await fetch(u,{headers:Object.assign({},H,{Accept:'*/*'})}); if(!r.ok) throw new Error('HTTP '+r.status); const b=await r.arrayBuffer(); let t=new TextDecoder('utf-8').decode(b); if(t.includes('�')) t=new TextDecoder('windows-1252').decode(b); return t; }
 const JOBS=[
  ['Ocorrências','kperr','Ocorrencias-de-Conferencia-'+ymd(hoje)+'.csv',async()=>{ const x=await rel(11); return [x.txt,x.n]; }],
  ['Tempo por Paleta','kperr','Tempo-de-Separacao-por-Palete-'+ymd(hoje)+'.csv',async()=>{ const x=await rel(10); return [x.txt,x.n]; }],
  ['Monitorar tarefas','kperr','Relatorio Monitorar Tarefas_'+ymd(hoje)+'.csv',async()=>{ const t=await bruto(`/api/task-management/taskmanager/csv?_Size=100000&_Page=1&documentNumber=&locationCode=&fromLocationCode=&trailerPlate=&startDate=${ymd(ontem)}%200%3A00%3A00&endDate=${ymd(hoje)}%2023%3A59%3A59`); return [t,t.split('\n').filter(l=>l.trim()).length-1]; }],
  ['Tempo por Item','kperr2','TempoItem_lt.csv',async()=>{ const x=await rel(16,['Inicio','Duração (s)','Quantidade','Usuário','Área de Separação']); return [x.txt,x.n]; }],
  ['Detalhes da separação (ICC)','icc','csv-detalhes-da-separacao_'+ymd(hoje)+'.csv',async()=>{ const its=[]; for(let pg=1;pg<20;pg++){ const r=await fetch(`/api/outbound-reports/api/PalletItem/get-all?initialDate=${ymd(hoje)}%2000%3A00%3A00&finalDate=${ymd(amanha)}%2023%3A59%3A59&pageIndex=${pg}&itemsByPage=10000&search=`,{headers:H}); if(!r.ok) throw new Error('HTTP '+r.status); const j=await r.json(); const a=j.items||[]; its.push(...a); if(!a.length||its.length>=(j.totalItems||0)) break; }
    if(!its.length) throw new Error('sem separação para hoje/amanhã'); const br=s=>{ const m=String(s||'').match(/^(\d{4})-(\d{2})-(\d{2})/); return m?m[3]+'/'+m[2]+'/'+m[1]:''; };
    const L=[['Mapas','Palete','Caixa','Sequência','Status','Código do Item','Item','Qtd','Unidade','Data de Entrega','Placa'].join(';'),...its.map(x=>[x.documentNumber,x.palletDescription,x.containerIdentification||'-',x.sequence,x.statusPalletItemDescription,x.itemCode,x.itemDescription,x.quantity,x.unitMeasureDescriptionType||x.unitOfMeasurementCode,br(x.deliveryDate),x.licensePlate].map(csvCel).join(';'))];
    return ['\ufeff'+L.join('\r\n'),its.length]; }],
  ...(hoje.getDay()===5?[['Usuários do WMS (sexta)','usr','Usuarios.csv',async()=>{ const t=await bruto('/wms/new/security/v1/users/export-csv'); const P=l=>{ const o=[]; let c='',q=false; for(let i=0;i<l.length;i++){ const ch=l[i]; if(q){ if(ch=='"'&&l[i+1]=='"'){ c+='"'; i++; } else if(ch=='"') q=false; else c+=ch; } else if(ch=='"') q=true; else if(ch==';'){ o.push(c); c=''; } else c+=ch; } o.push(c); return o; };
    const R=t.replace(/^\ufeff/,'').split(/\r?\n/).filter(l=>l.trim()).map(P); const h=R[0].map(x=>x.trim()); const ix=['Nome','Login','Ativo','Funções'].map(k=>h.indexOf(k)); if(ix[0]<0||ix[1]<0) throw new Error('lista de usuários sem Nome/Login');
    /* só nome, login, ativo e funções: CPF, e-mail e nascimento não saem do WMS */ return ['\ufeff'+R.map(r=>ix.map(i=>i<0?'':csvCel(r[i])).join(';')).join('\r\n'),R.length-1]; }]]:[]),
  ['Contagem','cont','contagens.csv',async()=>{ const t=await bruto(`/api/stock-count-tracking/v1/stock-count/export-box?itemsByPage=100000&pageIndex=1&isValid=true&search=&stockCountDateStart=${encodeURIComponent(ysl(hoje))}&stockCountDateEnd=${encodeURIComponent(ysl(hoje)+' 23:59:59')}&stockCountType=&totalItems=0`); const n=t.split('\n').filter(l=>l.trim()).length-1; if(n<5) throw new Error('sem contagem hoje'); return [t,n]; }]];
 const files=[], lin=[];
 for(let i=0;i<JOBS.length;i++){ const [nome,q,fn,run]=JOBS[i]; B.msg(`Gerando relatórios do WMS… (${i+1}/${JOBS.length})\n${lin.join('\n')}\n⏳ ${nome}`);
  try{ const [text,n]=await run(); files.push({q,name:fn,text}); lin.push(`✓ ${nome}: ${Number(n).toLocaleString('pt-BR')} linhas`); }catch(e){ lin.push(`${/sem contagem/.test(e.message)?'·':'✕'} ${nome}: ${e.message}`); } }
 if(!files.length){ B.msg('⚠ Nada foi gerado:\n'+lin.join('\n'),'#ef4444'); return; }
 await B.enviar('wms',files,'WMS:\n'+lin.join('\n')); })();
