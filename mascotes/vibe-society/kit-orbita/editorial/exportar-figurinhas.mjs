import { createRequire } from 'node:module';
import { dirname, resolve, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { mkdtempSync, rmSync, mkdirSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { execFileSync } from 'node:child_process';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const scenes=JSON.parse(readFileSync(join(root,'poses/direcao.json'))).cenas;
const folder=join(root,'figurinhas/serie');
mkdirSync(folder,{recursive:true});
const scratch=mkdtempSync(join(tmpdir(),'orbita-stickers-'));
const browser=await chromium.launch(process.env.CHROME_BIN?{executablePath:process.env.CHROME_BIN}:{channel:'chrome'});
try{
 for(const {id} of scenes){
  const page=await browser.newPage({viewport:{width:512,height:512}});
  await page.goto(pathToFileURL(join(root,'figurinhas/modelo.html')).href+'#'+id);
  await page.evaluate(async()=>{await document.fonts.ready;await document.images[0].decode()});
  const png=join(scratch,id+'.png');
  await page.screenshot({path:png,omitBackground:true});
  execFileSync('magick',[png,'-strip','-quality','80',join(folder,id+'.webp')]);
  await page.close();
 }
}finally{await browser.close();rmSync(scratch,{recursive:true,force:true})}
