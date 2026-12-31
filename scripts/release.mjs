import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {readFileSync,readdirSync,lstatSync,existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {data} from './data.mjs';

process.chdir(fileURLToPath(new URL('..',import.meta.url)));
if(existsSync('.env.local')) process.loadEnvFile('.env.local');
const [mode,version] = process.argv.slice(2);
const {DEPLOY_HOST:host,DEPLOY_ROOT:root,ORIGIN_URL:origin} = process.env;
if(!['stage','verify','activate','rollback','deploy'].includes(mode) || !/^[1-9][0-9]*$/.test(version||''))
  throw Error('Usage: node scripts/release.mjs deploy|stage|verify|activate|rollback NUMBER');
if(!/^[a-zA-Z0-9][a-zA-Z0-9_.-]*$/.test(host||'') || !/^\/(?:[a-zA-Z0-9_-]+\/)+[a-zA-Z0-9_-]+$/.test(root||'') ||
   !/^http:\/\/127\.0\.0\.1:[0-9]+$/.test(origin||'')) throw Error('Check the SSH alias, absolute release root and loopback origin in .env.local');
const ssh = input => execFileSync('ssh',['-o','BatchMode=yes',host,'bash','-se'],{input:'set -euo pipefail\ncd '+root+'\n'+input,encoding:'utf8'}).trim();
const current=ssh('readlink current');
if(!/^ver\/[1-9][0-9]*$/.test(current)||current==='ver/'+version)throw Error('Unexpected or already active release');
if(mode!=='rollback' && String(data.site.release)!==version) throw Error('Match site.json release to the target number');
const next='ver/'+version;
function checksumManifest(){
  return readdirSync('dist',{recursive:true}).map(p=>p.replaceAll('\\','/')).flatMap(p=>{
    const file='dist/'+p, stat=lstatSync(file);
    if(!/^[a-zA-Z0-9_./-]+$/.test(p)||stat.isSymbolicLink()||/(^|\/)\.env|\.(pem|key|local)$/i.test(p))throw Error('Unexpected path '+p);
    if(stat.isDirectory())return [];
    return [createHash('sha256').update(readFileSync(file)).digest('hex')+'  '+p];
  }).join('\n');
}
if(mode==='deploy'){
  if (!process.env.npm_execpath) throw Error('Use npm run release -- deploy NUMBER');
  execFileSync(process.execPath,[process.env.npm_execpath,'run','build'],{stdio:'inherit'});
}
function verifyStage(manifest) {
  ssh([
    'test ! -L '+next,
    'cd '+next,
    'test -z "$(find . -type l -print -quit)"',
    'test "$(find . -type f | wc -l)" -eq '+manifest.split('\n').length,
    "sha256sum --quiet -c - <<'HASHES'",
    manifest,
    'HASHES',
    // SCP can preserve owner-only Windows ACLs as mode 0700 on Linux.
    'find . -type d -exec chmod 755 {} +',
    'find . -type f -exec chmod 644 {} +'
  ].join('\n'));
}
if(mode==='deploy'||mode==='stage'){
  const manifest=checksumManifest();
  ssh('test ! -e '+next+' && test ! -L '+next+' || exit 1\nmkdir '+next);
  execFileSync('scp',['-qr','dist/.',host+':'+root+'/'+next+'/'],{stdio:'inherit'});
  verifyStage(manifest);
  console.log('Verified staged files for '+next);
  if(mode==='stage')process.exit(0);
}
if(mode==='activate'||mode==='verify'){
  verifyStage(checksumManifest());
  if(mode==='verify') {
    console.log('Verified hashes and web permissions for '+next);
    process.exit(0);
  }
}
function switchRelease(from,to){
  return ssh([
    'exec 9>.release.lock','flock -n 9',
    'test "$(readlink current)" = '+from,
    'test ! -L '+to,'test -s '+to+'/index.html','test -s '+to+'/resume.pdf',
    'ln -s '+to+' .next-$$','mv -Tf .next-$$ current',
    'if ! curl -fsS --max-time 10 '+origin+'/ | cmp -s - '+to+'/index.html; then',
    '  ln -s '+from+' .restore-$$; mv -Tf .restore-$$ current; exit 1','fi','readlink current'
  ].join('\n'));
}
const active=switchRelease(current,next);
try {
  const url=new URL('/',data.site.url);
  url.searchParams.set('release',version);
  const response=await fetch(url,{signal:AbortSignal.timeout(15000)});
  const html=await response.text();
  if(!response.ok || !html.includes('name="release" content="'+version+'"'))throw Error('Public release check failed');
  console.log('Verified '+active+' on '+url.host);
} catch(error) {
  console.error('Restored '+switchRelease(next,current));
  throw error;
}
