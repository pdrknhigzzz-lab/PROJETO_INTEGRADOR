"""Cria o pacote de instalação sem dependências, credenciais ou dados de teste.
Uso: python scripts/empacotar.py /caminho/Hairstyle-PHP.zip
Antes: git lfs pull (para baixar as imagens originais).
"""
from pathlib import Path
from urllib.parse import quote
from zipfile import ZipFile, ZIP_DEFLATED
import sys

root = Path(__file__).resolve().parents[1]
output = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else root / 'build' / 'Hairstyle-PHP.zip'
# Os originais mais recentes ficam fora de site/. O ZIP deve funcionar mesmo
# quando apenas site/ é enviado à hospedagem.
image_names = ['tom-preto.webp', 'tom-platinado.webp', 'tom-ruivo.webp',
               'solto.png', 'franja.png', 'coque.png', 'rabo de cavalo.png']
images = {}
for name in image_names:
    source = root / 'imagem' / name
    if not source.is_file():
        raise SystemExit('Imagem ausente: ' + str(source.relative_to(root)))
    data = source.read_bytes()
    if data.startswith(b'version https://git-lfs.github.com/spec/v1'):
        raise SystemExit('Execute git lfs pull antes de empacotar: ' + name)
    if not (data.startswith(b'\x89PNG\r\n\x1a\n') or
            (data.startswith(b'RIFF') and data[8:12] == b'WEBP')):
        raise SystemExit('Arquivo de imagem inválido: ' + name)
    images[name] = data

catalog = root / 'site/assets/lib/data.js'
catalog_text = catalog.read_text(encoding='utf-8')
for name in image_names:
    old = '../../../imagem/' + quote(name)
    new = '../images/simulator/' + quote(name)
    if old not in catalog_text and new not in catalog_text:
        raise SystemExit('Referência não encontrada no catálogo: ' + name)
    catalog_text = catalog_text.replace(old, new)

files = [root / p for p in ['index.html', '.htaccess', 'README.md', 'database/hairstyle.sql', 'var/.htaccess']]
files += sorted((root / 'site').rglob('*'))
output.parent.mkdir(parents=True, exist_ok=True)
with ZipFile(output, 'w', ZIP_DEFLATED) as archive:
    for path in files:
        if not path.is_file() or path.name == 'config.local.php':
            continue
        relative = path.relative_to(root).as_posix()
        if relative.startswith('site/assets/images/simulator/') and path.name in images:
            continue
        if path == catalog:
            archive.writestr('hairstyle/' + relative, catalog_text)
            continue
        if path.read_bytes().startswith(b'version https://git-lfs.github.com/spec/v1'):
            raise SystemExit('Imagem ainda é um ponteiro Git LFS: ' + relative)
        archive.write(path, 'hairstyle/' + relative)
    for name, data in images.items():
        archive.writestr('hairstyle/site/assets/images/simulator/' + name, data)
with ZipFile(output) as archive:
    assert archive.testzip() is None
    assert not any('config.local.php' == Path(p).name or '/emails/' in p for p in archive.namelist())
print(output)
print(str(output.stat().st_size) + ' bytes')
