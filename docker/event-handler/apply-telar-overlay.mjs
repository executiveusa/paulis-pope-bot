import {readFileSync,writeFileSync,mkdirSync,copyFileSync,existsSync} from 'node:fs';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
export function applyOverlay(target,source,version){
  if(!target||!source||!version)throw Error('target, source, version required');
  const pkgPath=join(target,'package.json');
  const pkg=JSON.parse(readFileSync(pkgPath,'utf8'));
  if(pkg.name!=='thepopebot'||pkg.version!==version)throw Error('Unexpected installed package version');
  if(!pkg.exports||typeof pkg.exports!=='object'||Array.isArray(pkg.exports))throw Error('Missing exports');
  for(const file of ['lib/auth/index.js','lib/ai/helper-llm.js'])if(!existsSync(join(target,file)))throw Error('Missing upstream dependency: '+file);
  const files=['api.js','contract.js','ui.js'];
  for(const file of files)if(!existsSync(join(source,file)))throw Error('Missing overlay file '+file);
  const dest=join(target,'lib','telar');
  if(existsSync(dest)||pkg.exports['./telar/api']||pkg.exports['./telar/ui'])throw Error('TELAR overlay already present; refusing overwrite');
  mkdirSync(dest,{recursive:true});
  for(const file of files)copyFileSync(join(source,file),join(dest,file));
  pkg.exports['./telar/api']='./lib/telar/api.js';
  pkg.exports['./telar/ui']='./lib/telar/ui.js';
  writeFileSync(pkgPath,JSON.stringify(pkg,null,2)+'\n');
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  applyOverlay(...process.argv.slice(2));
}
