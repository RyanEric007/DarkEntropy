(() => {
  const $ = id => document.getElementById(id);
  const shell = $('terminal'), historyPane = $('log'), cmd = $('cmd');
  const form = cmd.form;
  const owner = document.querySelector('h1').firstChild.textContent.trim();
  const degree = $('education').nextElementSibling;
  const diploma = $('diploma');
  const files = ['robots.txt','llms.txt','.well-known/security.txt','sitemap.xml'];
  const repos = ['DarkEntropy','IntelTrace','WebTrace','SysAdmin-Toolkit','ESP32','EverydayConfigs','USAID-EDA','Notebooks','RyanEric007'];
  const contacts = [...$('contact').querySelectorAll('a')];
  const github = contacts[2].href.replace(/\/$/,'');
  const commands=['groups $(whoami)','neofetch','man ryan','whoami','group ryan','finger ryan','education','training','skills','projects','experience','history','resume','docs','clear','quit','help','github','cat github/darkentropy','ls','ls ~ryan/','ls ~ryan/education/','cat ~ryan/.plan','cat ~ryan/skills.toml','cat ~ryan/education/scit.toml','cat ~ryan/education/coursework.toml','cat ~ryan/projects.toml','cat ~ryan/certifications.toml',...files.map(f=>'cat '+f)];
  const recent=[];
  let cursor=0, draft='';
  const shortcuts = shell.querySelectorAll('.quick button');
  function run(name) {
    if (touch()) cmd.blur();
    cmd.value = name;
    form.requestSubmit();
  }
  shortcuts.forEach(b => b.onclick = () => run(b.dataset.key));
  function select(key) {
    shortcuts.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.key === key)));
    historyPane.scrollTop = 0;
  }
  cmd.addEventListener('keydown',e=>{
    if(e.key==='Tab'&&!e.shiftKey&&cmd.value.trim()){
      const matches=commands.filter(c=>c.startsWith(cmd.value.toLowerCase()));
      if(matches.length===1&&matches[0]!==cmd.value){e.preventDefault();cmd.value=matches[0]}
    }
    if(!['ArrowUp','ArrowDown'].includes(e.key))return;
    e.preventDefault();
    if(cursor===recent.length)draft=cmd.value;
    cursor=Math.max(0,Math.min(recent.length,cursor+(e.key==='ArrowUp'?-1:1)));
    cmd.value=recent[cursor]??draft;
  });
  const touch = () => matchMedia('(pointer: coarse)').matches;
  let session = 0;
  function showHelp(log) {
    const menu = document.createElement('div');
    menu.className = 'shell-menu';
    for (const [title, name] of Object.entries({
      Profile:'neofetch', Contact:'finger ryan', Experience:'experience', Education:'education',
      Training:'training', GitHub:'github', Documentation:'docs', History:'history'
    })) {
      const button = document.createElement('button');
      button.textContent = title;
      button.onclick = () => run(name);
      menu.append(button);
    }
    log.append(menu);
    const group = document.createElement('details');
    const label = document.createElement('summary');
    label.textContent = 'All commands';
    group.append(label);
    const list = document.createElement('div');
    for (const name of commands) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = name;
      button.onclick = () => run(name);
      list.append(button);
    }
    group.append(list);
    log.append(group);
    if (!touch()) log.append('Tab completes commands. ↑ ↓ browse history.');
  }
  function reset() {
    session++;
    historyPane.replaceChildren();
    cmd.value = '';
    if (shell.open && !touch()) cmd.focus();
  }
  function openShell() {
    if (shell.open) return;
    shell.showModal();
    reset();
    select('help');
    showHelp(historyPane);
  }
  $('unlock').onclick = openShell;
  $('quit').onclick = () => shell.close();
  shell.onclose = ()=>{recent.length=0;cursor=0;draft="";reset()};
  document.addEventListener('keydown', e => {
    if (e.key === '`' && !e.ctrlKey && !e.altKey && !e.metaKey && !shell.open) {
      e.preventDefault();
      openShell();
    }
  });
  form.onsubmit = async e => {
    e.preventDefault();

    const key = cmd.value.trim().toLowerCase().replace(/\s+/g,' ');
    cmd.value = '';
    if (!touch()) cmd.focus();
    if (!key) return;
    recent.push(key);if(recent.length>60)recent.shift();cursor=recent.length;draft='';
    if (key === 'quit') return shell.close();
    if (key === 'clear') { select(''); return reset(); }
    const id = ++session;
    historyPane.replaceChildren();
    select(key);
    if (key === 'help') {
      showHelp(historyPane);
      return;
    }
    const log = document.createElement('div');
    function link(text,url) {
      const a = document.createElement('a');
      a.href = url;
      a.textContent = text;
      if (url.startsWith('https:')) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
      log.append(a,'\n');
    }
    log.className = 'result';
    const command = document.createElement('span');
    command.textContent = '$ ' + key + '\n';
    log.append(command);
    historyPane.append(log);
    const path = key.replace(/^cat /,'').replace(/^security\.txt$/,'.well-known/security.txt');
    const repo = repos.find(r => 'github/'+r.toLowerCase() === path.replace(/\/$/,''));
    const home = path.replace(/^\/home\/ryan\//, '~ryan/').replace(/^~ryan\//,'');
    const catalog = {
      'skills.toml': () => ['[skills]', ...Array.from($('skills-data').querySelectorAll('dt'), dt =>
        dt.textContent.toLowerCase().replace(/[^a-z]+/g, '_') + ' = ' +
        JSON.stringify(dt.nextElementSibling.textContent.split(/, (?![^()]*\))/)))].join('\n'),
      'certifications.toml': () => ['[diploma_coursework]', ...Array.from($('certifications-data').querySelectorAll('dt'), dt =>
        dt.textContent.toLowerCase().replace(/[^a-z]+/g, '_') + ' = ' +
        JSON.stringify(dt.nextElementSibling.textContent.split(/, (?![^()]*\))/)))].join('\n'),
      'education/scit.toml': () => [
        '[degree]', 'program = ' + JSON.stringify(degree.querySelector('h3').textContent),
        'institution = ' + JSON.stringify(degree.querySelector('b').textContent),
        'dates = ' + JSON.stringify(degree.querySelector('small').textContent),
        'details = ' + JSON.stringify(degree.querySelector('p').textContent), '', '[diploma]',
        'program = ' + JSON.stringify(diploma.querySelector('h3').textContent),
        'dates = ' + JSON.stringify(diploma.querySelector('small').textContent)
      ].join('\n'),
      'education/coursework.toml': () => ['[curriculum]', '# Selected requirements, not a transcript',
        ...Array.from($('curriculum').querySelectorAll('dt'), dt =>
          dt.textContent.toLowerCase() + ' = ' + JSON.stringify(Array.from(dt.nextElementSibling.querySelectorAll('li'), li => li.textContent)))].join('\n'),
      'projects.toml': () => Array.from(document.querySelectorAll('article.project'), el =>
        '[projects.' + el.id + ']\nname = ' + JSON.stringify(el.querySelector('h3').textContent) +
        '\n' + el.querySelector('.stack').textContent).join('\n\n')
    };
    if(key==='history')log.append(recent.map((v,i)=>(i+1)+'  '+v).join('\n'));

    else if(key==='neofetch'){
      const logo=document.createElement('span');
      logo.textContent='>_  DARKENTROPY   /   ryan@darkentropy\n';
      log.append(logo,'Role      Systems administration · Cybersecurity\nHost      Raspberry Pi · Ubuntu Server\nWeb       Docker · Nginx · Cloudflare Tunnel\nShell     PowerShell · Bash\nFocus     Automation · Technical documentation');
    } else if(key==='man ryan')log.append('RYAN(1)    Portfolio manual\n\nNAME\n  ' + owner + '\n\nDESCRIPTION\n  '+document.querySelector('.intro').textContent+'\n\nDOCUMENTATION\n  Release procedures, troubleshooting guides and handoffs.\n\nSEE ALSO\n  projects, docs, skills, training, resume');
    else if(key==='skills'){ const list = $('skills-data').cloneNode(true); list.removeAttribute('id'); log.append(list); }
    else if(key==='training')log.append('Selected Udemy courses\n'+Array.from(document.querySelectorAll('#training + details li'),li=>li.textContent).join('\n'));
    else if(key==='experience'||key==='education'){
      for(let el=$(key).nextElementSibling;el&&el.tagName==='ARTICLE';el=el.nextElementSibling)
        log.append(el.querySelector('h3').textContent+' · '+el.querySelector('small').textContent+'\n'+el.querySelector('b').textContent+'\n\n');
    } else if(key==='projects'){
      link('Engineering case studies','projects.html');
      document.querySelectorAll('article.project h3').forEach(h=>log.append(h.textContent+'\n'));
    } else if(key==='docs') link('Documentation samples','documentation.html');
    else if(key.startsWith('cat ') && Object.hasOwn(catalog, home)) {
      log.append(catalog[home]());
    } else if (/^ls ~ryan\/?$/.test(key)) {
      log.append('education/   skills.toml   certifications.toml   projects.toml');
    } else if (/^ls ~ryan\/education\/?$/.test(key)) {
      log.append('scit.toml   coursework.toml');
    } else if (repo) {
      link('GitHub/'+repo+' ↗', github+'/'+repo);
      if (repo === 'DarkEntropy') {
        log.append('Self-hosted web infrastructure\n');
        link('Read the infrastructure case study','projects.html#homelab');
      }
    } else if (key === 'groups $(whoami)' || key === 'whoami && groups $(whoami)') {
      contacts.forEach((item,i)=>{
        if(i)log.append(i===1?': ':' ');
        log.append(item.cloneNode(true));
      });
    } else if (key === 'whoami') {
      link(contacts[0].href.replace(/^mailto:/,''),contacts[0].href);
    } else if (key === 'group ryan' || key === 'groups ryan') {
      contacts.slice(1).forEach(a => link(a.textContent,a.href));
    } else if (['cat ~ryan/.plan','cat /home/ryan/.plan','finger ryan','finger -l ryan'].includes(key)) {
      if (key.startsWith('finger ')) log.append('Login: ryan    Name: ' + owner + '\nPlan:\n');
      log.append(owner + '\n');
      contacts.forEach(a => link(a.href.replace(/^mailto:/,''),a.href));
    } else if (['github','tree','tree github','github tree'].includes(key)) {
      log.append('Try cat GitHub/DarkEntropy for the case study.\n');
      link(github.split('/').pop()+'/',github);
      repos.forEach((r,i) => {
        log.append(i === repos.length-1 ? '└── ' : '├── ');
        link(r+'/', github+'/'+r);
      });
    } else if (key === 'ls') {
      log.append(files.join('\n')+'\n\nType a filename to read it. Try ls ~ryan/ for profile files.');
    } else if (key === 'resume') {
      link('Download résumé (PDF)','resume.pdf');
      for (const section of document.querySelectorAll('main>div>h2')) {
        log.append(section.textContent+'\n');
        for(let el=section.nextElementSibling;el && el.tagName!=='H2';el=el.nextElementSibling) {
          const title = el.matches('h3') ? el : el.querySelector('h3');
          if (title) log.append('  '+title.textContent+'\n');
        }
      }
    } else if (files.includes(path)) {
      try {
        const response = await fetch(path,{signal:AbortSignal.timeout(6000)});
        if(!response.ok) throw Error();
        const text = await response.text();
        if (!log.isConnected) return;
        log.append(text);
      } catch {
        if (!log.isConnected) return;
        link('Open '+path, new URL(path,location.href).href);
      }
    } else log.append('Unknown command. Open Menu for options.');
    function reveal() {
      historyPane.scrollTop = Math.min(historyPane.scrollHeight - historyPane.clientHeight, log.offsetTop);
    }
    if (session === id) reveal();
    if (session === id && touch() && !document.activeElement.closest('.quick')) historyPane.focus({preventScroll:true});
  };
})();

