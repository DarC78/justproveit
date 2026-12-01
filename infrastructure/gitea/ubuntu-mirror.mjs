import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

// Change transport only: Ubuntu suites, components and signing keys stay intact.
export function mirrorSourceText(text) {
  return text.replace(/https?:\/\/(?:archive|security)\.ubuntu\.com\/ubuntu\b/g,'https://mirrors.edge.kernel.org/ubuntu');
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  if(process.argv[2]!=='--apply-job-sources')throw Error('Explicit CI job-source flag required');
  const files=['/etc/apt/sources.list',...fs.readdirSync('/etc/apt/sources.list.d').filter(n=>/\.(?:sources|list)$/.test(n)).map(n=>'/etc/apt/sources.list.d/'+n)];
  let changed=0;
  for(const file of files){if(!fs.existsSync(file))continue;const before=fs.readFileSync(file,'utf8'),after=mirrorSourceText(before);if(before!==after){fs.writeFileSync(file,after);changed++;}}
  if(!changed)throw Error('No expected Ubuntu archive source found');
  console.log(`Selected HTTPS Ubuntu mirror in ${changed} job source files; signing configuration preserved.`);
}
