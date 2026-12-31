(() => {
  const canvas = document.querySelector('#net'), ctx = canvas.getContext('2d');
  if (!ctx) return;
  let points=[], x=-500, y=-500, timer;
  function reset(){
    canvas.width=innerWidth; canvas.height=innerHeight;
    points=Array.from({length:innerWidth<700?18:56},(_,i)=>({
      x:i%2?Math.random()*innerWidth*.23:innerWidth*(1-Math.random()*.23),
      y:Math.random()*innerHeight, speed:.12+Math.random()*.28, hex:i%7===0
    }));
  }
  function frame(){
    ctx.clearRect(0,0,canvas.width,canvas.height);
    const targets = [...points, {x,y}];
    for (const a of points){
      a.y-=a.speed;
      if(a.y<0) a.y=canvas.height;
      ctx.fillStyle='#63ebdf88';
      if(a.hex) ctx.fillText(Math.floor(a.x).toString(16).slice(-2),a.x,a.y);
      else ctx.fillRect(a.x,a.y,2,2);
      for (const b of targets){
        if (b.x<=a.x && b.x!==x) continue;
        const distance=Math.hypot(a.x-b.x,a.y-b.y);
        if (distance>124) continue;
        ctx.strokeStyle='rgba(88,227,255,'+((1-distance/124)*(b.x===x ? .7 : .23))+')';
        ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();
      }
    }
  }
  function sync(){
    clearInterval(timer);ctx.clearRect(0,0,canvas.width,canvas.height);
    if(!document.hidden && !document.querySelector('dialog[open]') && !document.documentElement.classList.contains('off'))
      timer=setInterval(frame,innerWidth<700?80:50);
  }
  addEventListener('resize',reset);
  addEventListener('pointermove',e=>{x=e.clientX;y=e.clientY});
  document.addEventListener('visibilitychange',sync);
  new MutationObserver(sync).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
  const terminal = document.getElementById('terminal');
  if (terminal) new MutationObserver(sync).observe(terminal,{attributes:true,attributeFilter:['open']});
  reset();sync();
})();
