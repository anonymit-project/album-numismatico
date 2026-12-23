# Autenticación y acceso — F1-03

## Decisión

La aplicación utiliza Google OAuth mediante Supabase Auth. Cada usuario entra con su cuenta Google habitual; no necesita una cuenta reservada al álbum ni una contraseña adicional. Google se utiliza únicamente para identificar al usuario durante el inicio de sesión.

Se permitirá el registro público mediante Google OAuth: cualquier persona podrá crear una cuenta con su cuenta Google habitual. No se habilitará el acceso anónimo. El catálogo compartido será de solo lectura para usuarios autenticados; las posesiones, el perfil y las preferencias serán privados por usuario.

## Integración frontend incorporada

- Dependencia directa fijada a `@supabase/supabase-js@2.120.0`; `package-lock.json` conserva la instalación reproducible mediante `npm ci`.
- Cliente único en `src/auth/supabase.ts`, creado solo cuando la configuración es válida.
- Variables públicas de compilación: `VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY`. Plantilla versionada en `.env.example`; el archivo real `.env.local` está excluido por Git.
- Se rechazan claves con formato secret/service_role y URL remotas sin HTTPS. Se permite HTTP únicamente para localhost.
- `AuthProvider` escucha los eventos de Supabase Auth, recupera la sesión existente y limpia la suscripción al desmontar.
- Supabase mantiene la sesión en almacenamiento del navegador y renueva tokens automáticamente; el cliente detecta el retorno OAuth en la URL.
- Inicio de sesión Google con redirección al origen actual y cierre de sesión.
- Toda la aplicación queda detrás de la comprobación de sesión. Sin configuración, con configuración inválida, mientras se comprueba la sesión o sin usuario autenticado se muestran estados separados y no se monta la navegación privada.

No se solicitan ni almacenan tokens de acceso de Google para APIs externas. La clave publicable es visible en el navegador por diseño y no sustituye RLS. Nunca incluir una clave secret/service_role ni secretos OAuth en variables `VITE_*`.

## Configuración del proyecto Supabase

1. Copiar `.env.example` a `.env.local`.
2. Introducir la URL del proyecto y su clave publicable (preferentemente `sb_publishable_...`) desde el panel de Supabase.
3. En el proveedor Google de Supabase, configurar el Client ID/Secret y la URI callback que muestre el panel.
4. Añadir el origen local (por ejemplo `http://localhost:5173`) a las URLs de retorno permitidas de Supabase.
5. Reiniciar Vite después de cambiar variables de entorno.

## Registro público

La configuración de producción deberá seguir este orden:

1. Crear el proyecto Supabase únicamente con la guía y confirmación del usuario; mantener el plan Free y verificar región/costes antes de continuar.
2. Configurar Google como proveedor OAuth en Supabase y registrar en Google Cloud un cliente OAuth de tipo Web.
3. En Google Cloud, registrar el origen web de la aplicación y la URI de callback que indique el proyecto Supabase (`https://<project-ref>.supabase.co/auth/v1/callback`).
4. En Supabase, introducir el Client ID y Client Secret de Google y configurar las URLs de retorno permitidas de la aplicación.
5. Mantener habilitado **Allow new users to sign up** para permitir el alta autónoma de cualquier cuenta Google.
6. Comprobar que una cuenta Google nueva puede completar el registro y crear su identidad en Supabase Auth.
7. Verificar que el alta pública no concede acceso anónimo, privilegios administrativos ni acceso a datos privados de otros usuarios; RLS sigue siendo la frontera de seguridad.

La clave service_role y cualquier secreto OAuth permanecen exclusivamente en el entorno administrativo/proveedor; nunca en el frontend, variables VITE_*, Git ni registros del navegador. El frontend solo utiliza la clave publicable del proyecto.

## Recuperación y sesiones

- La recuperación de la cuenta Google corresponde a Google. La aplicación no tendrá contraseña propia ni flujo de restablecimiento por correo.
- Si se pierde definitivamente el acceso a la cuenta Google, no hay recuperación autónoma alternativa prevista en V1. El responsable del proyecto deberá verificar la identidad por un canal independiente antes de tramitar una sustitución administrativa de identidad; no se debe crear otra cuenta y transferir datos automáticamente.
- Supabase Auth gestiona la sesión y la renovación de tokens. La aplicación ofrece cierre de sesión y no almacena tokens OAuth de Google si no necesita acceder a APIs de Google.
- Revocar sesiones comprometidas se hará desde las herramientas administrativas de Supabase. Antes de producción se probará expiración, renovación y cierre de sesión en Android y escritorio.

## Políticas de datos

### Catálogo compartido

La migración `20261209000000_auth_rls.sql` configura RLS en las 15 tablas de catálogo/procedencia y una política de SELECT para `authenticated`. No concede acceso a `anon` ni escritura a `authenticated`. La escritura administrativa del catálogo queda fuera del cliente normal. **Despliegue confirmado:** RLS está habilitado en las 15 tablas de catálogo/procedencia y la política SELECT para authenticated está activa. El acceso anónimo y la escritura de clientes están revocados.

### Datos privados

user_collection_entry, user_profile y user_preferences:

- owner_id referencia auth.users(id) con ON DELETE CASCADE.
- owner_id usa auth.uid() como valor predeterminado.
- RLS permite SELECT, INSERT, UPDATE y DELETE únicamente cuando owner_id = auth.uid().
- La comprobación se aplica tanto a filas existentes (USING) como a filas nuevas/modificadas (WITH CHECK).
- Un borrado de cuenta elimina sus filas privadas mediante la FK. La eliminación de cuenta deberá exponerse en una iteración posterior con confirmación y exportación previa, conforme al plan de privacidad.

No se crea bucket ni política de Storage en F1-03: las fotografías propias y Wishlist están fuera de V1 por D-033/D-039. catalog_image pertenece al catálogo compartido, no al almacenamiento de fotos personales.

## Pruebas y alcance de la evidencia

Se añaden pruebas unitarias de configuración para ausencia de variables, configuración parcial, URL HTTPS, localhost, rechazo de URL remota insegura y rechazo de claves privilegiadas. La integración con Google/Supabase real no se puede probar sin el proyecto y las credenciales.

La suite PostgreSQL existente prepara roles anon/authenticated y una implementación mínima de prueba de auth.uid() sobre PostgreSQL 17. Comprueba dos usuarios, CRUD propio, invisibilidad y no modificación cruzada, rechazo de owner_id falsificado, lectura autenticada del catálogo, denegación de escritura/lectura anónima y cascada al borrar un usuario.

**Límite importante:** las pruebas PostgreSQL simulan roles y auth.uid(); no ejecutan Supabase Auth, Google OAuth ni JWT reales. Como complemento, el 2026-12-23 se verificó con JWT reales emitidos por Supabase Auth el aislamiento bidireccional de lectura en `user_profile`: cada una de las dos cuentas obtuvo HTTP 200 y una fila para su propio perfil, y HTTP 200 con cero filas para el perfil ajeno. Los perfiles temporales de prueba se eliminaron y se confirmó que no quedaban registros. Esto no demuestra todavía el CRUD completo ni el rechazo real de escrituras cruzadas o de `owner_id` falsificado.

## Costes y dependencias

El SDK es MIT y no implica coste de licencia. Google OAuth y Supabase Auth están incluidos en el candidato Supabase Free; no se presupone que cualquier servicio externo futuro (correo administrativo, dominio, hosting u otros) sea gratuito. El plan Free puede pausar proyectos inactivos; no se añade keep-alive ni se relaja RLS para evitarlo.

## Estado

F1-03 continúa abierto. Google OAuth, registro público y persistencia de sesión están probados. Las cuatro migraciones están desplegadas en el proyecto Supabase. Se verificaron 18 tablas con RLS, 3 políticas privadas, 15 políticas de catálogo y revocación de TRUNCATE/REFERENCES/TRIGGER a authenticated en las tablas privadas. El 2026-12-23 quedó probado con JWT reales el aislamiento bidireccional de lectura de perfiles entre las dos cuentas: cada una ve una fila propia y cero filas ajenas. Los perfiles temporales se limpiaron y se verificó que no quedaban. Aún faltan pruebas reales de CRUD, escrituras cruzadas, falsificación de owner_id y permisos del catálogo.

Durante el despliegue se detectó y corrigió un privilegio TRUNCATE heredado por authenticated, que habría permitido vaciar tablas privadas sin quedar limitado por RLS. La tercera migración revoca todos los privilegios previos y concede únicamente SELECT/INSERT/UPDATE/DELETE.

Se fijó explícitamente `search_path = pg_catalog, public, pg_temp` en las dos funciones de trigger; el Security Advisor dejó de señalarlas. Permanece el aviso de protección contra contraseñas filtradas desactivada, que afecta a autenticación por contraseña y no al flujo Google OAuth utilizado por la aplicación.
