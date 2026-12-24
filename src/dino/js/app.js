const APP={boot(){VO.load();SV.load();const h=decodeURIComponent(location.hash.slice(1)).split(',');UI.fast=h.includes('fast');LESSON.run(/^\d/.test(h[0])?+h[0]:h[0]||2,+h[1]||1);},isle(id){location.hash='';UI.open('x',r=>r.innerHTML='<h1>'+id+'</h1>');},back(){APP.isle(0);},freed(id){APP.isle(id);}};
addEventListener('unhandledrejection',e=>{if(e.reason===GONE)e.preventDefault();});
