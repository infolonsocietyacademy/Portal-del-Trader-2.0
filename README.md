# Portal del Trader 2.0 · OLON Society Academy

Desarrollo independiente del portal nuevo, separado de `infolonsocietyacademy/Portal-del-estudiante`.

## Estado

- Base: versión privada 11, commit `c3d5fbf7cb22a1fe29d2d1f5334aabc1170ff1a8`.
- Inicio con perfil y portada, temas claro/oscuro, navegación por sección, calendario, historial, academia, administración y diseño de Copy Trading.
- Datos de muestra guardados localmente en el navegador. Las cuentas MT5 y el Copy Trading no ejecutan operaciones reales.
- Supabase de producción no está configurado ni conectado. No se incluyen sus claves, funciones, migraciones ni datos de alumnos.
- Sin flujos automáticos de despliegue, sincronización del VPS o cambios en el portal anterior.
- El código no sustituye el control de acceso: mantener el repositorio privado y cualquier vista de prueba restringida al propietario.

## Desarrollo

Requiere Node.js 22 o posterior, sin instalar dependencias para construir o ejecutar las pruebas actuales.

```sh
npm run build
npm test
python3 -m http.server 8080 --directory dist
```

Abrir `http://localhost:8080`. Los archivos editables están en `design-proposals/`; `scripts/build.mjs` prepara únicamente la aplicación 2.0 en `dist/`.

El almacenamiento local conserva la clave `olon.portal.v2.workspace.1`. Cambiar de dominio no transfiere automáticamente el perfil ni los datos de muestra guardados en otro origen.

## Integraciones pendientes

La conexión de usuarios, cuentas, licencias, pagos, notificaciones, archivos y estadísticas reales se hará después de la autorización explícita de Erick. Consultar [MIGRACION_SUPABASE.md](MIGRACION_SUPABASE.md).

La referencia visual y funcional de la versión privada está documentada en [PREVIEW.md](PREVIEW.md). Sus verificaciones históricas corresponden a la vista privada original; este repositorio tiene sus propias pruebas.
