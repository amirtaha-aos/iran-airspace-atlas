window.ATLAS_WEB=true;document.documentElement.classList.add('atlas-starting');
function atlasLoadMessage(message){const el=document.getElementById('bootStatus');if(!el||window.ATLAS_READY)return;el.textContent=message;const retry=document.createElement('button');retry.textContent='Try again';retry.onclick=()=>location.reload();el.appendChild(retry)}
window.addEventListener('error',e=>{if(e.target?.tagName==='SCRIPT')atlasLoadMessage('A site file could not be loaded. Please check your connection.')},true);
window.addEventListener('load',()=>{if(window.ATLAS_READY)document.documentElement.classList.remove('atlas-starting')});
setTimeout(()=>{if(!window.ATLAS_READY)atlasLoadMessage('Loading is taking longer than usual. The introduction is available.')},15000);
