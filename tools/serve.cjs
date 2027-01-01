// Server kecil untuk check-play.cjs dan check-offline.cjs. srv.up = false meniru internet yang putus.
const fs = require('fs'), http = require('http'), path = require('path');
const TYPES = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', png: 'image/png', webp: 'image/webp', woff2: 'font/woff2', json: 'application/json', webmanifest: 'application/manifest+json' };

exports.serve = root => new Promise(done => {
  const srv = { up: true };
  const server = http.createServer((req, res) => {
    if (!srv.up) return req.socket.destroy();
    let file = path.normalize(decodeURIComponent(req.url.split('?')[0])).replace('/game-bocil/', '');
    if (!file || file.endsWith('/')) file += 'index.html';
    fs.readFile(path.join(root, file), (error, data) => {
      res.writeHead(error ? 404 : 200, { 'Content-Type': TYPES[path.extname(file).slice(1)] || 'application/octet-stream' });
      res.end(data);
    });
  }).listen(0, '127.0.0.1', () => {
    srv.url = `http://localhost:${server.address().port}/game-bocil/`;
    srv.close = () => { server.closeAllConnections(); server.close(); };
    done(srv);
  });
});
