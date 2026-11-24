# Migración de Supabase — pendiente de autorización

No se ha conectado, copiado ni modificado la base de datos de producción.

Cuando Erick indique que se puede comenzar, primero se decidirá si el portal nuevo reutiliza el proyecto de Supabase existente o si se trasladan los datos a otro proyecto. Publicar una interfaz nueva no requiere por sí solo mover la base de datos.

1. Inventariar tablas, vistas, funciones, RLS, autenticación, archivos, Edge Functions e integración OLFX CONNECT.
2. Crear y comprobar respaldos antes de cualquier cambio de datos.
3. Preparar un entorno de pruebas separado y definir correspondencias entre usuarios, cuentas e historiales, evitando duplicados.
4. Implementar y probar adaptadores de datos reales, sesiones, permisos y aislamiento por cuenta. El modo de muestra seguirá identificado como tal.
5. Comprobar recuentos, saldos, depósitos, operaciones, facturas, licencias, rebates y archivos.
6. Preparar un cambio de acceso y un plan de reversión; ejecutar el cambio definitivo únicamente cuando Erick lo indique.

Hasta entonces no se ejecutan scripts de Supabase, cambios de RLS, escrituras de prueba en producción ni actualizaciones del VPS.
