# Rebufo

Juego de carreras 3D local. **Para jugar: doble clic en `Rebufo.html`** (Edge o Chrome). No necesita internet ni instalar nada.

## Controles

| Acción | Teclado | Mando |
|---|---|---|
| Conducir | Flechas o W A S D | Gatillos y palanca izquierda |
| Nitro | Espacio o N | A |
| Freno de mano (derrapar) | X o M | X |
| Cámara | C | Y |
| Mirar atrás | B | LB |
| Volver a la pista | R | |
| Micrófono (en línea) | T | |
| Pausa | Esc | Start |

En celular o tableta se juega en horizontal, con botones en pantalla: flechas a la izquierda; gas, freno, nitro y derrape a la derecha;
volver a la pista, cámara y pausa arriba. Nitro y derrape también aceleran. En Android se pone solo en pantalla completa;
en iPhone hay que girarlo. Si va lento, baja **Nitidez** y quita **Sombras** en Ajustes.

## Cómo ganar

- Acelera en el último medio segundo antes del «¡Ya!»: salida perfecta. Si aceleras mucho antes, patinas.
- Pégate al auto de adelante: corres más y cargas nitro. Derrapar también lo carga.
- Cada pista tiene rampas con flechas amarillas: el salto da nitro, pero en el aire no se puede frenar ni casi girar. Entra derecho.
- Soltar el gas o frenar carga el eje delantero: el auto cierra más la curva. A alta velocidad el aire da más agarre.
- En el taller hay diez piezas de cuatro niveles, que cambian el rendimiento, el aspecto o el sonido, y estilos (rines, franjas, neón, acabado, vidrios, faros, humo) y pegatinas que solo cambian el aspecto. Los demás los ven en línea.
- En Personajes eliges quién sube al podio por ti y le compras ropa, festejos y carisma. Al terminar una carrera suben los tres primeros, cada uno con su alegría. Nada de esto cambia el rendimiento.
- El administrador tiene una pantalla propia para ver jugadores y dar, quitar o fijar dinero, autos, piezas, estilos, personajes, trofeos y récords. El rol se da con `npm run conectar admin <id de la cuenta>`, nunca por correo. La base comprueba el rol en cada llamada y guarda un registro de cada cambio.
- La presentación de la parrilla se salta con cualquier tecla o toque; en línea no, porque todos salen a la vez.
- Un podio en una copa abre la siguiente. Las medallas de contrarreloj son dinero rápido al principio.
- Sin golpes, con vuelta rápida o con salida perfecta cobras más.

## Tu progreso

Se guarda solo, en el navegador con el que juegas. Si borras los datos del navegador, cambias de navegador o mueves el archivo de carpeta,
puede perderse: usa **Ajustes → Guardar copia** y **Cargar copia**.

## Para modificarlo

Precios, premios, autos y pistas están en `src/data`. Después de cambiar algo:

    npm install      (solo la primera vez)
    npm test
    npm run build    (genera de nuevo Rebufo.html)

## En línea (Supabase, Netlify y GitHub)

`Rebufo.html` sigue siendo el juego local, sin internet. La versión web (`dist/`) agrega cuentas, partida en la nube, récords y carreras de 2 a 6 personas.
Las claves van en `.env.local`, que git ignora; `.env.example` explica dónde sacar cada una.

    npm run conectar              revisa los accesos sin cambiar nada
    npm run conectar base         crea o actualiza las tablas (supabase/migrations)
    npm run conectar correo       desactiva la confirmación de correo
    npm run conectar variables    guarda en Netlify las dos variables públicas
    npm run conectar publicar     construye y publica en Netlify
    node tools/probar-nube.mjs    carrera real entre dos cuentas temporales (1 minuto)
    npm run dev                   prueba local con nube simulada: dos pestañas = dos jugadores

Enlace para jugar y compartir: https://rebufo-carreras.netlify.app (abierto a cualquiera).
El enlace antiguo de GitHub Pages (`index.html` de la raíz) ya no se usa ni se actualiza; no se borra porque puede haber partidas guardadas en ese navegador (Ajustes → Guardar copia / Cargar copia).

Las posiciones viajan directo entre los jugadores (WebRTC) y, si una red no lo permite, por Supabase con menos frecuencia.
**Voz:** en la sala, «Activar micrófono» (empieza apagado; el navegador pide permiso) y «Oyes a los demás». Funciona también en carrera, y se puede silenciar a una persona. La voz va directo entre jugadores, no pasa por el servidor ni se graba; si una red no permite la conexión directa, esa persona sale «sin voz» aunque sí puede correr.
Todos deben tener la misma versión: si una sala dice que usa otra, recarguen la página.
Al cambiar el trazado de las pistas se sube `TRAZADO` (src/data/tracks.js) y `VERSION` (src/online/sala.js): los récords empiezan de cero en una tabla aparte y los anteriores no se borran.
En línea todos los autos rinden igual. Los tiempos los calcula cada equipo: alguien con conocimientos podría falsear un récord.
