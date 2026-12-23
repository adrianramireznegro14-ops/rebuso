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
| Pausa | Esc | Start |

En celular o tableta se juega en horizontal, con botones en pantalla: flechas a la izquierda; gas, freno, nitro y derrape a la derecha;
volver a la pista, cámara y pausa arriba. Nitro y derrape también aceleran. En Android se pone solo en pantalla completa;
en iPhone hay que girarlo. Si va lento, baja **Nitidez** y quita **Sombras** en Ajustes.

## Cómo ganar

- Acelera en el último medio segundo antes del «¡Ya!»: salida perfecta. Si aceleras mucho antes, patinas.
- Pégate al auto de adelante: corres más y cargas nitro. Derrapar también lo carga.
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
