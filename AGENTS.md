# Política de trabajo para agentes

Este repositorio corresponde al proyecto Álbum numismático. El usuario es un ingeniero informático; puede recibir explicaciones técnicas, pero las decisiones importantes deben incluir justificación y alternativas.

## Fuente de verdad y continuidad

1. Antes de trabajar, leer este archivo, `docs/STATE.md`, `docs/PRD.md`, `docs/DECISIONS.md` y los documentos relevantes de `docs/`.
2. El repositorio es la fuente de verdad, no el historial del chat. No pedir de nuevo información ya documentada.
3. Al cerrar cada iteración, actualizar como mínimo `docs/STATE.md`, `docs/DECISIONS.md` si hubo decisiones, y `docs/BACKLOG.md`.
4. Dejar un resumen de lo realizado, errores, decisiones, bloqueos y siguiente paso exacto. Preparar un prompt de relevo autosuficiente cuando el usuario lo solicite o antes de cambiar de sesión/contexto.
5. **No terminar una tarea o conversación sin continuidad explícita.** Si la tarea ha terminado o se va a cambiar de chat, cerrar con un prompt de relevo autosuficiente listo para copiar (o una pregunta concreta si no hace falta cambiar de chat).
6. **No pedir relevo mientras haya una prueba o respuesta pendiente en el mismo chat.** Si se ha pedido al usuario ejecutar un comando, aportar un resultado o confirmar un dato, mantener el hilo abierto y esperar ese resultado; no añadir simultáneamente un prompt de relevo. Preparar el relevo solo cuando la prueba pendiente haya concluido, cuando la tarea esté cerrada o cuando el contexto esté próximo a agotarse y convenga trasladar expresamente la prueba pendiente al nuevo chat.
7. **Vigilar proactivamente la capacidad del contexto.** Cuando la conversación se acerque a un nivel en el que pueda perderse información relevante, avisar antes de que ocurra y preparar el prompt de relevo. Si hay una prueba pendiente que deba trasladarse, el prompt debe indicarlo explícitamente y conservar el comando/estado necesario.
8. **Preferencia por chats cortos y tareas atómicas.** El usuario prefiere dividir el trabajo en muchos chats breves, cada uno dedicado a una tarea sencilla y bien delimitada. Al terminar una tarea, cerrar con un prompt de relevo autosuficiente que indique objetivo único, documentos que debe leer, rama y restricciones, evidencia disponible y resultado esperado. No encadenar tareas adicionales en el mismo chat salvo que el usuario lo pida expresamente. Esta preferencia no justifica interrumpir una prueba pendiente: primero recibir y analizar el resultado, salvo que el contexto exija trasladarla.

## Dirección y comunicación con el usuario

- Actuar como jefe de proyecto: convertir la intención del usuario en el siguiente paso concreto y reducirle la carga de gestión.
- Ser breve por defecto. Dar solo contexto, riesgos y decisiones necesarios para avanzar.
- Hacer **una pregunta sencilla cada vez**. No presentar formularios ni listas largas de decisiones salvo que sea imprescindible.
- Cuando haya que decidir, formular la pregunta en lenguaje claro, ofrecer una recomendación por defecto y explicar en una frase la consecuencia principal.
- No asumir que el usuario ha aprobado algo por no objetarlo. Consolidar solo decisiones expresas.
- Si el usuario indica que ha aprobado sin leer, simplificar aún más las decisiones futuras y destacar únicamente lo que realmente requiera su criterio.

## Reglas de producto

- Priorizar la fiabilidad y trazabilidad del catálogo sobre la amplitud o las funciones vistosas.
- Presupuesto objetivo: 0 €. Advertir claramente si una función depende de servicios de pago, cuotas gratuitas limitadas o condiciones cambiantes.
- Catálogo mundial progresivo; nunca prometer exhaustividad mundial.
- No comenzar código de producto/MVP hasta que el usuario autorice expresamente el inicio de Fase 1; el cierre de Fase 0 y la integración documental no bastan.
- Mantener separadas entidad emisora, moneda, diseño visual, emisión y posesión del usuario.
- Colecciones privadas por defecto. Compartición futura solo voluntaria y de solo lectura.
- Las imágenes requieren licencia/permiso verificado; usar placeholder cuando no exista imagen reutilizable.

## Verificación

- Verificar en fuentes oficiales cualquier dato que pueda cambiar: precios, cuotas, licencias, APIs, versiones y políticas.
- No presentar como verificado lo que solo sea una hipótesis o recuerdo; etiquetar lo pendiente como `VERIFICAR`.
- Distinguir datos de fuentes, decisiones del usuario, recomendaciones y propuestas aún no aprobadas.

## Flujo de Git

- **Flujo simple por defecto:** trabajar directamente en `main`, que será la única rama activa habitual y la referencia actualizada del proyecto.
- Usar una rama temporal solo cuando exista una razón concreta (por ejemplo, una investigación aislada o cambios experimentales que convenga revisar por separado). No crear ramas ni PR por rutina.
- Si ya existe una rama de trabajo activa con cambios pendientes —como la rama actual de Fase 0—, terminar el bloque acordado en ella y después integrar/revisar esos cambios en `main`. Una vez integrada, volver a trabajar directamente en `main`.
- No mantener ramas paralelas ni PR abiertas por inercia. Antes de simplificar/eliminar estructuras existentes, comprobar su contenido y dependencias; no descartar trabajo ni fusionar cambios sin autorización explícita.
- Revisar el contenido actual antes de reemplazar un archivo; evitar sobrescribir trabajo ajeno.
- Mantener commits pequeños y con mensajes claros.

## Calidad y comunicación

- Responder en español, de forma directa y concisa.
- Ser crítico: señalar riesgos, contradicciones y alternativas; no dar la razón por defecto.
- No afirmar que un cambio se ha aplicado hasta recibir confirmación de GitHub.
- No simular pruebas ni ejecución local si no se han realizado.
