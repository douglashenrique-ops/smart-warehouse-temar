/* Botão "LogTowerApp: atualizar Promax" — gera os relatórios com a sessão aberta do Promax e manda para o LogTowerApp (sem baixar arquivos) */
(async()=>{ const B=window.LTB; const dec=b=>new TextDecoder('windows-1252').decode(b);
 if(!/promaxcloud\.com\.br/.test(location.host)){ B.msg('⚠ Use este favorito com o Promax aberto.','#ef4444'); return; }
 const base=new URL('/pw/cgi-bin/PP00100.exe',location.href).href;
 const frameSid=()=>{ const achados=[]; const olha=(w,n)=>{ if(n>4) return; try{ const d=w.document; d.querySelectorAll('input[name=SessionID],input[name=sessionid],input[name=SESSIONID]').forEach(i=>i.value&&achados.push(i.value)); [w.location.href,...[...d.querySelectorAll('frame,iframe,a,form')].map(e=>e.getAttribute('src')||e.getAttribute('href')||e.getAttribute('action')||'')].forEach(u=>{ const m=String(u).match(/SessionID=([^&"'#]+)/i); if(m) achados.push(decodeURIComponent(m[1])); }); }catch(e){} try{ for(let i=0;i<w.frames.length;i++) olha(w.frames[i],n+1); }catch(e){} }; olha(window,0); window.__ltSids=[...new Set(achados)]; return window.__ltSids; };
 const sub=()=>{const c='bcdfghjklmnpqrstvyxzw',n='1234567890',g='aeiouAEIOU',R=s=>s[Math.floor(Math.random()*s.length)];return R(c)+R(n)+R(g)+R(n)+R(g)+R(c)+(Math.floor(67891346*Math.random())+1)};
 const get=async u=>dec(await(await fetch(new URL(u,base),{credentials:'include'})).arrayBuffer());
 const post=async(u,p)=>dec(await(await fetch(u,{method:'POST',body:p,credentials:'include'})).arrayBuffer());
 const abre=async(s,call)=>get(base+'?SessionID='+s+'&ppopcao=7&call='+call+'&SubSessionID='+sub());
 const valida=t=>{const dp=new DOMParser().parseFromString(t,'text/html');return dp.querySelectorAll('frame').length>=2||/PH\d{6}/.test(t)&&!!dp.querySelector('input[name=SessionID]')};
 let SID=null; async function sid(){ if(SID) return SID; const cands=[...new Set([...frameSid(),localStorage.getItem('ltp_sid')].filter(Boolean))]; window.__ltCands=cands.length; for(const s of cands){ try{ if(valida(await abre(s,'031120000000'))){ SID=s; localStorage.setItem('ltp_sid',s); return s; } }catch(e){} } throw new Error('LOGIN'); }
 async function raw(call){const s=await sid();const t=await abre(s,call);const dp=new DOMParser().parseFromString(t,'text/html');const fr=[...dp.querySelectorAll('frame')].map(f=>f.getAttribute('src'));if(fr.length<2)throw new Error('rotina não abriu');await get(fr[0]);const h=await get(fr[1]);const f=new DOMParser().parseFromString(h,'text/html').querySelector('form');return{f,act:new URL(f.getAttribute('action')||fr[1],base).href}}
 async function form(call){const R=await raw(call);const p=new URLSearchParams();[...R.f.elements].forEach(e=>{if(!e.name||e.type==='checkbox'||e.type==='radio'||e.type==='button'||e.type==='submit')return;p.set(e.name,e.value||'')});return{act:R.act,p,f:R.f}}
 function compact(b,keep){const t=dec(b);const L=t.split(/\r?\n/).filter(l=>l.trim());const H=L[0].split(';').map(s=>s.trim());const ix=keep?keep.map(k=>H.indexOf(k)).filter(i=>i>=0):H.map((_,i)=>i);return '﻿'+L.map(l=>{const c=l.split(';');return ix.map(i=>(c[i]||'').trim()).join(';')}).join('\r\n')}
 /* 03.02.37 de SAÍDAS: sempre com a 2ª quebra = Vendedor (Douglas 01/01/2027). O código da opção é lido da própria tela; se o Promax recusar, o relatório sai sem a quebra para não travar a atualização */
 function quebraVend(f,p){ const q=f.querySelector('select[name=quebra2],select[id=quebra2]'); const op=q&&[...q.options].find(o=>/^\s*vendedor\s*$/i.test(o.text)); let v=op?op.value:''; if(!v){ const h=f.ownerDocument.documentElement.outerHTML; const m=h.match(/['"]?(\d{1,3})['"]?\s*,\s*['"]\s*Vendedor\s*['"]/i)||h.match(/['"]\s*Vendedor\s*['"]\s*,\s*['"]?(\d{1,3})/i)||h.match(/value=["']?(\d{1,3})["']?[^>]*>\s*Vendedor\s*</i); v=m?m[1]:''; } if(!v) throw new Error('não achei a opção Vendedor na Quebra 2'); p.set('quebra2',v); p.set('quebra2Inicial','0'); p.set('quebra2Final','99999999'); }
 async function comVend(call,params,keep,run){ const quer=/^030237/.test(call)&&(params.notas==='NS'||params.__vend); const P=Object.assign({},params); delete P.__vend; if(!quer) return run(P,null);
  try{ const t=await run(P,quebraVend); if(!keep&&P.notas==='NS'&&!/vendedor/i.test(t.split(/\r?\n/)[0])) window.__ltVend=window.__ltVend||'a coluna Vendedor não veio no CSV: '+t.split(/\r?\n/)[0].slice(0,300); return t; }
  catch(e){ if(/nenhuma|não há|LOGIN/i.test(e.message)) throw e; window.__ltVend='erro com a quebra Vendedor: '+e.message; return run(P,null); } }
 async function gen(call,params,keep){ return comVend(call,params,keep,(P,qv)=>gen0(call,P,keep,qv)); }
 async function gen0(call,params,keep,qv){const F=await form(call);for(const k in params)F.p.set(k,params[k]);if(qv)qv(F.f,F.p);F.p.set('opcao','1');let t=await post(F.act,F.p);const al=(t.match(/<script>\s*alert\s*\(\s*'([^']{0,150})/)||[])[1];if(al)throw new Error(al);const ins=[...new DOMParser().parseFromString(t,'text/html').querySelectorAll('form input')];if(!ins.some(e=>e.name==='paginaatual'))throw new Error(/Nenhuma informa/i.test(t)?'Nenhuma informação':'relatório não gerado');const p2=new URLSearchParams(ins.map(e=>[e.name,e.value]));p2.set('opcao','88');p2.set('opcaorelat','3');t=await post(F.act,p2);const m=t.match(/\.\.\/tmp\/rels\/[^"']+\.csv\.inf/);if(!m)throw new Error('sem CSV');const b=await(await fetch(new URL(m[0],F.act),{credentials:'include'})).arrayBuffer();return compact(b,keep)}

 /* raio-X da tela: campos, botões e funções JS · vai para o LogTowerApp quando uma rotina falha (promax/dbg/…) */
 const labTxt=e=>{ let s=''; try{ if(e.id){ const l=e.ownerDocument.querySelector('label[for="'+e.id+'"]'); if(l) s+=l.textContent; } let n=e; for(let i=0;i<6&&s.trim().length<3;i++){ n=n.nextSibling||(n.parentNode&&n.parentNode.tagName!=='FORM'?n.parentNode.nextSibling:null); if(!n) break; if(n.nodeType===1&&(n.tagName==='INPUT'||(n.querySelector&&n.querySelector('input,select')))) break; s+=n.textContent||''; } }catch(x){} return s.replace(/\s+/g,' ').trim().slice(0,60); };
 function raioX(doc,extra){ try{ const L=[...doc.querySelectorAll('input,select,button,textarea,a[onclick],img[onclick],a[href^="javascript"]')].map(e=>[e.tagName,e.type||'',e.name||'',e.id||'',String(e.value||'').slice(0,40),e.checked?'✓':'',e.disabled?'desab.':'',e.tagName==='SELECT'?[...e.options].map(o=>(o.selected?'*':'')+o.value+'='+o.text.trim()).join('|').slice(0,400):'',(e.getAttribute('onclick')||e.getAttribute('href')||'').slice(0,200),labTxt(e)].join(' ¦ '));
   const js=[...doc.querySelectorAll('script')].map(x=>x.src?'':x.textContent).join('\n'); const fn=(js.match(/function\s+[\w.]+\s*\([^)]*\)\s*\{[\s\S]{0,600}/g)||[]).filter(x=>/csv|process|submit|opcao|gerar|consult|visualiz/i.test(x));
   return (extra?extra+'\n':'')+'URL/action: '+((doc.querySelector('form')||{}).action||'')+'\n'+L.join('\n')+'\n--- scripts ('+js.length+' chars):\n'+[...doc.querySelectorAll('script[src]')].map(x=>'SRC '+x.getAttribute('src')).join('\n')+'\n'+fn.join('\n\n').slice(0,30000)+'\n--- texto:\n'+String((doc.body&&(doc.body.innerText||doc.body.textContent))||'').replace(/\s+/g,' ').slice(0,3000); }catch(e){ return 'raio-X falhou: '+e.message; } }
 const comDbg=(e,txt)=>{ const x=e instanceof Error?e:new Error(String(e)); x.dbg=txt; return x; };
 /* tela de consulta (ex.: 03.03.12): abre num quadro escondido de verdade, clica Processar e depois Csv, como você faz na mão */
 async function consulta(call,prep){ const s=await sid(); const t=await abre(s,call); const dp=new DOMParser().parseFromString(t,'text/html'); const fr=[...dp.querySelectorAll('frame')].map(f=>f.getAttribute('src')); if(fr.length<2) throw new Error('rotina não abriu'); await get(fr[0]);
  document.getElementById('ltpFr2')?.remove(); const ifr=document.createElement('iframe'); ifr.id='ltpFr2'; ifr.style.cssText='position:fixed;left:-3000px;top:0;width:1400px;height:900px'; document.body.appendChild(ifr);
  const al=[]; let aberto=null; const guarda=()=>{ try{ const W=ifr.contentWindow; if(W.__ltg) return; W.__ltg=1; W.alert=m=>al.push(String(m)); W.confirm=()=>true; W.prompt=()=>null; W.open=u=>{ aberto=String(u); return null; }; }catch(e){} };
  const D=()=>ifr.contentDocument; const btn=re=>[...D().querySelectorAll('input[type=button],input[type=submit],button,a,img[onclick]')].find(e=>re.test((e.value||e.textContent||e.title||e.alt||'').trim()));
  try{ await new Promise((ok,ko)=>{ ifr.onload=ok; setTimeout(()=>ko(new Error('tela não carregou')),30000); ifr.src=new URL(fr[1],base).href; }); ifr.onload=()=>guarda(); guarda();
   if(prep) prep(D());
   const bp=btn(/^processar$/i); if(!bp) throw comDbg('não achei o botão Processar',raioX(D()));
   const n0=D().querySelectorAll('tr').length; bp.click();
   let pronto=false; for(let i=0;i<240;i++){ await espera(500); guarda(); if(al.length) throw comDbg('Promax: '+al[0],raioX(D())); const bc=btn(/^csv$/i); if(bc&&!bc.disabled&&D().querySelectorAll('tr').length>n0+2){ pronto=true; break; } }
   if(!pronto) throw comDbg('a consulta não terminou (2 min)',raioX(D()));
   await espera(800); guarda(); btn(/^csv$/i).click();
   for(let i=0;i<120&&!aberto&&!al.length;i++){ await espera(500); guarda(); const a=D().querySelector('a[href*=".csv"],a[href*="tmp/rels"]'); if(a){ aberto=a.getAttribute('href'); break; } }
   if(!aberto) throw comDbg(al[0]?'Promax: '+al[0]:'o Csv não abriu (tempo esgotado)',raioX(D()));
   return compact(await(await fetch(new URL(aberto,ifr.contentWindow.location.href),{credentials:'include'})).arrayBuffer());
  } finally{ ifr.remove(); } }
 /* 03.03.12: o Csv do Promax (GeraCsv → EnviarFormulario) copia os campos para o quadro escondido "bottom_rotina" (ocultoSubmit) e envia de lá · opcao 7, data 00/00/0000, Ambev/Metalfrio = S */
 async function mapas312(){ /* 03.03.12: o "Gera CSV" manda o formulário pelo quadro de baixo (bottom_rotina) com opcao 7; o arquivo sai em tmp/rels */
  const s=await sid(); const t0=await abre(s,'030312000000'); const frs=[...new DOMParser().parseFromString(t0,'text/html').querySelectorAll('frame')].map(f=>f.getAttribute('src')); if(frs.length<2) throw new Error('rotina não abriu');
  await get(frs[0]); const urlR=new URL(frs[1],base).href; const hR=await get(frs[1]); const DOC=new DOMParser().parseFromString(hR,'text/html'); const f=DOC.querySelector('form'); if(!f) throw new Error('tela da 03.03.12 sem formulário');
  const js=[...DOC.querySelectorAll('script')].map(x=>x.textContent).join('\n'); const bm=js.match(/bottom_rotina\.document\.location\.href\s*=\s*["']([^"']+)["']/); const urlB=bm?new URL(bm[1],urlR).href:(frs[2]?new URL(frs[2],base).href:null); if(!urlB) throw new Error('não achei o quadro de envio da 03.03.12');
  const hB=await get(urlB); const fb=new DOMParser().parseFromString(hB,'text/html').querySelector('form'); const p=new URLSearchParams(); if(fb) [...fb.querySelectorAll('input')].forEach(e=>e.name&&p.append(e.name,e.value||''));
  [...f.elements].forEach(e=>{ if(!e.name||e.type==='submit'||e.tagName==='BUTTON') return; let v=e.value||''; if(e.name==='dataEmissao') v='00/00/0000'; if(e.name==='idAmbev'||e.name==='idMetalfrio') v='S'; if(e.name==='opcao') v='7'; p.append(e.name,v); });
  const t=await post(urlB,p); const al=(t.match(/alert\s*\(\s*['"]([^'"]{0,150})/)||[])[1]; const m=t.match(/(?:\.\.\/)?tmp\/rels\/[^"'\s<>)]+/i); if(!m) throw new Error(al?'03.03.12: '+al:'o Csv não veio');
  const href=/^\.\./.test(m[0])?m[0]:'../'+m[0]; const csv=compact(await(await fetch(new URL(href,base),{credentials:'include'})).arrayBuffer()); if(!/mapa/i.test(csv.slice(0,300))) throw new Error('arquivo da 03.03.12 sem coluna Mapa'); return csv; }

 const br=d=>String(d.getDate()).padStart(2,'0')+'/'+String(d.getMonth()+1).padStart(2,'0')+'/'+d.getFullYear(); const iso=B.iso; const espera=ms=>new Promise(r=>setTimeout(r,ms));
 async function pcd(a,b){const s=await sid();const t=await abre(s,'031149020000');if(!/PH050158/.test(t))throw new Error('tela PH050158 não veio');
  window.__ltpAl=[];window.__ltpOpen=null;document.getElementById('ltpFr')?.remove();const fr=document.createElement('iframe');fr.id='ltpFr';fr.style.cssText='position:fixed;left:-3000px;top:0;width:1400px;height:900px';document.body.appendChild(fr);
  const guard='<base href="'+location.origin+'/pw/cgi-bin/"><script>window.alert=function(m){parent.__ltpAl.push(String(m))};window.confirm=function(m){parent.__ltpAl.push("C:"+m);return true};window.prompt=function(){return null};window.open=function(u){parent.__ltpOpen=String(u);return null};<\/script>';
  const D0=fr.contentDocument;D0.open();D0.write(t.replace(/<head[^>]*>/i,m=>m+guard));D0.close();
  try{let W,D;for(let i=0;i<30;i++){await espera(500);W=fr.contentWindow;D=W.document;if(D.getElementById('dataInicial')&&W.PH050158)break}
   if(!D.getElementById('dataInicial')||!W.PH050158)throw new Error('tela PH050158 não carregou');
   const set=(id,v)=>{const e=D.getElementById(id);if(e)e.value=v};const chk=(id,v)=>{const e=D.getElementById(id);if(e)e.checked=v};
   set('opClassificacao','0');chk('checkQlik',false);chk('checkRota',true);chk('checkAs',true);chk('checkTodasOper',true);chk('idRoteirizadoA',true);
   set('mapaInicial','0');set('mapaFinal','999999');set('dataInicial',br(a));set('dataFinal',br(b));set('roadInicial','0');set('roadFinal','99');set('cdTransportadoraInicial','0');set('cdTransportadoraFinal','999999');set('opArmazem','0');
   W.PH050158.gerarCSV();for(let i=0;i<180&&!window.__ltpOpen&&!window.__ltpAl.length;i++)await espera(500);
   if(!window.__ltpOpen)throw new Error(window.__ltpAl[0]||'sem CSV (tempo esgotado)');
   return compact(await(await fetch(new URL(window.__ltpOpen,base),{credentials:'include'})).arrayBuffer())} finally{fr.remove()}}
 /* data do PROMAX (topo do menu): no fim de semana ele já vira para segunda — relatórios e arquivos seguem a data do sistema, não a do computador */
 const dtPromax=(()=>{ const achou=[]; const olha=(w,n)=>{ if(n>4) return; try{ const t=(w.document.body&&w.document.body.innerText)||''; if(/Promax\s+\d|Plant[aã]o/i.test(t)){ const m=t.match(/(\d{2})\/(\d{2})\/(\d{4})/g); if(m) achou.push(...m); } for(let i=0;i<w.frames.length;i++) olha(w.frames[i],n+1); }catch(e){} }; olha(window.top,0);
   for(const x of achou){ const [d,mo,y]=x.split('/').map(Number); const dt=new Date(y,mo-1,d,12); const df=(dt-new Date())/864e5; if(df>-1.5&&df<3.5) return dt; } return null; })();
 const hoje=dtPromax||new Date(),ontem=new Date(hoje.getTime()-864e5),amanha=new Date(hoje.getTime()+864e5),ini=new Date(hoje.getFullYear(),hoje.getMonth(),1),fim=new Date(hoje.getFullYear(),hoje.getMonth()+1,0);
 const iniV=new Date(hoje.getFullYear(),hoje.getMonth()-(hoje.getDate()<=10?1:0),1);
 const K20=['Mapa','Fase','Placa','Frota Cadastro','Tipo Mapa','Emissao','DtOper','HrOper','Motorista','Conferente','Frota Mapa','Cx Carregadas','Usuario'];
 const P20=(a,b)=>({opcaoRel:'1',dataInicial:br(a),dataFinal:br(b),veiculoInicial:'0',veiculoFinal:'999',cdCampoInicial:'0',cdCampoFinal:'999999',rtInicialh:'00000000000000000000',rtFinalh:'99999999999999999999',filaimpressao:'1'});
 /* 03.03.10.13 (raio-X 15/12): Classificação Comercial (opcaoRel=1), Tipo Todos (opcaoRel2=T), Listar itens, data 01/01 até hoje (os campos vêm vazios), Comercial 0–9999, Cliente 0–99999, Grupo Perfil 05 - Segmentada, Visão Multi CDD Contábil */
 const trecho=(html,re,n)=>{ const out=[]; let m; const R=new RegExp(re.source,'gi'); while((m=R.exec(html))&&out.length<(n||6)) out.push(html.slice(Math.max(0,m.index-300),m.index+500).replace(/\s+/g,' ')); return out.join('\n…\n'); };
 async function consig(){ const R=await raw('030310130000'); const DOC=R.f.ownerDocument; const html=DOC.documentElement.outerHTML; const base0=new URLSearchParams();
  [...R.f.elements].forEach(e=>{ if(!e.name||e.type==='button'||e.type==='submit'||e.tagName==='BUTTON') return; if((e.type==='checkbox'||e.type==='radio')&&!e.checked) return; base0.set(e.name,e.value||''); });
  const fix={opcaoRel:'1',opcaoRel2:'T',idListarItens:'S',dataInicial:'01/01/'+hoje.getFullYear(),dataFinal:br(hoje),campo1Inicial:'0',campo1Final:'9999',clienteInicial:'0',clienteFinal:'99999',idVisaoMultiCdd:'C',idSelecaoMultiCdd:'T',opcao:'1'};
  const cc=[...html.matchAll(/CCmbgrupoPerfil\s*\(\s*['"]?([^,'"]*)['"]?\s*,\s*['"]([^'"]*)['"]/gi)].map(m=>[m[1].trim(),m[2].trim()]); const seg=cc.find(([,t])=>/segmentad/i.test(t));
  const sel=DOC.querySelector('select[name=grupoPerfil]'); const op=sel&&[...sel.options].find(o=>/segmentad/i.test(o.text)); const gps=seg?[seg[0]]:op?[op.value]:['5','05','99'];
  const VAR=[['padrão',{}]]; /* "Nenhuma informação" = não há consignação em aberto (tudo devolvido/faturado) · Douglas, 15/12 */
  const log=[]; let ult='';
  for(const gp of gps) for(const [vn,vx] of VAR){ const p=new URLSearchParams(base0); for(const k in fix) p.set(k,fix[k]); p.set('grupoPerfil',gp); for(const k in vx) p.set(k,vx[k]);
   let t=await post(R.act,p); const al=(t.match(/alert\s*\(\s*['"]([^'"]{0,150})/)||[])[1]; const ins=[...new DOMParser().parseFromString(t,'text/html').querySelectorAll('form input')];
   if(/Nenhuma informa/i.test(al||'')||(!al&&/Nenhuma informa/i.test(t))) return '\uFEFFSEM_CONSIGNACAO;'+br(hoje);
   if(al||!ins.some(e=>e.name==='paginaatual')){ ult=(al||(/Nenhuma informa/i.test(t)?'Nenhuma informação':'relatório não gerado'))+' (grupo perfil "'+p.get('grupoPerfil')+'")'; log.push('['+vn+'] '+ult+'\nENVIADO: '+[...p].map(([k,v])=>k+'='+v).join('&')+'\nRESPOSTA: '+t.replace(/\s+/g,' ').replace(/^.*?<BODY/i,'<BODY').slice(0,1500)); continue; }
   const p2=new URLSearchParams(ins.map(e=>[e.name,e.value])); p2.set('opcao','88'); p2.set('opcaorelat','3'); t=await post(R.act,p2); const m=t.match(/\.\.\/tmp\/rels\/[^"']+\.csv\.inf/); if(!m){ ult='sem CSV'; log.push('['+vn+'] sem CSV'); continue; }
   if(vn!=='padrão') localStorage.setItem('ltp_consig_var',vn);
   return compact(await(await fetch(new URL(m[0],R.act),{credentials:'include'})).arrayBuffer()); }
  throw comDbg(ult,raioX(DOC,'TENTATIVAS:\n'+log.join('\n\n')+'\nOPÇÕES achadas (CCmbgrupoPerfil): '+(cc.map(x=>x.join('=')).join(' | ')||'nenhuma')+'\n--- TRECHOS:\n'+trecho(html,/CCmbgrupoPerfil\(|Segmentad/,12))); }
 /* 03.02.37 completa (saídas e entradas) resumida por mapa: notas, cliente, situação e itens · só o período novo (3 dias de folga); a 1ª vez pega 25 dias */
 async function mpdNotas(){ const ult=localStorage.getItem('ltp_nf_ult'); let a=new Date(Date.now()-25*864e5); if(ult){ const u=new Date(ult+'T12:00:00'); u.setDate(u.getDate()-3); if(u>a) a=u; }
  const P=nt=>({quebra1:'14',quebra1Inicial:'0',quebra1Final:'9999',dataInicial:br(a),dataFinal:br(hoje),valorInicial:'0',valorFinal:'999999999',embalagemInicial:'0',embalagemFinal:'9999',mercadoriaInicial:'0',mercadoriaFinal:'9999999',statusNota:'E',itens:'S',notas:nt,visao:'E',idStTodos:'S',idVisaoMultiCdd:'G'});
  const M={}; let n=0, ok=0; const nz=x=>String(x||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/\s+/g,' ').trim(); const dt=x=>{ const m=String(x||'').match(/(\d{2})\/(\d{2})\/(\d{4})/); return m?m[3]+'-'+m[2]+'-'+m[1]:''; }; const num=x=>{ const t=String(x||'').trim().replace(/\./g,'').replace(',','.'); const v=parseFloat(t.replace(/-$/,'')); return isNaN(v)?0:(/-$/.test(t)?-v:v); };
  for(const [nt,tp] of [['NS','S'],['NE','E']]){ let t; try{ t=await gen('030237000000',P(nt)); }catch(e){ if(/nenhuma|não há/i.test(e.message)) continue; if(tp==='E') continue; throw e; } ok++;
   const L=t.replace(/^﻿/,'').split(/\r?\n/); const H=(L[0]||'').split(';').map(nz); const c=re=>H.findIndex(h=>re.test(h));
   const iM=c(/^mapa$/), iN=c(/^nota$/), iSe=c(/^serie$/), iS=c(/^status$/), iC=c(/^cliente$/), iNm=c(/^nome$/), iP=c(/^produto$/), iD=c(/^descri/), iU=c(/^unidade$/), iQ=c(/^qtde$/), iT=c(/^total$/), iE=c(/^emissao/), iO=c(/opera/);
   if(iM<0||iN<0) throw new Error('030237 sem as colunas Mapa/Nota');
   for(let k=1;k<L.length;k++){ const r=L[k].split(';'); const m=String(r[iM]||'').replace(/\D/g,'').replace(/^0+/,''), nf=String(r[iN]||'').replace(/\D/g,'').replace(/^0+/,''); if(!m||!nf) continue; n++;
    const mm=M[m]=M[m]||{}; const key=tp+nf; const o=mm[key]=mm[key]||{t:tp,nf,se:String(r[iSe]||'').trim(),st:String(r[iS]||'').trim(),cli:String(r[iC]||'').trim(),nome:String(r[iNm]||'').trim(),em:dt(r[iE]),op:iO>=0?String(r[iO]||'').trim():'',v:0,it:[]};
    const tot=num(r[iT]); o.v+=tot; if(iP>=0&&String(r[iP]||'').trim()) o.it.push([String(r[iP]).replace(/\D/g,''),String(r[iD]||'').trim(),String(r[iU]||'').trim(),num(r[iQ]),tot]); } }
  if(!ok) throw new Error('nenhuma nota no período'); localStorage.setItem('ltp_nf_ult',iso(hoje)); return JSON.stringify({de:iso(a),ate:iso(hoje),m:M,n}); }

 /* 030237 vasilhames (compra e venda): entradas com "Lista NFs de Compra" + saídas, com itens · só linhas de vasilhame · desde a última vez (3 dias de folga); a 1ª vez pega o mês */
 const VAS_RE=/^(GFA |GARRAFA|VASILH|CASCO)|GARRAFEIRA|CHAPATEX|PALETE(?!IRA)|\bPBR\b|BARRIL|CAIXA PLAST|CX PLAST|ENGRADADO/i;
 const VAS_K=['Operacao .','Dt. Operacao','Emissao','Nota','Serie','Status','Cliente','Nome','Produto','Unidade','Descrição','Qtde','Total'];
 async function genChk(call,params,chk,keep){ return comVend(call,params,keep,(P,qv)=>genChk0(call,P,chk,keep,qv)); }
 async function genChk0(call,params,chk,keep,qv){ const R=await raw(call); const p=new URLSearchParams(); const els=[...R.f.elements];
  els.forEach(e=>{ if(!e.name||e.type==='checkbox'||e.type==='radio'||e.type==='button'||e.type==='submit') return; p.set(e.name,e.value||''); }); for(const k in params) p.set(k,params[k]); if(qv) qv(R.f,p);
  const lab=e=>{ let s=''; if(e.id){ const l=R.f.ownerDocument.querySelector('label[for="'+e.id+'"]'); if(l) s+=l.textContent; } let n=e; for(let i=0;i<6&&s.trim().length<4;i++){ n=n.nextSibling||(n.parentNode&&n.parentNode!==R.f?n.parentNode.nextSibling:null); if(!n) break; if(n.nodeType===1&&(n.tagName==='INPUT'||(n.querySelector&&n.querySelector('input')))) break; s+=n.textContent||''; } return s; };
  let achou=0; els.filter(e=>e.type==='checkbox').forEach(e=>{ if(chk.some(re=>re.test(lab(e)))){ p.set(e.name,e.value||'S'); achou++; } });
  if(chk.length&&!achou) throw new Error('não achei a opção "'+chk[0].source+'" na tela');
  p.set('opcao','1'); let t=await post(R.act,p); const al=(t.match(/<script>\s*alert\s*\(\s*'([^']{0,150})/)||[])[1]; if(al) throw new Error(al);
  const ins=[...new DOMParser().parseFromString(t,'text/html').querySelectorAll('form input')]; if(!ins.some(e=>e.name==='paginaatual')) throw new Error(/Nenhuma informa/i.test(t)?'Nenhuma informação':'relatório não gerado');
  const p2=new URLSearchParams(ins.map(e=>[e.name,e.value])); p2.set('opcao','88'); p2.set('opcaorelat','3'); t=await post(R.act,p2); const m=t.match(/\.\.\/tmp\/rels\/[^"']+\.csv\.inf/); if(!m) throw new Error('sem CSV');
  return compact(await(await fetch(new URL(m[0],R.act),{credentials:'include'})).arrayBuffer(),keep); }
 async function vasNotas(){ const ult=localStorage.getItem('ltp_vas_ult'); const a=ult?new Date(new Date(ult+'T12:00:00').getTime()-3*864e5):new Date(hoje.getFullYear(),hoje.getMonth(),1);
  const P=nt=>({quebra1:'14',quebra1Inicial:'0',quebra1Final:'99999999',dataInicial:br(a),dataFinal:br(hoje),valorInicial:'0',valorFinal:'999999999',embalagemInicial:'0',embalagemFinal:'99999',mercadoriaInicial:'0',mercadoriaFinal:'9999999',statusNota:'E',itens:'S',notas:nt,visao:'E',idStTodos:'S',idVisaoMultiCdd:'G'});
  const out=['Dir;'+VAS_K.join(';')]; let ok=0, err='';
  for(const [nt,d,chk] of [['NE','E',[/NFs de Compra/i]],['NS','S',[]]]){ let t; try{ t=await genChk('030237000000',P(nt),chk,VAS_K); }catch(e){ if(/nenhuma|não há/i.test(e.message)){ ok++; continue; } err+=(d==='E'?' entradas: ':' saídas: ')+e.message; continue; } ok++;
   const L=t.replace(/^﻿/,'').split(/\r?\n/); const iD=L[0].split(';').findIndex(h=>/^Descri/i.test(h)); for(let k=1;k<L.length;k++){ const c=L[k].split(';'); if(VAS_RE.test(c[iD]||'')) out.push(d+';'+L[k]); } }
  if(!ok) throw new Error(err||'sem notas'); if(err) throw new Error(err); localStorage.setItem('ltp_vas_ult',iso(hoje)); return '﻿'+out.join('\r\n'); }
 /* Notas fora (HBNFE × Promax): 030237 notas de ENTRADA com "Lista NFs de Compra", só o cabeçalho com a chave · 1ª vez desde 01/10/2026, depois os últimos 45 dias */
 const NFO_K=['Operacao .','Dt. Operacao','Emissao','Nota','Serie','Status','Cliente','Nome','Total','Chave de Acesso NF-e'];
 async function nfEntradas(){ const ult=localStorage.getItem('ltp_nfo_ult'); let a=new Date(2026,9,1); if(ult){ const u=new Date(new Date(ult+'T12:00:00').getTime()-45*864e5); if(u>a) a=u; }
  const P={quebra1:'14',quebra1Inicial:'0',quebra1Final:'99999999',dataInicial:br(a),dataFinal:br(hoje),valorInicial:'0',valorFinal:'999999999',embalagemInicial:'0',embalagemFinal:'99999',mercadoriaInicial:'0',mercadoriaFinal:'9999999',statusNota:'E',itens:'N',notas:'NE',visao:'E',idStTodos:'S',idVisaoMultiCdd:'G'};
  const t=await genChk('030237000000',P,[/NFs de Compra/i],NFO_K); localStorage.setItem('ltp_nfo_ult',iso(hoje)); return t; }
 /* 03.18.05 Relatório de Reposição: classificação Todas, pendentes/aprovadas/reprovadas, NF emitida e pendente; data de reposição a partir de 01/01 (1ª vez) ou últimos 60 dias */
 async function trocas(){ const ult=localStorage.getItem('ltp_trc_ult'); let a=new Date(hoje.getFullYear(),0,1); if(ult){ const u=new Date(ult+'T12:00:00'); u.setDate(u.getDate()-60); a=u; } /* sem travar em 01/01: na virada do ano os últimos 60 dias incluem dezembro (aprovações de dez/26 não atualizavam — Douglas 02/01/2027) */
  const R=await raw('031805000000'); const p=new URLSearchParams(); const els=[...R.f.elements]; const dataRe=/^\d{2}\/\d{2}\/\d{4}$/; let nd=0; const lb=e=>((e.closest('td,tr,label')||e.parentElement||{}).textContent||'');
  els.forEach(e=>{ if(!e.name||e.type==='button'||e.type==='submit') return; if(e.type==='radio'&&!e.checked) return; let v=e.value||'';
   if(e.type==='checkbox'){ if(/hecto|qlik|z[eé] seller/i.test(lb(e))||/hecto|qlik|zeseller/i.test(e.name)) return; /* os rótulos sumiram da tela: filtra também pelo nome (idZeSeller marcado = só clientes Zé Seller = "Nenhuma informação") */ p.set(e.name,e.value||'S'); return; }
   if(e.tagName==='SELECT'){ const o=[...e.options].find(x=>/^\s*todas/i.test(x.text)); if(o) v=o.value; }
   else if(dataRe.test(v)&&nd++===0) v=br(a);
   p.set(e.name,v); });
  /* a tela passou a abrir com as datas e faixas vazias: preenche pelo nome */ if(!nd&&R.f.querySelector('[name=dtReposicaoInicial]')){ p.set('dtReposicaoInicial',br(a)); p.set('dtReposicaoFinal',br(hoje)); nd=1; }
  [['cdSolicitacaoInicial','0'],['cdSolicitacaoFinal','999999'],['cdClienteInicial','0'],['cdClienteFinal','99999999'],['nrNotaFiscalInicial','0'],['nrNotaFiscalFinal','999999999']].forEach(([k,v])=>{ if(R.f.querySelector('[name='+k+']')&&!p.get(k)) p.set(k,v); });
  if(!nd) throw new Error('não achei o campo Data de Reposição');
  p.set('opcao','1'); let t=await post(R.act,p); const al=(t.match(/<script>\s*alert\s*\(\s*'([^']{0,150})/)||[])[1]; if(al) throw new Error(al);
  const ins=[...new DOMParser().parseFromString(t,'text/html').querySelectorAll('form input')]; if(!ins.some(e=>e.name==='paginaatual')) throw new Error(/Nenhuma informa/i.test(t)?'Nenhuma informação':'relatório não gerado');
  const p2=new URLSearchParams(ins.map(e=>[e.name,e.value])); p2.set('opcao','88'); p2.set('opcaorelat','3'); t=await post(R.act,p2); const m=t.match(/\.\.\/tmp\/rels\/[^"']+\.csv\.inf/); if(!m) throw new Error('sem CSV');
  const out=compact(await(await fetch(new URL(m[0],R.act),{credentials:'include'})).arrayBuffer(),['Código Cliente','Nome Cliente','Solicitação Reposição','Tipo Solicitação','Data Solicitação','Hora','Status Solicitação','Data Ação','Usuario Ação','Mapa Reposição','Nota Fiscal/Serie','Status NF','Produto','Descrição Produto','Quantidade','U.M.','Valor','Justificativa','Mapa Origem','NF Origem','Placa','Nome Motorista','Nome Ajudante - Entrega','Sistema Origem','Opção de Reposição','Observação']);
  localStorage.setItem('ltp_trc_ult',iso(hoje)); return out; }
 /* 15.05.04 (OBZ oficial): a tela só funciona em modo Internet Explorer (usa document.parentWindow para carregar NBZ e Pacote), por isso não entra no favorito. O arquivo é importado em OBZ Armazém. */
 const JOBS=[
  ['03.11.20','kpmpd','promax_031120_'+iso(hoje)+'.csv',()=>gen('031120000000',P20(ini,fim),K20)],
  ...(hoje.getDate()<=3?[['03.11.20 mês anterior','kpmpd','promax_031120_ant_'+iso(new Date(hoje.getFullYear(),hoje.getMonth()-1,1)).slice(0,7)+'.csv',()=>gen('031120000000',P20(new Date(hoje.getFullYear(),hoje.getMonth()-1,1),new Date(hoje.getFullYear(),hoje.getMonth(),0)),K20)]]:[]),
  ['03.03.10.13 Consignação','consig','promax_03031013_'+iso(hoje)+'.csv',()=>consig()],
  ['03.02.37 Notas dos mapas','mpdnf','promax_030237_mapas_'+iso(hoje)+'.json',()=>mpdNotas()],
  ['030237 Notas de entrada (notas fora)','nfora','promax_030237_entradas_'+iso(hoje)+'.csv',()=>nfEntradas()],
  ['030237 Vasilhames (compra e venda)','vas','promax_030237_vasilhames_'+iso(hoje)+'.csv',()=>vasNotas()],
  ['03.18.05 Trocas e reposições','trc','promax_031805_'+iso(hoje)+'.csv',()=>trocas()],
  ['03.03.12 Mapas (situação)','mapas','promax_030312_'+iso(hoje)+'.csv',()=>mapas312()],
  ['03.11.49.02','kpmpd','promax_031149_'+iso(hoje)+'.csv',()=>pcd(ini,amanha)],
  ['02.05.02','stock','promax_020502_'+iso(hoje)+'.csv',()=>gen('020502000000',{opcaoRel:'1',idListarProdutos:'S',tpData:'E',periodoInicial:br(hoje),periodoFinal:br(hoje),cdMercadoriaInicial:'0',cdMercadoriaFinal:'9999999',cdArmazemInicial:'0',cdArmazemFinal:'99',cdDepositoInicial:'1',cdDepositoFinal:'1'})],
  ['02.05.02 todos os depósitos','ce','promax_020502_todos_'+iso(hoje)+'.csv',()=>gen('020502000000',{opcaoRel:'1',idListarProdutos:'S',idListarVasGarraf:'S',tpData:'E',periodoInicial:br(hoje),periodoFinal:br(hoje),cdMercadoriaInicial:'0',cdMercadoriaFinal:'9999999',cdArmazemInicial:'0',cdArmazemFinal:'99',cdDepositoInicial:'0',cdDepositoFinal:'99'},['Armazem','Deposito','Produto','Descricao','Unidade','Saldo Atual','Transito','Disponivel','Valorizacao','Tipo','Fator','Custo Médio','Inventario'])],
  ['02.05.01','mov','promax_020501_'+iso(hoje)+'.csv',()=>gen('020501000000',{opcaoRel:'1',periodoInicial:br(ontem),periodoFinal:br(hoje),cdArmazemInicial:'0',cdArmazemFinal:'99',cdDepositoInicial:'0',cdDepositoFinal:'99',cdProdutoInicial:'0',cdProdutoFinal:'9999999',cdFornecedorInicial:'0',cdFornecedorFinal:'9999999',cdOperacaoInicial:'0',cdOperacaoFinal:'999',tpMovimentoInicial:'0',tpMovimentoFinal:'999',cdMapaInicial:'0',cdMapaFinal:'999999',cdUsuario:'',idMovtacaoAutDia:'S',tpData:'E'})],
  ['03.05.26 (vales)','vales','promax_030526_'+iso(hoje)+'.csv',()=>gen('030526000000',{opcaoRel:'4',dataInicial:br(iniV),dataFinal:br(hoje),nrCaixaInicial:'0',nrCaixaFinal:'99999999',campo1Inicial:'0',campo1Final:'99999999'})],
  ['03.07.13 (vales)','vales','promax_030713_'+iso(hoje)+'.csv',()=>gen('030713000000',{dtInicial:br(iniV),dtFinal:br(hoje),cdMapaInicial:'0',cdMapaFinal:'999999',cdItemInicial:'0',cdItemFinal:'9999999',cdUsuarioInicial:'',cdUsuarioFinal:'ZZZZZZZZZZ'})],
  ['12.06.01 (vales)','vales','promax_120601_'+iso(hoje)+'.csv',()=>gen('120601000000',{opcaoRel:'06',iniFilial:'0',fimFilial:'999',iniCliente:'0',fimCliente:'99999999',iniVencimento:'01/01/2000',fimVencimento:'31/12/2099',iniEmissao:'01/01/2000',fimEmissao:br(hoje),iniLiberacao:'01/01/2000',fimLiberacao:'31/12/2099',iniVendedor:'0',fimVendedor:'99999',iniPortador:'0',fimPortador:'999',iniEspecie:'31',fimEspecie:'31',iniVinculo:'0',fimVinculo:'999',iniSegmento:'0',fimSegmento:'999',iniValor:'0',fimValor:'999999999',iniCGC:'',fimCGC:'ZZZZZZZZZZZZ99',iniArea:'0',fimArea:'999',iniEmpCobranca:'0',fimEmpCobranca:'999',titulo:'T',tituloPdd:'P',idNotasTitAtu:'S',idNotasTitNaoAtu:'S',idTituloRefugo:'S',idData:'F',idNome:'R'})],
  ['030237 vales (op. 917/918)','vales','promax_030237_vales_'+iso(hoje)+'.csv',async()=>{ /* devolução/cancelamento dos vales: mês anterior até hoje */
    try{ return await gen('030237000000',{quebra1:'14',quebra1Inicial:'917',quebra1Final:'918',dataInicial:br(new Date(hoje.getFullYear(),hoje.getMonth()-1,1)),dataFinal:br(hoje),valorInicial:'0',valorFinal:'999999999',embalagemInicial:'0',embalagemFinal:'9999',mercadoriaInicial:'0',mercadoriaFinal:'9999999',statusNota:'E',itens:'S',notas:'NS',visao:'E',idStTodos:'S',idVisaoMultiCdd:'G'}); }
    catch(e){ if(/não há notas|nenhuma informa/i.test(e.message)) throw new Error('nenhuma nota 917/918 no período'); throw e; } }],
  ['030237 Carta de Saldo (op. 9)','cs','promax_030237_'+iso(hoje)+'.csv',async()=>{ /* só o que é novo: desde a última vez que o botão baixou (3 dias de folga); a 1ª vez pega desde o mês anterior */
    const ult=localStorage.getItem('ltp_cs_ult'); const ini=ult?new Date(new Date(ult+'T12:00:00').getTime()-3*864e5):new Date(hoje.getFullYear(),hoje.getMonth()-1,1);
    const t=await gen('030237000000',{quebra1:'14',quebra1Inicial:'9',quebra1Final:'9',dataInicial:br(ini),dataFinal:br(hoje),valorInicial:'0',valorFinal:'999999999',embalagemInicial:'0',embalagemFinal:'9999',mercadoriaInicial:'0',mercadoriaFinal:'9999999',statusNota:'E',itens:'S',notas:'NS',visao:'E',idStTodos:'S',idVisaoMultiCdd:'G'});
    localStorage.setItem('ltp_cs_ult',iso(hoje)); return t; }],
  /* Pacote prejuízo e WQI: baixas 108 e 102 (saídas) e 351 (entradas de inventário), por vendedor · 1ª vez desde 01/10/2026 (108) e 01/01/2027 (102 e 351), depois os últimos 10 dias */
  ...[['030237 Quebras (op. 108)','qb','108','NS','quebras',new Date(2026,9,1)],['030237 Consumo interno (op. 102)','pj','102','NS','consumo',new Date(2027,0,1)],['030237 Inventário entrada (op. 351)','pj','351','NE','inventario',new Date(2027,0,1)]].map(([nome,q,op,nt,arq,d0])=>[nome,q,'promax_030237_'+arq+'_'+iso(hoje)+'.csv',async()=>{
    const K='ltp_pj_'+op; const ult=localStorage.getItem(K); const ini=ult?new Date(new Date(ult+'T12:00:00').getTime()-10*864e5):d0; let t;
    try{ t=await gen('030237000000',{__vend:1,quebra1:'14',quebra1Inicial:op,quebra1Final:op,dataInicial:br(ini),dataFinal:br(hoje),valorInicial:'0',valorFinal:'999999999',embalagemInicial:'0',embalagemFinal:'9999',mercadoriaInicial:'0',mercadoriaFinal:'9999999',statusNota:'E',itens:'S',notas:nt,visao:'E',idStTodos:'S',idVisaoMultiCdd:'G'}); }
    catch(e){ if(!/nenhuma|não há/i.test(e.message)) throw e; t='\uFEFFOperacao .;Nota;Status;Qtde'; } /* sem baixa no período não é erro */
    localStorage.setItem(K,iso(hoje)); return t; }])];
 try{ await sid(); }catch(e){ B.msg('⚠ O Promax não aceitou a sessão desta aba ('+(window.__ltCands||0)+' sessão(ões) encontrada(s), '+window.frames.length+' quadros). Se você já está logado: abra qualquer rotina no menu do Promax, volte à tela inicial e clique de novo no favorito.','#ef4444'); return; }
 const files=[], lin=[];
 for(let i=0;i<JOBS.length;i++){ const [nome,q,fn,run]=JOBS[i]; B.msg(`Gerando relatórios do Promax… (${i+1}/${JOBS.length})\n${lin.join('\n')}\n⏳ ${nome}`);
  try{ const text=await run(); files.push({q,name:fn,text}); lin.push(`✓ ${nome}: ${(text.split('\n').length-1).toLocaleString('pt-BR')} linhas`); }catch(e){ lin.push(`✕ ${nome}: ${e.message}`); if(e.dbg) files.push({q:'dbg',name:nome.replace(/[^\w.]+/g,'_'),text:'['+new Date().toISOString()+'] '+nome+' · erro: '+e.message+'\n'+e.dbg}); } }
 if(window.__ltVend){ lin.push('✕ Quebra por vendedor: '+window.__ltVend.slice(0,120)); let x=''; try{ const Rv=await raw('030237000000'); x=raioX(Rv.f.ownerDocument); }catch(e){} files.push({q:'dbg',name:'030237_quebra_vendedor',text:'['+new Date().toISOString()+'] '+window.__ltVend+'\n'+x}); window.__ltVend=''; }
 if(!files.some(f=>f.q!=='dbg')){ B.msg('⚠ Nenhum relatório foi gerado:\n'+lin.join('\n'),'#ef4444'); return; }
 await B.enviar('promax',files,'Promax:\n'+lin.join('\n')); })();
