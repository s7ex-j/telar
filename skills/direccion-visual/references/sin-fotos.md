# Cuando no hay fotos

Es el caso más común en un negocio pequeño. No es motivo para una página de solo texto ni para dibujos de relleno. Elegir **una** ruta y llevarla lejos.

| Ruta | Cuándo | Riesgo |
|---|---|---|
| La letra es la imagen | El nombre o el titular se puede actuar: se ensancha, se corta, se come | Que sea solo una fuente grande |
| Un objeto con materia | El producto se puede conseguir como modelo libre (`escena-prerenderizada`) | Tiempo de render |
| Dibujo SVG con oficio | Hay un objeto del mundo que todos reconocen | Que parezca icono |
| Maqueta en CSS 3D o lienzo | Hay un lugar o un proceso que contar | Escena chica y vacía |
| Algo que se usa | La respuesta que la persona busca se puede calcular, oír o probar | Que haya que tocarla para entender la página |

Si el cliente puede tomar una foto con el celular, pedírsela igual: una foto real de sus manos trabajando supera a cualquier dibujo. Decirle qué encuadre y qué luz.

## Dibujar con oficio

Lo que delata a un dibujo hecho con código es la forma simple de color plano. Antes de darlo por bueno:

- **Un objeto grande en vez de seis chicos.** Ocupa media pantalla o se sale de ella.
- **Una sola luz.** Tres tonos por superficie (luz, medio, sombra), sombra propia y sombra proyectada del mismo lado.
- **Materia.** Poros, vetas, migas, desgaste. Generarlos con un script de posiciones irregulares, no copiando la misma mancha. Un `feTurbulence` suave da grano; uno por página, porque es caro.
- **Contorno que respira.** Curvas algo imperfectas; nunca círculos y rectángulos puros para algo orgánico.
- **El detalle que solo sabe quien conoce el tema.** El repulgue de la empanada, el tanque en la azotea, la boquilla torcida.
- **Reconocible sin rótulo.** Mostrar la captura y preguntarse qué es. Si un chancay parece pan de hamburguesa, rehacerlo.
- Menos de unos 100 KB. Reutilizar con `<symbol>` y `<use>`.

## App sin capturas

No fingir pantallas. Mostrar lo que pasa en la vida de la persona gracias a la app: la calle, la hora, el aviso que suena. Un aviso o una cifra en grande dice más que un teléfono dibujado.

## Que no se note el hueco

La página debe verse terminada con lo que hay. Si falta la dirección, el cierre se apoya en otra cosa cierta: el barrio, la acción, lo que se hace el domingo. Los datos que faltan van en la entrega, no en la pantalla.
