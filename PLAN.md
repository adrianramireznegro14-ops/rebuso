# REBUFO — plan del juego

Juego de carreras 3D para PC, 100 % local: sin internet, sin cuentas y sin servidor.
Se abre con doble clic en `Rebufo.html`. El progreso se guarda en el navegador de este equipo.

**La idea central:** el *rebufo*. Pegarse al auto de adelante reduce la resistencia del aire y carga el
nitro; derrapar también lo carga. Ganar consiste en decidir cuándo salir del rebufo y gastar el nitro.

## Qué incluye

| Área | Contenido |
|---|---|
| Pistas | 6 circuitos con ambiente, desniveles y agarre propios; algunas carreras con lluvia |
| Autos | 7 autos con velocidad, aceleración, agarre y nitro distintos; pintura y dorsal |
| Rivales | 7 por carrera, con la misma física que el jugador, trazada propia y adelantamientos |
| Modos | Carrera deportiva (copas), carrera rápida, eliminación y contrarreloj con fantasma |
| Premios | Créditos por puesto, bonos, trofeos, autos de regalo, medallas y logros |
| Taller | Motor, neumáticos, frenos y nitro, con 4 niveles cada uno |
| Controles | Teclado y mando |

## Fases

1. **Base del juego.** Pistas, física, choques y rivales. Sin gráficos, para probarla automáticamente.
   *Lista cuando:* los rivales terminan las 6 pistas sin quedarse atascados.
2. **Competencia y premios.** Salida, vueltas, puestos, eliminación, copas, dinero, mejoras, logros, guardado.
   *Lista cuando:* las pruebas confirman pagos, puntos y desbloqueos.
3. **Mundo 3D.** Escenarios, autos, cámara, humo, marcas de llanta, lluvia y sonido generado.
   *Lista cuando:* las 6 pistas se ven bien y van fluidas.
4. **Pantallas.** Menú, copas, concesionario, taller, marcador en carrera, resultados y ajustes.
5. **Prueba real.** Jugarlo en el navegador, corregir y equilibrar dificultad y premios.
6. **Entrega.** Un solo archivo jugable, guía de uso y versión guardada en git.

## Cómo está organizado

- `src/data` — autos, pistas, copas y logros. Para cambiar precios o premios se toca solo aquí.
- `src/core` — reglas del juego, sin gráficos. Es lo que cubren las pruebas.
- `src/render`, `src/audio`, `src/ui` — lo que se ve y se oye.
