"""Build the offline GM Companion without changing Character Forge artifacts."""
from pathlib import Path
import re, json, hashlib

root = Path(__file__).parent
html = (root / 'gm-index.html').read_text(encoding='utf-8-sig')
html = re.sub(r'<link rel="stylesheet" href="([^"]+)">', lambda m: '<style>' + (root / m[1]).read_text(encoding='utf-8-sig') + '</style>', html)
html = re.sub(r'<script src="([^"]+)"></script>', lambda m: '<script>' + (root / m[1]).read_text(encoding='utf-8-sig') + '</script>', html)
(root / 'GM Companion.html').write_text(html, encoding='utf-8', newline='\n')
print('Built standalone GM Companion.html')

# Keep companion build metadata independent of the upstream Forge release manifest.
manifest_path = root / 'gm-version.json'
manifest = json.loads(manifest_path.read_text()) if manifest_path.exists() else {'app': 'Zweihander Reforged GM Companion', 'version': '1.0.0', 'date': '2026-12-07'}
base = json.loads((root / 'version.json').read_text())['database']
base['schemaVersion'] = int(re.search(r'GM_SUPPORTED_SCHEMA\s*=\s*(\d+)', (root / 'gm-identity.js').read_text())[1])
release = json.loads(re.search(r'const GM_APP_RELEASE=(\{[^\n]+\});', (root / 'gm.js').read_text())[1])
versioned_html = root / f"GM Companion v{release['version']}.html"
versioned_html.write_bytes((root / 'GM Companion.html').read_bytes())
print('Built ' + versioned_html.name)
manifest.update(app=release['app'], version=release['version'], date=release['date'], channel=release['channel'], build='gm-v'+release['version'], database=base, sha256=hashlib.sha256((root / 'GM Companion.html').read_bytes()).hexdigest())
manifest_path.write_text(json.dumps(manifest, indent=2) + '\n', encoding='utf-8', newline='\n')
