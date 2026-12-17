const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = 3000;
const root = fs.realpathSync(__dirname);

const mimeTypes = {
  ".html": "text/html",
  ".css": "text/css",
  ".js": "application/javascript",
  ".png": "image/png",
  ".ico": "image/x-icon",
};

function isPublicFile(filePath) {
  const relativePath = path.relative(root, filePath);
  return (
    relativePath === "index.html" ||
    ["css", "js", "images"].some((dir) =>
      relativePath.startsWith(`${dir}${path.sep}`)
    )
  );
}

const server = http.createServer((req, res) => {
  let pathname;
  try {
    pathname = decodeURIComponent(req.url.split("?")[0]);
  } catch (error) {
    res.writeHead(400);
    res.end("Bad Request");
    return;
  }

  if (!pathname.startsWith("/") || pathname.includes("\\") || pathname.includes("\0")) {
    res.writeHead(400);
    res.end("Bad Request");
    return;
  }

  const filePath = path.resolve(root, `.${pathname === "/" ? "/index.html" : pathname}`);
  if (!isPublicFile(filePath)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }

  const extname = path.extname(filePath);
  const contentType = mimeTypes[extname] || "application/octet-stream";

  fs.realpath(filePath, (err, realPath) => {
    if (err) {
      if (err.code === "ENOENT") {
        res.writeHead(404, { "Content-Type": "text/html" });
        res.end("<h1>404 Not Found</h1>", "utf-8");
      } else {
        res.writeHead(500);
        res.end("Server Error", "utf-8");
      }
      return;
    }
    if (!isPublicFile(realPath)) {
      res.writeHead(403);
      res.end("Forbidden");
      return;
    }

    fs.readFile(realPath, (readError, content) => {
      if (readError) {
        res.writeHead(readError.code === "ENOENT" ? 404 : 500);
        res.end(readError.code === "ENOENT" ? "Not Found" : "Server Error");
        return;
      }
      res.writeHead(200, { "Content-Type": contentType });
      res.end(content);
    });
  });
});

if (require.main === module) {
  server.listen(PORT, "127.0.0.1", async () => {
    console.log(`Server running at http://127.0.0.1:${PORT}/`);
    const open = (await import("open")).default; // Dynamically import the `open` package
    open(`http://127.0.0.1:${PORT}/`); // Automatically open the browser
  });
}

module.exports = server;
