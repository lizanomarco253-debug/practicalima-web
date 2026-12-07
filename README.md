# PrácticaLima — Web

Interfaz web de la bolsa de prácticas pre-profesionales de la Universidad de Lima (Proyecto Integrador, Programación Web, Grupo 3).

- **Web desplegada:** https://proyecto-pw-4xad.vercel.app
- **API que consume:** https://proyecto-pw-pearl.vercel.app
- **Tecnologías:** React, Vite, React Router, Context

## Ejecución local

```bash
npm install
npm run dev
```

En desarrollo la web usa el API local (`http://localhost:3005`); en producción usa el API desplegado. Se puede cambiar con la variable `VITE_API_URL`.

## Despliegue en Vercel

Importar el repositorio (Vercel detecta Vite). `vercel.json` redirige todas las rutas a `index.html`.

## Cuentas de prueba

- Estudiante: `mariana.quispe@aloe.ulima.edu.pe` / `ulima123`
- Empresa: `empresa@andesperu.example` / `empresa123`

## Integrantes

Ali Guillen Adrian · Aguayo Diego · Beltran Sebastian · Espinar Matias · Lizano Marco
