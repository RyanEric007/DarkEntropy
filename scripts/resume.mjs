import { launch } from './browser.mjs';
import { data } from './data.mjs';

import { existsSync } from 'node:fs';
if (existsSync('.env.local')) process.loadEnvFile('.env.local');
const {site,profile:p,education,experience,skills,projects,certifications} = data;
const browser = await launch();
try {
  const page = await browser.newPage();
  await page.setContent(`<!doctype html><html lang="en"><meta charset="utf-8"><style>
    @page {size:letter;margin:0}
    * {box-sizing:border-box}
    body {margin:0;color:#172d40;font:10.5pt/1.32 Arial,sans-serif}
    section {width:8.5in;height:11in;padding:.52in .64in;break-after:page;display:flow-root}
    section:last-child {break-after:auto}
    header {display:flex;align-items:baseline;justify-content:space-between;border-bottom:2px solid #08746e;padding-bottom:6px}
    h1,h2,h3,p {margin:0}
    h1 {font-size:23pt;letter-spacing:-.55pt}
    h2 {margin:16px 0 6px;text-transform:uppercase;letter-spacing:1.1pt;font-size:11pt;color:#056660}
    h3 {font-size:11pt;margin-top:9px;display:flex;justify-content:space-between;gap:12px}
    small {font-size:9.5pt;font-weight:400;white-space:nowrap}
    p {margin:3px 0 5px}
    a {color:#075c64}
    .contact {font-size:10pt;margin:8px 0 12px}
    .sub {color:#295268;font-weight:600}
    .dense {font-size:10pt;line-height:1.28}
    .dense h2 {margin-top:12px}
    .dense p {margin:4px 0}
    .dense h1 {font-size:16pt}
  </style><body><section></section><section class="dense"></section></body></html>`);
  await page.evaluate(({site,p,education,experience,skills,projects,certifications,phone})=>{
    document.title=p.name+' | Resume';
    const [first,last]=document.querySelectorAll('section');
    function add(parent,tag,text='',cls=''){
      const node=document.createElement(tag);
      node.textContent=text;node.className=cls;parent.append(node);return node;
    }
    function line(parent,label,text){
      const row=add(parent,'p');add(row,'strong',label+'  ');row.append(text);
    }
    for(const [i,sheet] of [first,last].entries()){
      const head=add(sheet,'header');add(head,'h1',p.name);
      add(head,'a',site.brand).href=site.url;
    }
    const contact=add(first,'p',[p.location,phone].filter(Boolean).join('   •   ')+'   •   ','contact');
    add(contact,'a',p.email).href='mailto:'+p.email;
    for(const [label,url] of [['LinkedIn',p.linkedin],['GitHub',p.github]]){
      contact.append('   •   ');add(contact,'a',label).href=url;
    }
    add(first,'h2','Professional summary');add(first,'p',p.resumeSummary);
    add(first,'h2','Experience');
    for(const job of experience){
      add(add(first,'h3',job.company),'small',job.dates);
      add(first,'div',job.role,'sub');add(first,'p',job.summary);
    }
    add(first,'h2','Education');
    for(const degree of education.degrees){
      add(add(first,'h3',degree.title),'small',degree.dates);
      add(first,'div',degree.school+' · '+degree.notes[0]);
    }
    add(last,'h2','Technical skills');
    for(const [group,items] of Object.entries(skills))line(last,group,items.join(', '));
    add(last,'h2','Certification preparation');
    line(last,'Diploma coursework',Object.entries(certifications).map(([k,v])=>k+' '+v.join(', ')).join(' · '));
    add(last,'h2','Selected technical projects');
    for(const project of projects)line(last,project.title,project.summary);
    add(last,'p',p.additionalProject);
    add(last,'h2','Professional competencies');
    for(const item of p.competencies)add(last,'p',item);
    for(const sheet of [first,last]){
      const fits=()=>sheet.lastElementChild.getBoundingClientRect().bottom <= sheet.getBoundingClientRect().bottom-36;
      if(!fits())sheet.classList.add('dense');
      if(!fits())throw Error('Resume exceeds two pages. Shorten the source copy before publishing.');
    }
  },{site,p,education,experience,skills,projects,certifications,phone:process.env.RESUME_PHONE});
  await page.pdf({path:'dist/resume.pdf',preferCSSPageSize:true,printBackground:true,tagged:true});
} finally { await browser.close(); }
