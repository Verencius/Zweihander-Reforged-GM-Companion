"""Build deterministic GM Companion app/source ZIPs and verify their contents."""
from pathlib import Path
import hashlib, json, subprocess, sys, tempfile, zipfile

root = Path(__file__).resolve().parent
subprocess.run([sys.executable, str(root / 'package_gm.py')], cwd=root, check=True)
manifest = json.loads((root / 'gm-version.json').read_text(encoding='utf-8'))
version = manifest['version']
html_filename = f'GM Companion v{version}.html'
downloads = root / 'downloads'
downloads.mkdir(exist_ok=True)
timestamp = tuple(map(int, manifest['date'].split('-'))) + (0, 0, 0)
def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()
def archive(path, entries):
    with zipfile.ZipFile(path, 'w', compression=zipfile.ZIP_DEFLATED, compresslevel=9) as output:
        for name, source in sorted(entries):
            info = zipfile.ZipInfo(name, timestamp)
            info.compress_type = zipfile.ZIP_DEFLATED
            info.external_attr = 0o100644 << 16
            output.writestr(info, source.read_bytes())
app = downloads / f'GM-Companion-v{version}.zip'
source = downloads / f'GM-Companion-v{version}-Source.zip'
app_entries = [(html_filename, root / html_filename)] + [(name, root / name) for name in [ 'GM-README.md', 'GM-RELEASE-NOTES.md', 'LICENSE', 'Bestiary Core.json', 'gm-version.json']]
app_entries.append(('Faction Symbol.png', root / 'gm-faction-symbol.png'))
archive(app, app_entries)
extensions = {'.js', '.cjs', '.css', '.html', '.md', '.json', '.py', '.ps1', '.png', '.webp'}
source_entries = [(p.name, p) for p in root.iterdir() if p.is_file() and not (p.name.startswith('GM Companion v') and p.suffix == '.html') and (p.suffix in extensions or p.name in {'.gitattributes', '.gitignore', 'LICENSE'})]
source_entries += [(p.relative_to(root).as_posix(), p) for p in (root / 'qa').rglob('*') if p.is_file() and p.suffix in {'.cjs', '.js', '.md'}]
art_root = root / 'assets' / 'bestiary-art'
source_entries += [(p.relative_to(root).as_posix(), p) for p in art_root.rglob('*') if p.is_file() and (p.suffix in {'.json', '.md', '.txt'} or (p.parent.name in {'portraits', 'references'} and p.suffix == '.jpg'))]
archive(source, source_entries)
checksums = downloads / f'GM-Companion-v{version}-SHA256SUMS.txt'
checksum_files = [root / html_filename, root / 'GM Companion.html', root / 'gm-version.json', root / 'Bestiary Core.json', app, source]
checksums.write_text(''.join(f'{sha(p)}  {p.relative_to(root).as_posix()}\n' for p in checksum_files), encoding='utf-8', newline='\n')
assert sha(root / 'GM Companion.html') == manifest['sha256']
assert (root / html_filename).read_bytes() == (root / 'GM Companion.html').read_bytes()
with zipfile.ZipFile(app) as packaged:
    for name, file in app_entries:
        assert packaged.read(name) == file.read_bytes(), name
if '--verify' in sys.argv:
    staging = root / '.release'
    staging.mkdir(exist_ok=True)
    extracted = Path(tempfile.mkdtemp(prefix='verify-', dir=staging)).resolve()
    assert extracted.is_relative_to(staging.resolve())
    with zipfile.ZipFile(source) as packaged:
        for name in packaged.namelist():
            assert (extracted / name).resolve().is_relative_to(extracted)
        packaged.extractall(extracted)
    if (extracted / 'build-bestiary-art.cjs').exists():
        subprocess.run(['node', str(extracted / 'build-bestiary-art.cjs')], cwd=extracted, check=True)
        assert (extracted / 'gm-bestiary-art.js').read_bytes() == (root / 'gm-bestiary-art.js').read_bytes()
    subprocess.run([sys.executable, str(extracted / 'package_gm.py')], cwd=extracted, check=True)
    assert (extracted / 'GM Companion.html').read_bytes() == (root / 'GM Companion.html').read_bytes()
    assert (extracted / html_filename).read_bytes() == (root / html_filename).read_bytes()
    assert (extracted / 'gm-version.json').read_bytes() == (root / 'gm-version.json').read_bytes()
print(f'Verified GM Companion {version}: app ZIP, source ZIP, manifest, and SHA-256 checksums.')
