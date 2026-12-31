import {mkdirSync,cpSync,writeFileSync,readFileSync,existsSync} from 'node:fs';
import {resolve,dirname,join,relative} from 'node:path';
import {fileURLToPath} from 'node:url';

const root=fileURLToPath(new URL('..',import.meta.url));
const target=resolve(process.argv[2]||'');
const name=process.argv[3]||'Alex Example';
const handle=name.split(' ')[0].toLowerCase();
if(!process.argv[2]||existsSync(target)||!relative(root,target).startsWith('..')||!/^[a-z]+$/.test(handle))
  throw Error('Choose an unused sibling directory and a name beginning with an alphabetic first name.');
mkdirSync(target);
function save(path,body){
  const file=join(target,path);
  mkdirSync(dirname(file),{recursive:true});
  writeFileSync(file,typeof body==='string'?body:JSON.stringify(body,null,2)+'\n');
}
function copy(path){cpSync(join(root,path),join(target,path),{recursive:true})}
for(const path of ['.gitignore','.github/workflows/validate.yml','package.json','package-lock.json','astro.config.mjs',
  'scripts','src/layouts','src/components','src/pages/index.astro','src/pages/projects.astro','public/css','public/js'])copy(path);
for(const path of ['package.json','package-lock.json']){
  const pkg=JSON.parse(readFileSync(join(root,path)));
  pkg.name='portfolio-starter';
  if(pkg.packages)pkg.packages[''].name=pkg.name;
  save(path,pkg);
}
const generic=path=>readFileSync(join(root,path),'utf8');
save('public/js/preferences.js',generic('public/js/preferences.js').replaceAll('darkentropy-motion-v8','portfolio-motion'));
const data=(key,value)=>save('src/data/'+key+'.json',value);
data('site',{brand:'Example.org',url:'https://example.org',release:1,title:'Portfolio',description:'Selected projects, training and work experience.'});
data('profile',{name,headline:'Portfolio',location:'Your city',email:'hello@example.org',github:'https://github.com/example',linkedin:'https://www.linkedin.com/in/example/',
  about:['Introduce yourself and the work you do.'],training:['Your training'],resumeSummary:'Write a short summary of your experience.',
  competencies:['Describe a skill with a concrete example.'],additionalProject:'Describe another project.'});
data('experience',[{company:'Example company',role:'Your role',dates:'Dates',summary:'Describe your contribution.'}]);
data('education',{degrees:['Degree','Diploma'].map(title=>({title,school:'School',dates:'Dates',notes:['Location']})),curriculum:{Courses:['Course title']}});
data('skills',{Skills:['Your skill']});
data('certifications',{Provider:['Exam name']});
data('projects',[{id:'example',title:'Example project',tools:['Tool'],summary:'Project overview.',question:'What problem did you solve?',paragraphs:['Explain what you built.'],links:[]}]);
save('src/pages/documentation.astro',`---
import Article from '../layouts/Article.astro';
---
<Article slug="documentation" label="Documentation"><p>Add your guide here.</p></Article>`);
save('src/components/Education.astro',generic('src/components/Education.astro').replace(/<p class="exam-note">.*?<\/p>/,'').replace('BSIS curriculum','curriculum').replace('Selected completed Udemy courses','Training'));
save('src/pages/index.astro',generic('src/pages/index.astro').replace(/<figure>[\s\S]*?<\/figure>/,'<figure><img src="/assets/placeholder.svg" alt={profile.name} /></figure>'));
save('src/layouts/MainLayout.astro',generic('src/layouts/MainLayout.astro').replace(/^.*laser\.js.*$/m,'').replace(/assets\/(images|icons)\/[\w.-]+/g,'assets/placeholder.svg'));
save('src/pages/projects.astro',generic('src/pages/projects.astro').replace(/\{p.id==='homelab'.*?\/>\}/,''));
save('public/assets/placeholder.svg','<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><rect width="400" height="400" fill="#0b2430"/><path stroke="#6fe7d7" fill="none" stroke-width="14" d="M95 140l70 60-70 60m90 0h110"/></svg>');
save('public/js/terminal.js',generic('public/js/terminal.js')
  .replace(/const repos = .*?;/,"const repos = ['Example'];")
  .replace(/log.append\(logo,.*?\);/,"log.append(logo,document.querySelector('.intro').textContent);")
  .replaceAll('RyanEric007','example').replaceAll('DarkEntropy','Example').replaceAll('darkentropy','example').replaceAll('DARKENTROPY','EXAMPLE')
  .replaceAll('ryan',handle).replaceAll('Ryan',name.split(' ')[0]).replaceAll('RYAN',handle.toUpperCase())
  .replaceAll('homelab','example').replaceAll('Self-hosted web infrastructure','Example project'));
for(const code of [404,500])save('public/'+(code===500?'50x':code)+'.html','<!doctype html><html lang="en"><title>'+code+'</title><h1>'+code+'</h1><a href="/">Home</a></html>');
save('public/site.webmanifest',{name,display:'standalone',start_url:'/'});
save('public/.well-known/security.txt','Contact: mailto:hello@example.org\nExpires: '+new Date(Date.now()+180*86400000).toISOString()+'\n');
save('public/robots.txt','User-agent: *\nDisallow: /\n');
save('public/llms.txt','# '+name+'\n');
save('public/sitemap.xml','<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>https://example.org/</loc></url></urlset>');
save('README.md','# Portfolio starter\n\nRun npm ci, npx playwright install chromium and npm run dev. Edit src/data and public metadata. Replace the placeholder image and review all sample copy. Search indexing is disabled in public/robots.txt until you change it. Run npm test before publishing dist/. Configure a separate deployment destination. No credentials were copied.\n');
console.log('Created '+target);
