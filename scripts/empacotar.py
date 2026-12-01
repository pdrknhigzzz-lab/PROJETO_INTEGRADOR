"""Cria o pacote de instalação sem dependências, credenciais ou dados de teste.
Uso: python scripts/empacotar.py /caminho/Hairstyle-PHP.zip
"""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import sys

root = Path(__file__).resolve().parents[1]
output = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else root / 'build' / 'Hairstyle-PHP.zip'
output.parent.mkdir(parents=True, exist_ok=True)
files = [root / p for p in ['index.html', '.htaccess', 'README.md', 'database/hairstyle.sql', 'var/.htaccess']]
files += sorted((root / 'site').rglob('*'))
with ZipFile(output, 'w', ZIP_DEFLATED) as archive:
    for path in files:
        if not path.is_file() or path.name == 'config.local.php':
            continue
        if path.read_bytes().startswith(b'version https://git-lfs.github.com/spec/v1'):
            raise SystemExit('Imagem ainda é um ponteiro Git LFS: ' + str(path.relative_to(root)))
        archive.write(path, 'hairstyle/' + path.relative_to(root).as_posix())
with ZipFile(output) as archive:
    assert archive.testzip() is None
    assert not any('config.local.php' == Path(p).name or '/emails/' in p for p in archive.namelist())
print(output)
print(str(output.stat().st_size) + ' bytes')
