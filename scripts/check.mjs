import {launch} from './browser.mjs';
import {data} from './data.mjs';
import {readFileSync,existsSync} from 'node:fs';
import {resolve,sep} from 'node:path';
import assert from 'node:assert/strict';

const browser=await launch();
const base='https://portfolio.test/';
const failures=[];
const directory=resolve('dist')+sep;
try {
  const page=await browser.newPage({reducedMotion:'reduce'});
  page.setDefaultTimeout(3500);
  await page.route('**/*',async route=>{
    const url=new URL(route.request().url());
    const path=resolve('dist','.'+decodeURIComponent(url.pathname));
    if(url.origin!==new URL(base).origin || !path.startsWith(directory) || !existsSync(path)){
      failures.push(url.href);
      return route.abort();
    }
    return route.fulfill({path});
  });
  page.on('pageerror',e=>failures.push(e.message));
  for(const name of ['index.html','projects.html','documentation.html','404.html','50x.html']){
    await page.goto(base+name);
    for(const width of [320,390,768,1280]){
      await page.setViewportSize({width,height:820});
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),name+' overflows at '+width);
    }
    for(const href of await page.locator('a').evaluateAll(links=>links.map(a=>a.href))){
      const url=new URL(href);
      if(url.origin!==new URL(base).origin)continue;
      const path='dist'+(url.pathname==='/'?'/index.html':url.pathname);
      assert(existsSync(path),href);
      if(url.hash)assert(readFileSync(path,'utf8').includes('id="'+url.hash.slice(1)+'"'),href);
    }
    if(name==='index.html'){
      assert.equal(await page.locator('#skills-data dt').count(),Object.keys(data.skills).length);
      assert.equal(await page.locator('article.project').count(),data.projects.length);
      await page.click('#unlock');
      for(const command of ['skills','projects','resume','help','cat ~'+data.profile.name.split(' ')[0].toLowerCase()+'/education/scit.toml','whoami']){
        await page.fill('#cmd',command);await page.press('#cmd','Enter');
        const out=await page.innerText('#log');
        assert(out.length>0 && !out.includes('Command not found'),command);
        if(command==='whoami')assert(out.includes(data.profile.email));
        if(command.startsWith('cat'))assert(out.includes(data.education.degrees[0].dates));
      }
      await page.click('#quit');
    }
  }
  assert.deepEqual(failures,[]);
  assert.equal(readFileSync('dist/resume.pdf').subarray(0,5).toString(),'%PDF-');
  for(const f of ['.well-known/security.txt','robots.txt','sitemap.xml','llms.txt'])assert(existsSync('dist/'+f));
  console.log('Static pages, links, viewport widths, PDF and terminal passed');
} finally {await browser.close()}
