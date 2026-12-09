# Autenticación y acceso — F1-03

## Decisión

La aplicación utilizará **Google OAuth mediante Supabase Auth**. Cada usuario entrará con su cuenta Google habitual; no necesita una cuenta reservada al álbum ni una contraseña adicional. Google se utiliza únicamente para identificar al usuario durante el inicio de sesión.

No se habilitará el acceso anónimo ni el registro público. El catálogo compartido será de solo lectura para usuarios autenticados; las posesiones, el perfil y las preferencias serán privados por usuario.

## Alta restringida

La configuración de producción deberá seguir este orden:

1. Crear el proyecto Supabase únicamente con la guía y confirmación del usuario; mantener el plan Free y verificar región/costes antes de continuar.
2. Configurar Google como proveedor OAuth en Supabase y registrar en Google Cloud un cliente OAuth de tipo Web.
3. En Google Cloud, registrar el origen web de la aplicación y la URI de callback que indique el proyecto Supabase (https://<project-ref>.supabase.co/auth/v1/callback).
4. En Supabase, introducir el Client ID y Client Secret de Google y configurar las URLs de retorno permitidas de la aplicación.
5. Desactivar **Allow new users to sign up**. No dejar abierto el alta OAuth a cualquier cuenta Google.
6. Preaprovisionar las cuentas autorizadas mediante una operación administrativa segura, con sus direcciones Google verificadas. No enviar invitaciones por correo como requisito de acceso.
7. Comprobar que cada usuario inicia sesión con la misma dirección verificada que se preaprovisionó y que una cuenta no autorizada no puede crear un usuario nuevo.

La clave service_role y cualquier secreto OAuth permanecen exclusivamente en el entorno administrativo/proveedor; nunca en el frontend, variables VITE_*, Git ni registros del navegador. El frontend solo podrá utilizar la clave pública/publishable del proyecto.

## Recuperación y sesiones

- La recuperación de la cuenta Google corresponde a Google. La aplicación no tendrá contraseña propia ni flujo de restablecimiento por correo.
- Si se pierde definitivamente el acceso a la cuenta Google, no hay recuperación autónoma alternativa prevista en V1. El responsable del proyecto deberá verificar la identidad por un canal independiente antes de tramitar una sustitución administrativa de identidad; no se debe crear otra cuenta y transferir datos automáticamente.
- Supabase Auth gestionará la sesión y la renovación de tokens. La aplicación debe ofrecer cierre de sesión y no almacenar tokens OAuth de Google si no necesita acceder a APIs de Google.
- Revocar sesiones comprometidas se hará desde las herramientas administrativas de Supabase. Antes de producción se probará expiración, renovación y cierre de sesión en Android y escritorio.

## Políticas de datos

### Catálogo compartido

Las 15 tablas de catálogo/procedencia tienen RLS habilitado y una política de SELECT para authenticated. No se concede acceso a anon, ni escritura a authenticated. La escritura administrativa del catálogo queda fuera del cliente normal.

### Datos privados

user_collection_entry, user_profile y user_preferences:

- owner_id referencia auth.users(id) con ON DELETE CASCADE.
- owner_id usa auth.uid() como valor predeterminado.
- RLS permite SELECT, INSERT, UPDATE y DELETE únicamente cuando owner_id = auth.uid().
- La comprobación se aplica tanto a filas existentes (USING) como a filas nuevas/modificadas (WITH CHECK).
- Un borrado de cuenta elimina sus filas privadas mediante la FK. La eliminación de cuenta deberá exponerse en una iteración posterior con confirmación y exportación previa, conforme al plan de privacidad.

No se crea bucket ni política de Storage en F1-03: las fotografías propias y Wishlist están fuera de V1 por D-033/D-039. catalog_image pertenece al catálogo compartido, no al almacenamiento de fotos personales.

## Pruebas y alcance de la evidencia

scripts/test-postgres-schema.mjs prepara roles anon/authenticated y una implementación mínima de prueba de auth.uid() sobre PostgreSQL 17. Comprueba dos usuarios, CRUD propio, invisibilidad y no modificación cruzada, rechazo de owner_id falsificado, lectura autenticada del catálogo, denegación de escritura/lectura anónima y cascada al borrar un usuario.

**Límite importante:** estas son pruebas reales de PostgreSQL/RLS contra un shim de los roles y la función de Supabase; no ejecutan Supabase Auth, Google OAuth, JWT reales, Storage ni el proyecto cloud. Antes de producción habrá que ejecutar pruebas adicionales contra una instancia local/de prueba de Supabase y validar el flujo OAuth real.

## Costes y dependencias

Google OAuth y Supabase Auth están incluidos en el candidato Supabase Free y no requieren SMTP para iniciar sesión. No se presupone que cualquier servicio externo futuro (correo administrativo, dominio, hosting u otros) sea gratuito. El plan Free puede pausar proyectos inactivos; no se añadirá un keep-alive ni se relajará RLS para evitarlo.
