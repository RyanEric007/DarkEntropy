// Portfolio navigation only. Input never leaves the browser.
const box = document.querySelector('#log');
const command = document.querySelector('#cmd');
const destinations = new Map(Object.entries({
  whoami: ['about','Ryan Johanides · IT support, systems and automation'],
  experience: ['experience','Experience'], education: ['education','Education'],
  skills: ['skills','Technical skills'], projects: ['projects','Selected projects'],
  homelab: ['homelab','Raspberry Pi homelab'], security: ['security','Cybersecurity labs'],
  embedded: ['embedded','ESP32 projects'], automation: ['automation','Shell automation'],
  contact: ['contact','Contact Ryan'], github: ['https://github.com/RyanEric007','GitHub ↗']
}));
command.form.onsubmit = event => {
  event.preventDefault();
  const name = command.value.trim().toLowerCase();
  command.value = '';
  if (name === 'clear') { box.replaceChildren(); return; }
  const line = document.createElement('div');
  line.textContent = '$ ' + name + '\n';
  if (!name || name === 'help') line.append([...destinations.keys(), 'clear'].join('  ·  '));
  else if (destinations.has(name)) {
    const [id,label] = destinations.get(name);
    const link = document.createElement('a');
    link.href = id.startsWith('https:') ? id : '#' + id;
    link.textContent = label;
    line.append(link);
    if (link.hash) document.getElementById(id).scrollIntoView({block:'start'});
  } else line.append('Unknown command. Type help.');
  box.append(line);
  if (box.childElementCount > 25) box.firstElementChild.remove();
  box.scrollTop = box.scrollHeight;
};
