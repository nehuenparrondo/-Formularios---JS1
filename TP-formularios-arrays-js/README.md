# TP Formularios, Arrays y LocalStorage

## Cómo iniciar

```bash
npm start
```

Luego abrir:

```text
Punto 1: http://localhost:3020
Punto 2: http://localhost:3021
Punto 3: http://localhost:3022
```

## Cumplimiento de consigna

- Punto 1: página dinámica sin recarga, carga usuarios y demuestra `getElementById`, `form.elements` y `FormData`.
- Punto 2: formulario de herramientas con 8 campos, opciones cerradas de herramienta/categoría/marca, precio final estimado por JavaScript y guardado en array usando `push`, `unshift` y `splice`.
- Punto 3: formulario de personas con validación JavaScript, edad calculada desde fecha de nacimiento, guardado en `localStorage`, mensajes visibles y listado de nombres completos.
- Cada punto se sirve en un puerto diferente.
- Los datos cargados y los valores escritos en los formularios quedan recordados con `localStorage`.
- La fecha de nacimiento no permite fechas futuras ni edades mayores a 110 años.
- Los campos numéricos se validan por JavaScript para evitar negativos y caracteres no numéricos.
- Tiene botón para activar y desactivar modo oscuro, recordado con `localStorage`.
- HTML, CSS y JavaScript están separados.
- Usa Bootstrap y DHTML.
- No usa `alert()`.
