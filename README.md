# Fruto de la tierra

Prototipo funcional de la app para encontrar café de especialidad, fincas de pequeños productores y asociaciones cafeteras cerca de donde estás, en Colombia.

## Cómo está armada

| Parte | Dónde vive | Quién la cambia |
|---|---|---|
| Pantallas y diseño | Este repositorio (`index.html`, `styles.css`, `app.js`) | Claude, a pedido tuyo |
| Cafés, fincas, asociaciones, historias y lecciones | Supabase, tablas `lugares`, `historias`, `lecciones`, `departamentos` | Tú, desde el Table Editor |
| Lugares que propone la gente | Supabase, tabla `propuestas` | Llegan desde la app; tú los revisas |
| Perfil, catas y guardados | Por ahora, en el celular de cada persona | La persona |
| Límites de municipios | `municipios.geojson` (DANE, MGN 2018) | Fijo |
| Mapa | OpenStreetMap con Leaflet | Fijo |

## Cómo agregar un lugar

1. Entra a supabase.com, abre el proyecto y ve a **Table Editor → lugares → Insert row**.
2. Llena al menos: `id` (sin espacios, por ejemplo `cafe-la-plaza-tena`), `departamento_id` (`cundinamarca`, `huila`, `narino` o `eje`), `tipo` (`cafe`, `finca` o `asociacion`), `nombre`, `municipio`, `lat` y `lng`.
3. `estado`: `ejemplo` si es inventado, `real_sin_visita` si es un dato público que no has visitado, `visitado` si ya lo verificaste en campo.
4. Para sacar `lat` y `lng`: en Google Maps mantén presionado el punto y copia los dos números que aparecen.
5. `whatsapp`: solo con permiso del lugar, en formato `573001234567`.
6. Para ocultar un lugar sin borrarlo, cambia `publicado` a `false`.

La app toma los cambios la próxima vez que se abre.

## Pendiente

- Cuentas de usuario con correo, para que perfil y catas queden en Supabase.
- Subir fotos nuevas desde Supabase Storage.
- Reemplazar los ejemplos ilustrativos por lugares visitados.
