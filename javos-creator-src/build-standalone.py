#!/usr/bin/env python3
"""
Build a self-contained HTML file from the Vite build output.
Inlines CSS, JS, and converts public image references to Base64 data URIs.
"""
import base64, glob, os, re

DIST = os.path.join(os.path.dirname(__file__), 'dist')
PUBLIC = os.path.join(os.path.dirname(__file__), 'public')
OUTPUT = os.path.join(os.path.dirname(__file__), '..', 'mnt', 'outputs', 'javos-app.html')

# Read built files
css_files = glob.glob(os.path.join(DIST, 'assets', '*.css'))
js_files = glob.glob(os.path.join(DIST, 'assets', '*.js'))

css_content = ''
for f in css_files:
    with open(f, 'r') as fh:
        css_content += fh.read()

js_content = ''
for f in js_files:
    with open(f, 'r') as fh:
        js_content += fh.read()

# Convert public images to base64 and replace references in JS
image_files = glob.glob(os.path.join(PUBLIC, '*.png')) + glob.glob(os.path.join(PUBLIC, '*.jpg'))
for img_path in image_files:
    filename = os.path.basename(img_path)
    with open(img_path, 'rb') as fh:
        b64 = base64.b64encode(fh.read()).decode('utf-8')
    ext = filename.rsplit('.', 1)[-1].lower()
    mime = 'image/png' if ext == 'png' else 'image/jpeg'
    data_uri = f'data:{mime};base64,{b64}'
    # Replace various reference patterns
    js_content = js_content.replace(f'/{filename}', data_uri)
    js_content = js_content.replace(f'"./{filename}"', f'"{data_uri}"')
    js_content = js_content.replace(f"'./{filename}'", f"'{data_uri}'")

# Also handle favicon
favicon_path = os.path.join(PUBLIC, 'favicon.png')
favicon_b64 = ''
if os.path.exists(favicon_path):
    with open(favicon_path, 'rb') as fh:
        favicon_b64 = base64.b64encode(fh.read()).decode('utf-8')

html = f'''<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>JavoS - Criador de Jogos Educacionais</title>
  {f'<link rel="icon" type="image/png" href="data:image/png;base64,{favicon_b64}">' if favicon_b64 else ''}
  <style>{css_content}</style>
</head>
<body>
  <div id="root"></div>
  <script type="module">{js_content}</script>
</body>
</html>'''

os.makedirs(os.path.dirname(OUTPUT), exist_ok=True)
with open(OUTPUT, 'w', encoding='utf-8') as fh:
    fh.write(html)

size_kb = os.path.getsize(OUTPUT) / 1024
print(f"✅ Self-contained HTML generated: {OUTPUT}")
print(f"   Size: {size_kb:.1f} KB")
