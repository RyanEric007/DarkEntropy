// Run the portrait scan only while it is on screen.
const portrait = document.querySelector('figure');
if ('IntersectionObserver' in window) {
  new IntersectionObserver(([entry]) => {
    portrait.classList.toggle('sleep', !entry.isIntersecting);
  }).observe(portrait);
}

(() => {
  const images = [...portrait.querySelectorAll('img')];
  const screen = document.createElement('canvas');
  const size = 512;
  screen.width = screen.height = size;
  screen.className = 'crt';
  screen.setAttribute('aria-hidden','true');
  portrait.append(screen);
  const ctx = screen.getContext('2d');
  if (!ctx) return;
  const noise = document.createElement('canvas');
  noise.width = noise.height = 256;
  const nc = noise.getContext('2d'), grain = nc.createImageData(256,256);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let next = 1;
  const random = Math.random;
  function paused() {
    return document.hidden || reduced.matches || document.documentElement.classList.contains('off')
      || portrait.classList.contains('sleep') || document.querySelector('dialog[open]');
  }
  function swap() {
    if (paused() || !images[next].naturalWidth || !images[0].naturalWidth) return schedule();
    const target = next;
    next = 3 - next;
    const start = performance.now();
    function render(now) {
      const t = (now - start) / 1000;
      ctx.clearRect(0,0,size,size);
      if (paused() || t >= 1.65) return schedule();
      // A drifting synchronization fault leads and trails the clean portrait.
      const phase = Math.min(t,1.65-t);
      const strength = Math.max(0,1-Math.abs(phase-.245)/.245);
      const mix = Math.min(1,Math.max(0,(phase-.17)/.16));
      const image = images[target];
      const crop = (image.naturalHeight-image.naturalWidth)*.36;
      ctx.globalAlpha = mix;
      ctx.filter = target===2 ? 'grayscale(100%) brightness(80%)' : 'none';
      ctx.drawImage(image,0,crop,image.naturalWidth,image.naturalWidth,0,0,size,size);
      ctx.filter = 'none';
      if (strength>0) {
        ctx.globalAlpha = 1;
        for (let y=0;y<size;) {
          const h = Math.min(size-y, 2+Math.floor(random()*26));
          const dx = strength*((random()-.5)*58+13*Math.sin(y*.041+now*.017));
          ctx.drawImage(images[0],0,y*2,1024,h*2,dx,y,size,h);
          if (mix>0) {
            ctx.globalAlpha = mix;
            ctx.filter = target===2 ? 'grayscale(100%) brightness(80%)' : 'none';
            ctx.drawImage(image,0,crop+y*2,1024,h*2,dx,y,size,h);
            ctx.filter = 'none';
            ctx.globalAlpha = 1;
          }
          y += h;
        }
        for(let i=0;i<grain.data.length;i+=4){
          const v = random()*235;
          grain.data[i]=v*.8; grain.data[i+1]=v; grain.data[i+2]=v+14; grain.data[i+3]=255;
        }
        nc.putImageData(grain,0,0);
        ctx.globalAlpha = .45*strength;
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(noise,0,0,size,size);
        ctx.imageSmoothingEnabled = true;
        const bar = (phase/.49)*size;
        ctx.globalAlpha = .72*strength;
        ctx.drawImage(noise,0,0,256,12,0,bar,size,19);
        ctx.fillStyle = '#63e6ed';
        ctx.fillRect(0,bar,size,2);
        ctx.fillStyle = '#e875a2';
        ctx.fillRect(0,bar+22,size,1);
      }
      ctx.globalAlpha = 1;
      requestAnimationFrame(render);
    }
    requestAnimationFrame(render);
  }
  function schedule(){setTimeout(swap,7500+random()*10000)}
  schedule();
})();
