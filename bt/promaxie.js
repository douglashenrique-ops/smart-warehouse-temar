/* Botão "Promax no Chrome": as telas do Promax usam funções em VBScript (funcoes.vbs), que só existem no Internet Explorer.
   Este script recria essas funções em JavaScript em todas as telas abertas a partir desta aba (quadros e janelas da rotina). Não envia nada a lugar nenhum. */
(function(){
 if(!/promaxcloud\.com\.br/.test(location.host)){ alert('Use este favorito com o Promax aberto.'); return; }
 const SHIM=function(W){
  if(W.__ltVB) return; W.__ltVB=1;
  /* document.parentWindow é do IE (no Chrome é document.defaultView): o Promax usa para achar o quadro que envia o formulário */
  try{ const DP=W.Document&&W.Document.prototype; if(DP&&!('parentWindow' in DP)) Object.defineProperty(DP,'parentWindow',{get(){ return this.defaultView; },configurable:true}); }catch(e){}
  const isA=c=>/^[A-Za-z]$/.test(c), isN=c=>/^[0-9]$/.test(c);
  const undo=s=>String(s).toUpperCase().replace(/9/g,' ').replace(/A/g,' ').replace(/X/g,' ');
  const lixo=(str,cM,xM)=>{ str=String(str==null?'':str); let cR=String(xM||''); const cE=undo(cM);
    for(let i=0;i<cM.length;i++){ if(cM[i]==='#'&&cR[0]===str[i]){ str=str.slice(0,i)+' '+str.slice(i+1); cR=cR.slice(1); } }
    for(let i=0;i<cE.length;i++) str=str.split(cE[i]).join(''); return str; };
  W.IsAlpha=isA; W.UndoKeyChars=undo; W.RemoveLixo=lixo;
  W.VB_FormataCampo=function(v,cM,xM){ cM=String(cM||''); xM=String(xM||''); let p=lixo(v,cM,xM), r='';
    for(let i=0;i<cM.length;i++){ if(!p.length) break; const m=cM[i].toUpperCase();
      if(m!=='A'&&m!=='X'&&m!=='9'&&m!=='#'){ r+=cM[i]; continue; }
      let b=p[0]; if(!isA(b)&&!isN(b)) b='';
      if(m==='A'&&isA(b)) r+=b; if(m==='9'&&isN(b)) r+=b; if(m==='X'&&(isN(b)||isA(b))) r+=b;
      if(m==='#'){ r+=xM[0]||''; xM=xM.slice(1); } else p=p.slice(1); }
    return r; };
  W.VB_Mensagem=function(msg,o,t){ o=(+o||0)&7; msg=String(msg==null?'':msg); if(o===0) { W.alert(msg); return 1; } if(o===1) return W.confirm(msg)?1:2; if(o===4||o===3) return W.confirm(msg)?6:7; if(o===5) return W.confirm(msg)?4:2; W.alert(msg); return 1; };
  W.VB_Chr=v=>String.fromCharCode(+v);
  W.VB_Replace=(s,a,b)=>String(s==null?'':s).split(String(a)).join(String(b==null?'':b));
  W.VB_Round=(v,d)=>{ const f=Math.pow(10,+d||0); return Math.round((+String(v).replace(',','.')||0)*f)/f; };
  const pd=s=>{ const m=String(s||'').match(/(\d{1,2})\/(\d{1,2})\/(\d{2,4})/); if(!m) return null; let y=+m[3]; if(y<100) y+=2000; return new Date(y,+m[2]-1,+m[1],12); };
  const fd=d=>String(d.getDate()).padStart(2,'0')+'/'+String(d.getMonth()+1).padStart(2,'0')+'/'+d.getFullYear();
  W.VB_DateDiff=(a,b)=>{ const x=pd(a), y=pd(b); return x&&y?Math.round((y-x)/864e5):0; };
  W.VB_DateAdd=(q,s,p)=>{ const d=pd(s); if(!d) return ''; q=+q||0; p=String(p||'d').toLowerCase(); if(p==='m') d.setMonth(d.getMonth()+q); else if(p==='yyyy') d.setFullYear(d.getFullYear()+q); else if(p==='ww') d.setDate(d.getDate()+7*q); else d.setDate(d.getDate()+q); return fd(d); };
  W.VB_ValidaCNPJ=v=>{ v=String(v||'').replace(/\D/g,''); if(v.length!==14) return false; const c=(n)=>{ const w=n===12?[5,4,3,2,9,8,7,6,5,4,3,2]:[6,5,4,3,2,9,8,7,6,5,4,3,2]; let s=0; for(let i=0;i<n;i++) s+=+v[i]*w[i]; const r=s%11; return r<2?0:11-r; }; return c(12)===+v[12]&&c(13)===+v[13]; };
  if(typeof W.getNewSessionID!=='function') W.getNewSessionID=()=>Math.random().toString(36).slice(2,12);
 };
 const janelas=window.__ltJan||(window.__ltJan=[window]); /* lista guardada na aba: clicar de novo no favorito continua cobrindo as rotinas já abertas */
 const cobre=(w,n)=>{ if(n>6||!w) return; try{ if(w.closed) return; const d=w.document; if(d&&/promaxcloud/.test(w.location.host)){ SHIM(w); /* no IE (modo antigo) <button> sem type é botão comum; no Chrome vira 'submit' e manda o formulário duas vezes ("Opção inválida") */ d.querySelectorAll('button:not([type])').forEach(b=>{ b.type='button'; }); /* a tela da rotina, ao carregar, aponta o quadro de baixo (bottom_rotina) para o envio; isso usa parentWindow e falha antes da correção.
    Refaz SÓ esse passo, e só se o quadro de baixo ainda não estiver pronto (refazer outros scripts duplicaria as linhas da lista) */
    if(!d.__ltRerun&&d.readyState!=='loading'&&w.name==='rotina'){ d.__ltRerun=1; try{ const bt=w.parent&&w.parent.frames['bottom_rotina']; const pronto=bt&&bt.document&&bt.document.querySelector('#ocultoSubmit,[name=ocultoSubmit]');
      if(!pronto) d.querySelectorAll('script:not([src])').forEach(sc=>{ const t=sc.text||''; if(/bottom_rotina\.document\.location\.href\s*=/.test(t)&&t.length<600&&!/AdicionaLinha|innerHTML|\.write\(/.test(t)){ try{ w.eval(t); }catch(e){} } }); }catch(e){} }
    if(w.__ltOpen!==3){ w.__ltOpen=3; /* versão nova sempre reembrulha (versões antigas guardavam as janelas em outra lista) */ const o=w.open; w.open=function(){ const x=o.apply(w,arguments); if(x) (window.__ltJan||janelas).push(x); return x; }; } }
   for(let i=0;i<w.frames.length;i++) cobre(w.frames[i],n+1); }catch(e){} };
 if(window.__ltVBtimer) clearInterval(window.__ltVBtimer);
 window.__ltVBtimer=setInterval(()=>{ for(const j of window.__ltJan) cobre(j,0); },700); for(const j of window.__ltJan) cobre(j,0);
 /* a tela do menu é um frameset: o aviso vai no quadro que tem conteúdo (o maior) */
 let alvo=null, area=0; const acha=(w,n)=>{ if(n>4) return; try{ const b=w.document.body; if(b&&b.tagName==='BODY'){ const a=(w.innerWidth||0)*(w.innerHeight||0); if(a>area){ area=a; alvo=w; } } for(let i=0;i<w.frames.length;i++) acha(w.frames[i],n+1); }catch(e){} }; acha(window,0);
 if(!alvo){ alert('✓ Promax no Chrome ativado nesta aba (vale para as rotinas abertas daqui)'); }
 else { const D=alvo.document, t=D.createElement('div'); t.textContent='✓ Promax no Chrome ativado nesta aba (vale para as rotinas abertas daqui)'; t.style.cssText='position:fixed;right:12px;bottom:12px;z-index:2147483647;background:#14532d;color:#fff;padding:12px 16px;border-radius:10px;font:bold 14px Arial;box-shadow:0 4px 18px rgba(0,0,0,.4)'; D.body.appendChild(t); setTimeout(()=>t.remove(),6000); }
})();
