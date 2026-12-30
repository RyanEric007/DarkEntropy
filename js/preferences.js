const root=document.documentElement,reduce=matchMedia('(prefers-reduced-motion: reduce)');
let saved=null;
try{saved=localStorage.getItem('darkentropy-motion')}catch{}
function apply(off){
root.classList.toggle('off',off);
const btn=document.getElementById('fx');
if(btn){btn.hidden=false;btn.textContent=off?'▶ Enable FX':'Ⅱ Pause FX';btn.title=off?'Enable animation':'Pause animation'}
}
apply(saved===null?reduce.matches:saved==='off');
document.addEventListener('DOMContentLoaded',()=>{
apply(root.classList.contains('off'));
document.getElementById('fx').onclick=()=>{
const off=!root.classList.contains('off');apply(off);
try{localStorage.setItem('darkentropy-motion',off?'off':'on')}catch{}
};
reduce.addEventListener('change',e=>apply(e.matches));
});
