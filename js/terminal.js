(() => {
  const $ = id => document.getElementById(id);
  const shell = $('terminal'), historyPane = $('log'), cmd = $('cmd');
  const form = cmd.form;
  const files = ['robots.txt','llms.txt','.well-known/security.txt','sitemap.xml'];
  const repos = ['DarkEntropy','ESP32','EverydayConfigs','USAID-EDA','Notebooks','RyanEric007'];
  const contacts = [...$('contact').querySelectorAll('a')];
  const github = contacts[2].href;
  let session = 0;
  function reset() {
    session++;
    historyPane.replaceChildren();
    cmd.value = '';
    if (shell.open) cmd.focus();
  }
  function openShell() {
    if (shell.open) return;
    shell.showModal();
    reset();
    const banner = document.createElement('div');
    banner.className = 'motd';
    banner.textContent = ['Welcome to DarkEntropy', 'Managed by: Ryan Johanides'].join('\n');
    historyPane.append(banner, 'Guest session  /  Type help to explore. Type quit to close.');
    historyPane.scrollTop = 0;
  }
  $('unlock').onclick = openShell;
  $('quit').onclick = () => shell.close();
  shell.onclose = reset;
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
    cmd.focus();
    if (!key) return;
    if (key === 'quit') return shell.close();
    if (key === 'clear') return reset();
    const id = ++session;
    if (!historyPane.querySelector('.result')) historyPane.replaceChildren();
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
    while (historyPane.children.length > 4) historyPane.firstElementChild.remove();
    const path = key.replace(/^cat /,'').replace(/^security\.txt$/,'.well-known/security.txt');
    const repo = repos.find(r => 'github/'+r.toLowerCase() === path.replace(/\/$/,''));
    if (repo) {
      link('GitHub/'+repo+' ↗', github+'/'+repo);
      if (repo === 'DarkEntropy') {
        log.append('Self-hosted web infrastructure\n');
        const map = $('architecture').content.querySelector('img').cloneNode();
        map.addEventListener('load', () => { if (session === id) reveal(); });
        log.append(map, 'Ubuntu Server · CasaOS · Docker · Nginx\nBash verifies each release and switches the active version.');
      }
    } else if (key === 'help') {
      log.append('whoami      Name and contact links\ngithub      Public repository tree\ncat GitHub/DarkEntropy   View the architecture map\nls          Public files\ncat FILE    Read a file, e.g. cat robots.txt\nresume      Experience, projects and education\nclear       Reset terminal\nquit        Close terminal');
    } else if (key === 'whoami') {
      log.append('Ryan Johanides\n');
      contacts.forEach(a => link(a.href.replace(/^mailto:/,''),a.href));
    } else if (['github','tree','tree github','github tree'].includes(key)) {
      log.append('Try cat GitHub/DarkEntropy for the architecture map.\n');
      link('RyanEric007/',github);
      repos.forEach((r,i) => {
        log.append(i === repos.length-1 ? '└── ' : '├── ');
        link(r+'/', github+'/'+r);
      });
    } else if (key === 'ls') {
      log.append(files.join('\n')+'\n\nType a filename to read it.');
    } else if (key === 'resume') {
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
        link('Open '+path, 'https://darkentropy.org/'+path);
      }
    } else log.append('Command not found. Type help for commands.');
    function reveal() {
      historyPane.scrollTop = Math.min(historyPane.scrollHeight - historyPane.clientHeight, log.offsetTop);
    }
    if (session === id) reveal();
  };
})();
