import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, copyFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const pasta = dirname(fileURLToPath(import.meta.url));
const temp = mkdtempSync(join(tmpdir(), 'orbita-filme-'));
const planos = ['observar', 'ajustar', 'revelar'];
const browser = await chromium.launch(process.env.CHROME_BIN ? {executablePath: process.env.CHROME_BIN} : {channel:'chrome'});
try {
  const page = await browser.newPage({viewport:{width:1280,height:900},deviceScaleFactor:1,reducedMotion:'reduce'});
  async function abrir(arquivo) {
    await page.goto(pathToFileURL(join(pasta, arquivo)).href);
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all([...document.images].map(img => img.decode()));
    });
  }
  await page.setViewportSize({width:1080,height:1350});
  for (const [i, plano] of planos.entries()) {
    await abrir('carrossel/index.html');
    await page.locator('#' + plano).evaluate(plate => document.body.replaceChildren(plate));
    await page.screenshot({path:join(pasta, 'carrossel', '0' + (i + 1) + '-' + plano + '.png')});
  }
  const series = planos.map((plano, i) => '0' + (i + 1) + '-' + plano + '.png');
  const pacote = join(temp, 'pecas.zip');
  execFileSync('zip', ['-q', '-j', pacote, ...series], {cwd:join(pasta, 'carrossel')});
  copyFileSync(pacote, join(pasta, 'carrossel', 'pecas.zip'));
  await abrir('oficina.html');
  await page.addStyleTag({content:'.poster{max-width:none;width:1080px}'});
  await page.locator('.poster').screenshot({path:join(pasta, 'oficina.png')});

  await page.setViewportSize({width:1280,height:720});
  await abrir('filme.html');
  for (const [i, plano] of planos.entries()) {
    await page.locator('#' + plano).screenshot({path:join(temp,'plano-' + (i + 1) + '.png')});
  }
  execFileSync('ffmpeg', ['-hide_banner','-loglevel','error','-y','-framerate','1/4','-start_number','1','-i',join(temp,'plano-%d.png'),'-vf','fps=24','-frames:v','288','-c:v','libx264','-crf','19','-pix_fmt','yuv420p','-movflags','+faststart',join(pasta,'primeiro-teste.mp4')]);
} finally {
  await browser.close();
  rmSync(temp, {recursive:true,force:true});
}
