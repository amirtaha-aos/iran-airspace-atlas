window.ATLAS_WEB=true;document.documentElement.classList.add('atlas-starting');
function atlasLoadMessage(message){const el=document.getElementById('bootStatus');if(!el||window.ATLAS_READY)return;el.textContent=message;const retry=document.createElement('button');retry.textContent='تلاش دوباره';retry.onclick=()=>location.reload();el.appendChild(retry)}
window.addEventListener('error',e=>{if(e.target?.tagName==='SCRIPT')atlasLoadMessage('بارگیری یکی از فایل‌های سایت انجام نشد. اتصال را بررسی کنید.')},true);
window.addEventListener('load',()=>{if(window.ATLAS_READY)document.documentElement.classList.remove('atlas-starting')});
setTimeout(()=>{if(!window.ATLAS_READY)atlasLoadMessage('بارگیری داده‌ها بیش از معمول طول کشیده است. معرفی سایت در دسترس است.')},15000);
