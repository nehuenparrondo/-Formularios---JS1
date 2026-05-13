const http = require("http");
const fs = require("fs");
const path = require("path");

const startPort = 3020;
const totalPoints = 3;
const rootDir = __dirname;

const contentTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8"
};

function resolverRuta(url, port) {
  const pathname = new URL(url, `http://localhost:${port}`).pathname;
  const archivo = pathname === "/" ? "index.html" : pathname.slice(1);
  return path.join(rootDir, archivo);
}

function crearServidor(point, port) {
  const server = http.createServer((req, res) => {
    const archivo = resolverRuta(req.url || "/", port);
    const rutaSegura = path.resolve(archivo).startsWith(path.resolve(rootDir));

    if (!rutaSegura) {
      res.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Acceso denegado");
      return;
    }

    fs.readFile(archivo, (error, data) => {
      if (error) {
        res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
        res.end("Archivo no encontrado");
        return;
      }

      const ext = path.extname(archivo);
      res.writeHead(200, {
        "Content-Type": contentTypes[ext] || "text/plain; charset=utf-8",
        "X-TP-Point": String(point)
      });
      res.end(data);
    });
  });

  server.listen(port, () => {
    console.log(`Punto ${point}: http://localhost:${port}`);
  });
}

for (let point = 1; point <= totalPoints; point += 1) {
  crearServidor(point, startPort + point - 1);
}
