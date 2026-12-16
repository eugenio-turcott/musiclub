# Desarrollo de Musiclub

Usa Node.js 22 y `npm ci`. Copia `.env.example` a `.env.local` y configura un proyecto de Supabase de desarrollo; las migraciones de `supabase/migrations/` requieren revisar sus dependencias sobre el esquema existente.

| Configuración | Uso |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Conexión pública y políticas de acceso |
| `SUPABASE_SERVICE_ROLE_KEY` | Tareas privadas del servidor |
| `SPOTIFY_CLIENT_ID`, `SPOTIFY_CLIENT_SECRET` | Consultas musicales del servidor |
| `ADMIN_EMAILS`, `CRON_SECRET` | Administración y trabajos programados |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM` | Correos autorizados |

Conserva los secretos fuera de Git y de las variables `NEXT_PUBLIC_*`. Las variables `REACT_APP_*` aún presentes son compatibilidad heredada.

```sh
npm run dev
npm run test:critical
npm run test:browser
npm run build
```

Las pruebas de navegador usan datos ficticios en los puertos 3101 y 54329. `PLAYWRIGHT_CHANNEL=chrome` permite usar Chrome instalado; `PLAYWRIGHT_CLOUDFLARE=1` comprueba el entorno local de Workers. La integración continua separa escritorio y móvil y conserva ambos informes.

La publicación real usa Cloudflare Workers con OpenNext, caché R2 y Durable Objects. GitHub Deployments registra esa publicación; no representa otro servidor. Sólo se registra éxito después de comprobar Cloudflare y la versión pública.

En V.12.10.3, el lockfile actualiza únicamente `semver` de 7.8.5 a 7.8.6, dentro del rango admitido por Sharp. Corrige [GHSA-rfgr-cjwv-66j6](https://github.com/advisories/GHSA-rfgr-cjwv-66j6); la auditoría de dependencias vuelve a quedar sin vulnerabilidades.

El mantenimiento de discografías trabaja en lotes de hasta 120 artistas, cuatro veces al día, con un presupuesto de veinte minutos para el refresco. Prioriza los pendientes más antiguos y respeta las reservas y las fechas vigentes; así el siguiente lote continúa donde corresponde sin depender del orden alfabético.

Las fichas públicas se calculan en el servidor. Las preferencias, predicciones y datos propios conservan sus permisos privados. Los cambios de esquema se revisan por separado de la presentación de la web.

Consulta [versiones](releases.md), [géneros](release-genres.md), [la edición anual](annual-2026.md) y [reseñas relacionadas, discos y paletas](release-experience.md) para el mantenimiento específico.

En V.12.3.7, React Router DOM y React Router quedan fijados en 7.18.5 y el lockfile incorpora glob 14.0.7. Se conserva OpenNext 1.20.14. Estas actualizaciones compatibles corrigen los avisos de [React Router](https://github.com/remix-run/react-router/releases/tag/react-router%407.18.5) y [glob](https://github.com/advisories/GHSA-qxr8-q827-836c) que detectó la integración continua el 1 de diciembre; la auditoría posterior reporta cero vulnerabilidades.

## Dependencias de la publicación V.12.5.0

La revisión del 1 de diciembre de 2026 detectó alertas en dependencias transitivas de las herramientas de compilación. Los `overrides` conservan las versiones principales de OpenNext y Wrangler y requieren las correcciones de `minimatch` (desde 11.0.8), `terser` (desde 5.51.3) y `ws` (desde 8.23.0). El lockfile fija las versiones verificadas; `npm ci` reproduce el mismo árbol en CI.

Referencias: [minimatch](https://github.com/advisories/GHSA-c859-jr93-m5j4), [terser](https://github.com/advisories/GHSA-6jpm-p5cq-9q44), [ws](https://github.com/advisories/GHSA-37g9-w4hg-h9qr).

Al actualizar estos paquetes, comprobar `npm audit --audit-level=moderate`, `npm run test:critical` y el despliegue de Cloudflare con las pruebas de navegación. Mantener la revisión de seguridad activa.

Las insignias comparten dibujos y encuadres ópticos entre la interfaz y el canvas. Después de cambiar sus figuras, ejecutar `npm run badges:artwork` para regenerar `src/utils/badgeGlyphBounds.cjs`; las pruebas comprueban que todas tengan un encuadre medido.

### Concordancia del tipo de release

La discografía conserva las variantes originales por proveedor. Una clasificación distinta requiere coincidencia completa de pistas, orden, discos, fecha compatible y duraciones dentro de 2.5 segundos (o identificadores de grabación verificados). Las pistas parciales, diferencias de edición y conflictos de ISRC no autorizan una unión. La evidencia de tipo cuenta una vez por plataforma, con peso 70 para Spotify y 6 para cada fuente restante. El contenedor genérico de Spotify no invalida la etiqueta EP confirmada por las fuentes específicas. La ficha del club mantiene sus IDs y reseñas; no se borran ni reasignan filas. El mantenimiento revisa hasta 40 perfiles pendientes por ejecución, con prioridad a los aún no comprobados y guardado condicionado a updated_at.
