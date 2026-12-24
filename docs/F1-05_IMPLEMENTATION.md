# F1-05 — Plan de implementación

Actualizado: 2026-12-24. Estado: implementación fusionada y migración aplicada; validación funcional y aislamiento real pendientes.

## 0. Avance de implementación (2026-12-23)

- La migración inicial de D-044 desplegó unicidad propietario/diseño/emisión. PR #6 fusionada (`0f88b5a3f12a01dec330a05aaf4ee5b1a342c7f9`) y migración `20261224101324_collection_entry_visual_design_uniqueness` aplicada en Supabase. Verificado índice único propietario/diseño y retirada de los índices D-044.
- Capa tipada de acceso a catálogo, posesiones y preferencias añadida.
- Álbum y Buscar conectados a los datos reales; CRUD inicial, filtros, progreso por diseños y preferencias persistentes implementados. Corrección D-045 elimina la selección/listado de emisiones anuales y permite una sola posesión por diseño visual.
- Pruebas unitarias de filtrado/progreso y pruebas PostgreSQL de unicidad parcial añadidas.
- **CI:** Frontend CI #153 SUCCESS (lint, typecheck, tests unitarios, build e integración PostgreSQL). La prueba de base de datos incluye unicidad visual y dos identidades simuladas.
- **Pendiente:** validar en navegador y probar aislamiento real de posesiones/preferencias con dos cuentas. No declarar F1-05 cerrada.

## 1. Estado real auditado

- GitHub `main`: `14716c34aa01f7724dcf5b1c0ba1a6a8ba27007e`, último commit `docs: finalize Spanish euro catalogue status`. El commit de catálogo citado en el relevo ya tiene commits posteriores.
- Supabase `cjwbupbdwnekngbgdfok`: proyecto operativo.
- Catálogo: 2 monedas, 28 fuentes, 68 caras, 60 diseños, 245 emisiones y 2.007 evidencias. Los 60 diseños corresponden a España: 44 de euro y 16 de peseta; 229 emisiones euro y 16 de peseta.
- `user_collection_entry`: tabla vacía, RLS habilitada, FK a `auth.users`, `owner_id DEFAULT auth.uid()`, CRUD solo para `authenticated` y política de propietario `auth.uid() = owner_id`.
- `user_preferences`: tabla vacía, RLS habilitada y política equivalente de propietario.
- Frontend: vistas Álbum y Buscar todavía son estados vacíos. Supabase client y AuthProvider están configurados y la aplicación solo renderiza vistas tras autenticar.
- El esquema ya contiene los campos necesarios para posesiones: diseño, emisión opcional, cantidad, año específico, conservación y notas. Adquisición, ubicación física y valoración quedan fuera de F1-05 según D-033.

## 2. Alcance de F1-05

Implementar exclusivamente:
1. Consulta del catálogo disponible y búsqueda global básica.
2. Álbum en cuadrícula/lista con selector de emisor, filtros de tipo y posesión y orden natural por denominación.
3. Alta, edición y eliminación de posesiones; cantidad, año concreto opcional como dato secundario, conservación opcional y notas privadas. No se registra una emisión anual como posesión independiente.
4. Indicadores por emisor y moneda, contando diseños distintos poseídos y mostrando el denominador del catálogo conocido.
5. Persistencia sincronizada de filtros/preferencias por usuario.

No implementar fotos, adquisición, ubicación física, valoración, FX, importación/exportación, wishlist, mapa ni funciones sociales.

## 3. Modelo de interacción y datos

- El diseño (`catalog_design`) es la unidad visual y de progreso, definida por anverso y reverso (D-002). La emisión (`catalog_issue`) documenta año/serie/valor facial y otros datos históricos, pero no es una unidad coleccionable ni se selecciona al registrar una posesión.
- Una posesión es una única fila privada por propietario/diseño visual en `user_collection_entry`; `quantity` no incrementa el progreso. El año específico es metadato opcional y no crea otra ficha.
- Un diseño sin posesión se presenta como «Sin registrar» o «Me falta» en el contexto del álbum, pero la interfaz debe dejar claro que solo describe el inventario registrado frente al catálogo incorporado, no una afirmación sobre la colección mundial.
- Los diseños sin fotografía usan una ficha neutra; no se incorporan imágenes sin licencia.
- Las consultas de datos privados no pasan `owner_id` desde el cliente: se usa el valor por defecto `auth.uid()` y RLS.
- Las preferencias se guardan en `user_preferences`; no se crean preferencias globales ni se usa almacenamiento local como fuente de verdad.

## 4. Secuencia técnica propuesta

1. Crear una capa tipada de acceso a catálogo/colección/preferencias con consultas Supabase y estados de carga/error/vacío.
2. Implementar Álbum conectado a datos reales: selector de emisor, filtros, cuadrícula/lista y progreso.
3. Implementar CRUD de posesiones, con validación de cantidad, año opcional, conservación 1–5 y notas. La base de datos impone unicidad por propietario/diseño.
4. Implementar Buscar reutilizando la misma capa de catálogo y abrir/gestionar la ficha de pieza desde los resultados.
5. Persistir preferencias y filtros; recuperar valores al iniciar sesión y sincronizarlos mediante Supabase.
6. Añadir tests unitarios de lógica de filtrado/progreso/validación y pruebas de integración PostgreSQL/RLS; ejecutar lint, typecheck, tests, build y CI.

## 5. Puntos de atención detectados

- La unicidad lógica se ha resuelto mediante D-045 e índice único estricto por propietario/diseño desplegado. El cliente no envía owner_id; se usa auth.uid() y RLS.
- El catálogo euro tiene 44 diseños y 229 emisiones; peseta tiene 16 diseños y 16 emisiones. La UI debe ordenar por valor facial de forma numérica/racional, no alfabética, y no confundir emisiones con diseños.
- Las emisiones se conservan como documentación histórica del catálogo, pero no se exponen como unidades coleccionables ni se seleccionan al registrar una posesión.
- La consulta del catálogo debe ser solo lectura para el cliente autenticado. No añadir políticas de escritura al catálogo.
- Verificar comportamiento real de RLS de posesiones y preferencias con dos usuarios durante F1-05; no basta con que las políticas existan.

## 6. Criterios de aceptación

- Álbum y Buscar muestran registros reales del catálogo español sin datos ficticios.
- Filtros, orden y búsqueda producen resultados coherentes y conservan sus preferencias al cerrar sesión y volver a entrar.
- Se puede añadir, editar y eliminar una posesión; cantidad, año específico opcional, conservación y notas persisten.
- El progreso cuenta diseños visuales distintos, nunca cantidad de ejemplares ni emisiones/años como diseños separados.
- Un usuario no puede leer ni modificar posesiones o preferencias de otro; se comprueba desde la aplicación con dos cuentas.
- Se muestran correctamente carga, error, catálogo vacío y colección vacía.
- CI pasa lint, typecheck, tests, build e integración PostgreSQL. F1-05 solo se cierra tras actualizar documentación y verificar el flujo en la aplicación.

## 7. Fuera de alcance y siguiente paso

No modificar el catálogo ni reabrir F1-04. No desplegar a producción ni contratar servicios. Siguiente: validar CI y UI; completar pruebas reales con dos cuentas y corregir cualquier fallo antes de cerrar F1-05.
