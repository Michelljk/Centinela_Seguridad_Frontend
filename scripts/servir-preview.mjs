// Vista previa de la compilación de producción: sirve dist/ y reenvía /api a la API.
// Sustituye al proxy de Vite cuando se quiere revisar el sitio ya compilado.
import { createServer } from 'node:http';
import { request as peticion } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, resolve } from 'node:path';

const PUERTO = Number(process.env.PUERTO || 3105);
const DESTINO = process.env.API_DESTINO || 'http://127.0.0.1:4100';
const RAIZ = resolve(process.env.DIST || 'dist');
const TIPOS = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
};

const servirEstatico = async (req, res, ruta) => {
  // normalize cierra cualquier intento de salirse de la carpeta dist
  const limpio = normalize(decodeURIComponent(ruta.split('?')[0])).replace(/^(\.\.[/\\])+/, '');
  let archivo = join(RAIZ, limpio);
  if (!archivo.startsWith(RAIZ)) {
    res.writeHead(403).end('Prohibido');
    return;
  }
  try {
    const info = await stat(archivo);
    if (info.isDirectory()) archivo = join(archivo, 'index.html');
  } catch {
    archivo = join(RAIZ, 'index.html'); // navegación por fragmento: siempre index.html
  }
  const cuerpo = await readFile(archivo).catch(() => null);
  if (!cuerpo) {
    res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }).end('No existe el archivo');
    return;
  }
  res.writeHead(200, {
    'content-type': TIPOS[extname(archivo).toLowerCase()] || 'application/octet-stream',
    'cache-control': archivo.includes('/assets/') ? 'public, max-age=31536000, immutable' : 'no-cache',
  });
  res.end(cuerpo);
};

const reenviarApi = (req, res) => {
  const trozos = [];
  req.on('data', (t) => {
    trozos.push(t);
    if (Buffer.concat(trozos).length > 9 * 1024 * 1024) req.destroy();
  });
  req.on('end', () => {
    const cuerpo = Buffer.concat(trozos);
    const origen = new URL(DESTINO + req.url);
    const proxy = peticion(origen, {
      method: req.method,
      headers: { ...req.headers, host: origen.host, 'x-forwarded-for': req.socket.remoteAddress },
    }, (aguas) => {
      const pedazos = [];
      aguas.on('data', (t) => pedazos.push(t));
      aguas.on('end', () => {
        const cabeceras = { ...aguas.headers };
        delete cabeceras['transfer-encoding'];
        res.writeHead(aguas.statusCode ?? 502, cabeceras).end(Buffer.concat(pedazos));
      });
    });
    proxy.on('error', () => res.writeHead(502, { 'content-type': 'application/json' })
      .end(JSON.stringify({ error: 'La API no responde. Levanta el backend en 4100.' })));
    proxy.end(cuerpo.length ? cuerpo : undefined);
  });
};

createServer((req, res) => {
  if (req.url.startsWith('/api/') || req.url.startsWith('/uploads/')) return reenviarApi(req, res);
  return servirEstatico(req, res, req.url).catch((error) => {
    res.writeHead(500, { 'content-type': 'text/plain' }).end(`Error: ${error.message}`);
  });
}).listen(PUERTO, '0.0.0.0', () => console.log(`Vista previa en http://0.0.0.0:${PUERTO} (API → ${DESTINO})`));
