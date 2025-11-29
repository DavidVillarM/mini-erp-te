# Mini ERP – Login + Lista de Productos (Tecnologías Emergentes)

## 1. Descripción general

Pequeña aplicación web estática que:

- Permite autenticarse contra el Mini ERP usando email y password.
- Después del login, guarda el token y los datos del usuario en `localStorage`.
- Permite obtener y mostrar la lista de productos desde la API del ERP.
- Está desplegada automáticamente en **GitHub Pages** utilizando **GitHub Actions**.

## 2. Requisitos técnicos

- Node.js + npm instalados.
- Repositorio público en GitHub.

## 3. Scripts de npm

```bash
npm install      # (no instala dependencias adicionales, pero deja preparado el proyecto)
npm run build   # copia index.html, styles.css y main.js a la carpeta dist/
