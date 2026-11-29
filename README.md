# Portal del Trader 2.0 · OLON Society Academy

Desarrollo independiente del portal nuevo, separado de `infolonsocietyacademy/Portal-del-estudiante`.

## Estado

- Base: versión privada 11, commit `c3d5fbf7cb22a1fe29d2d1f5334aabc1170ff1a8`.
- Inicio con perfil y portada, temas claro/oscuro, navegación por sección, calendario, historial, academia, administración y diseño de Copy Trading.
- Datos de muestra guardados localmente en el navegador. Las cuentas MT5 y el Copy Trading no ejecutan operaciones reales.
- Supabase de producción no está configurado ni conectado. No se incluyen sus claves, funciones, migraciones ni datos de alumnos.
- Publicación automática en GitHub Pages al actualizar `main`: construye `dist/`, ejecuta las pruebas y publica únicamente la aplicación 2.0.
- Vista pública con datos de muestra. No introducir credenciales ni datos reales de alumnos en el código.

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

## Vista web

[Ver Portal del Trader 2.0](https://infolonsocietyacademy.github.io/Portal-del-Trader-2.0/)

Conserva el diseño de la versión privada 11 de ChatGPT. Los datos locales del enlace privado no se transfieren entre dominios. La publicación no conecta Supabase ni ejecuta operaciones reales.

## Acceso (vista previa)

La página de entrada incluye iniciar sesión, crear cuenta (nombre real, correo y confirmación de contraseña) y recuperar acceso. Mantiene el estilo del portal y ofrece **Explorar la demo** por separado. Los formularios validan los campos, pero no crean usuarios, no envían correos y no guardan contraseñas. Desde la demo se puede volver a la pantalla de acceso.

`design-proposals/portal-auth-model.mjs` prepara un adaptador para las operaciones de Supabase Auth; no tiene cliente ni configuración activos. Antes de habilitarlo hay que elegir el proyecto, configurar los enlaces de confirmación y recuperación, completar el cambio de contraseña y las sesiones, y aplicar permisos y aislamiento de datos. El portal tras el botón de demo sigue mostrando únicamente los datos de muestra originales; la pantalla de acceso no constituye una barrera de seguridad para datos reales.
