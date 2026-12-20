"""Genera «Repaso transformador - para compartir.html»: toda la web en un solo archivo.
Uso: doble clic, o en una terminal:  python generar_para_compartir.py
Ejecútalo cada vez que cambien datos.js, temas.js, guias.js, estudio.js, index.html o la carpeta plano."""
import base64, os, re

os.chdir(os.path.dirname(os.path.abspath(__file__)))
leer = lambda p: open(p, encoding='utf-8').read()
def data_url(p, mime):
    return 'data:' + mime + ';base64,' + base64.b64encode(open(p, 'rb').read()).decode()

# Plano interactivo: sus scripts van dentro de su propia página
plano = leer('plano/index.html')
codigo = (leer('plano/ejercicios.js') + '\n' + leer('plano/laboratorio.js')).replace('</script', '<\\/script')
plano = plano.replace('<script defer src="ejercicios.js"></script>', '').replace('<script defer src="laboratorio.js"></script>', '')
plano = plano.replace('</body>', '<script>' + codigo + '</script></body>')

# Página principal: scripts e imágenes incrustados
h = leer('index.html')
for f in ('datos.js', 'temas.js', 'guias.js', 'estudio.js'):
    js = leer(f)
    if f == 'temas.js':
        js = re.sub(r'img/\w+\.png', lambda m: data_url(m.group(0), 'image/png'), js)
    h = h.replace(f'<script src="{f}"></script>', '<script>' + js.replace('</script', '<\\/script') + '</script>')
h = h.replace("frame.src='plano/index.html';",
              "frame.src='data:text/html;base64," + base64.b64encode(plano.encode()).decode() + "';")

open('Repaso transformador - para compartir.html', 'w', encoding='utf-8').write(h)
print('Listo: Repaso transformador - para compartir.html')
