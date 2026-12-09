"""Build the offline partner analytics workspace from the maintained modules."""
import base64
import json
import re
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / 'scripts/analytics-workspace'
DOCS = ROOT / 'docs'
MODULES = ['access', 'transfer', 'taxonomy', 'reports']


class SourceAssets(HTMLParser):
    def __init__(self):
        super().__init__()
        self.current = None
        self.chunks = []
        self.assets = {}

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == 'script' and attrs.get('type') == 'application/octet-stream':
            self.current = attrs.get('id')
            self.chunks = []

    def handle_data(self, data):
        if self.current:
            self.chunks.append(data)

    def handle_endtag(self, tag):
        if tag == 'script' and self.current:
            data = ''.join(self.chunks).strip()
            if data:
                self.assets[self.current] = data
            self.current = None


def main():
    assets = SourceAssets()
    assets.feed((DOCS / 'sources/product-layer-analytics-2026-12-08.html').read_text())
    if not all(key in assets.assets for key in ('tpl', 'tpl-tun')):
        raise ValueError('The original bank templates are missing.')
    vendor = SRC / 'vendor'
    css = '\n'.join((SRC / (name + '.css')).read_text() for name in ['workspace', *MODULES, 'learning'])
    for key, name in [('LATIN', 'latin'), ('CYR', 'cyrillic')]:
        font = base64.b64encode((vendor / f'inter-{name}.woff2').read_bytes()).decode('ascii')
        css = css.replace(f'/*@FONT_{key}@*/', font)
    hero = base64.b64encode((SRC / 'assets/layers.webp').read_bytes()).decode('ascii')
    css = css.replace('/*@HERO_IMAGE@*/', hero)
    figures = {'tunnel': 'tunnel.png', 'appsflyer': 'appsflyer.png', 'dwh': 'dwh.png',
               'amplitude': 'amplitude.png', 'profile': 'freedom-profile.jpeg'}
    references = DOCS / 'assets/analytics'
    for key, filename in figures.items():
        mime = 'image/jpeg' if filename.endswith('.jpeg') else 'image/png'
        data = base64.b64encode((references / filename).read_bytes()).decode('ascii')
        assets.assets['lesson-' + key] = f'data:{mime};base64,{data}'
    assets.assets['lesson-esim'] = base64.b64encode((references / 'esim-dashboard.html').read_bytes()).decode('ascii')
    source = (SRC / 'shell.html').read_text()
    scripts = [*MODULES, *('lessons/' + name for name in MODULES), 'onboarding', 'learning', 'workspace']
    js = '\n'.join((SRC / (name + '.js')).read_text() for name in scripts)
    def escape_script(script):
        return re.sub(r'</script', lambda _: r'<\/script', script, flags=re.I)
    for name, value in {
        'STYLES': css,
        'ASSETS': json.dumps(assets.assets),
        'JSZIP': escape_script((vendor / 'jszip-3.10.1.min.js').read_text()),
        'SCRIPTS': escape_script(js),
    }.items():
        source = source.replace(f'/*@{name}@*/', value)
    licenses = '\n\n'.join((vendor / f).read_text() for f in ['inter-LICENSE.txt','jszip-LICENSE.markdown'])
    source = source.replace('</body>', '<script type="text/plain" id="third-party-licenses">' + escape_script(licenses) + '</script>\n</body>')
    (DOCS / 'product-layer-analytics.html').write_text(source)


if __name__ == '__main__':
    main()
