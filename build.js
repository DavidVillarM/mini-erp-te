// build.js – Copia archivos estáticos a la carpeta dist/

const fs = require("fs");
const path = require("path");

const filesToCopy = ["index.html", "styles.css", "main.js"];
const distDir = path.join(__dirname, "dist");

if (!fs.existsSync(distDir)) {
  fs.mkdirSync(distDir);
}

for (const file of filesToCopy) {
  const src = path.join(__dirname, file);
  const dest = path.join(distDir, file);
  fs.copyFileSync(src, dest);
}

console.log("✅ Archivos copiados a dist/");
