/* LogTower · botões de atualização: parte comum (roda dentro do Promax/Atlas, chamado pelo favorito) */
window.LTB=window.LTB||(()=>{const LT='https://smart-warehouse-temar.vercel.app';
 let box=document.getElementById('ltbBox'); if(!box){box=document.createElement('div');box.id='ltbBox';box.style.cssText='position:fixed;right:16px;bottom:16px;z-index:2147483647;max-width:380px;background:#0f1b2d;color:#e6edf7;border:1px solid #3b82f6;border-radius:12px;padding:12px 14px;font:13px/1.45 system-ui,Segoe UI,Arial;box-shadow:0 8px 30px rgba(0,0,0,.45);white-space:pre-line';document.body.appendChild(box);}
 const msg=(t,cor)=>{box.style.borderColor=cor||'#3b82f6';box.innerHTML='<b style="color:#60a5fa">LogTower</b> <span style="float:right;cursor:pointer;opacity:.7" onclick="this.parentNode.remove()">✕</span>\n'+t;};
 async function enviar(src,files,resumo){ const w=window.__ltw&&!window.__ltw.closed?window.__ltw:window.open(LT+'/#carga','lt_bt'); if(!w){msg('⚠ O Chrome bloqueou a janela do LogTower. Permita pop-ups deste site e clique de novo.','#ef4444');return;}
  msg(resumo+'\n\nEnviando para o LogTower… (deixe a aba do LogTower abrir e logar)');
  let ok=false; const onm=e=>{ if(e.origin!==LT||!e.data) return; if(e.data.lt==='pong'){ if(e.data.erro){ msg('⚠ '+e.data.erro,'#ef4444'); ok='erro'; return; } if(!ok){ ok=true; w.postMessage({lt:'bt',src,files,resumo},LT);} } if(e.data.lt==='done'){ window.removeEventListener('message',onm); msg((e.data.ok?'✓ ':'⚠ ')+e.data.msg,e.data.ok?'#22c55e':'#f59e0b'); } };
  window.addEventListener('message',onm); for(let i=0;i<90&&!ok;i++){ try{ w.postMessage({lt:'ping'},LT);}catch(e){} await new Promise(r=>setTimeout(r,1000)); } if(!ok) msg('⚠ O LogTower não respondeu. Abra o LogTower, faça login e clique de novo.','#ef4444'); }
 const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
 return {msg,enviar,iso,LT};})();
