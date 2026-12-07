// Run with Playwright and a local Google Chrome; PLAYWRIGHT_MODULE can point to an existing installation.
import { readFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { resolve, dirname } from 'node:path';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const kit = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const outputs = [
  ['aplicacoes/landing.html', 'aplicacoes/landing.png', 1440, 850],
  ['aplicacoes/landing.html', 'aplicacoes/landing-mobile.png', 390, 844],
  ['aplicacoes/whatsapp.html', 'aplicacoes/whatsapp.png', 390, 720],
  ['instagram/post.html', 'instagram/post.png', 1080, 1350],
  ['instagram/story.html', 'instagram/story.png', 1080, 1920],
  ...JSON.parse(readFileSync(resolve(kit, 'editorial/formatos.json'), 'utf8')).map(({source, output, width, height}) => [source, output, width, height]),
];
const browser = await chromium.launch(process.env.CHROME_BIN ? {executablePath:process.env.CHROME_BIN} : {channel:'chrome'});
try {
  for (const [source, output, width, height] of outputs) {
    const page = await browser.newPage({viewport:{width,height},deviceScaleFactor:1,reducedMotion:'reduce'});
    await page.goto(pathToFileURL(resolve(kit, source)).href);
    await page.evaluate(async () => {
      const faces = await document.fonts.load('700 24px Satoshi');
      if (!faces.length || !document.fonts.check('700 24px Satoshi')) throw Error('Carregue a fonte Satoshi para exportar.');
      await Promise.all([...document.images].map(image => image.decode()));
    });
    mkdirSync(dirname(resolve(kit, output)), {recursive:true});
    await page.screenshot({path:resolve(kit, output)});
    await page.close();
  }
} finally {
  await browser.close();
}
