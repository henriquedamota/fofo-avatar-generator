"""Exportar PNGs dos SVGs de marca, ícones de instalação e variações nativas."""
from pathlib import Path
import json
from subprocess import run
from tempfile import TemporaryDirectory

root = Path(__file__).resolve().parents[1]
def raster(source, target, width):
    target.parent.mkdir(parents=True, exist_ok=True)
    run(['rsvg-convert', '-w', str(width), '-o', str(target), str(source)], check=True)

def image(source, target, *options):
    target.parent.mkdir(parents=True, exist_ok=True)
    run(['magick', str(source), *map(str, options), '-strip', str(target)], check=True)

for svg in sorted((root/'logo').glob('*.svg')):
    sizes = (64, 256, 1024) if 'symbol' in svg.stem else (600, 1800)
    for size in sizes:
        raster(svg, root/'logo/png'/f'{svg.stem}-{size}.png', size)
web = root/'web'
web.mkdir(exist_ok=True)
web.joinpath('favicon.svg').write_bytes((root/'logo/vibe-symbol.svg').read_bytes())
for size in (16, 32, 48):
    raster(web/'favicon.svg', web/f'favicon-{size}.png', size)
run(['magick', *[str(web/f'favicon-{s}.png') for s in (16,32,48)], str(web/'favicon.ico')],check=True)
flat = root/'app/icon-flat-1024.png'
for name,size in [('apple-touch-icon',180),('icon-192',192),('icon-512',512),('icon-maskable-512',512)]:
    image(flat,web/f'{name}.png','-resize',f'{size}x{size}','-alpha','off')
icons=[{'src':name,'sizes':f'{s}x{s}','type':'image/png','purpose':purpose} for name,s,purpose in [('icon-192.png',192,'any'),('icon-512.png',512,'any'),('icon-maskable-512.png',512,'maskable')]]
(web/'site.webmanifest').write_text(json.dumps({'name':'VibeSociety','short_name':'VibeSociety','lang':'pt-BR','description':'Uma comunidade para criar com IA.','start_url':'/','display':'standalone','background_color':'#f5f7fb','theme_color':'#0869f5','icons':icons},ensure_ascii=False,indent=2)+'\n')
for size in (20,29,40,58,60,76,80,87,120,152,167,180):
    image(flat,root/f'app/ios/icon-{size}.png','-resize',f'{size}x{size}','-alpha','off')
android=root/'app/android'
for density,size in [('mdpi',48),('hdpi',72),('xhdpi',96),('xxhdpi',144),('xxxhdpi',192)]:
    image(flat,android/f'ic_launcher-{density}.png','-resize',f'{size}x{size}')
image(flat,android/'play-store-512.png','-resize','512x512','-alpha','off')
# Keep the modular symbol entirely inside the central safe region of an adaptive layer.
with TemporaryDirectory() as tmp:
    tmp=Path(tmp)
    raster(root/'logo/vibe-symbol.svg',tmp/'mark.png',244)
    image(tmp/'mark.png',android/'adaptive-foreground-432.png','-background','none','-gravity','center','-extent','432x432')
    image('xc:#0869f5',android/'adaptive-background-432.png','-resize','432x432!')
    glyph='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><g fill="white"><rect x="15" y="15" width="26" height="26" rx="5"/><rect x="54" y="15" width="26" height="26" rx="5"/><rect x="15" y="54" width="26" height="26" rx="5"/><rect x="54" y="54" width="26" height="26" rx="2"/></g></svg>'
    (tmp/'notification.svg').write_text(glyph)
    raster(tmp/'notification.svg',android/'notification-96.png',96)
