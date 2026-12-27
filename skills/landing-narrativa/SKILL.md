---
name: landing-narrativa
description: This skill should be used for the content and section structure of landing pages, home pages, portfolios and campaigns - "mejora el hero", "ordena las secciones", "qué secciones pongo", "escribe el texto de la landing", "que convierta más", "se ve como plantilla", "one-page", "hero section", "landing copy". Covers argument, section forms, copy, forms, SEO head and publishing. The telar skill loads it when building a whole page.
---

# Landing narrativa

Construir páginas que llevan a alguien de "¿qué es esto?" a "lo quiero", con contenido específico.

## Ordenar el argumento antes que las secciones

Responder en una frase cada una:

1. ¿Qué es y para quién?
2. ¿Qué cambia para esa persona?
3. ¿Por qué creerlo? (demostración, dato real, proceso, persona)
4. ¿Qué la frena? (precio, tiempo, riesgo, confianza)
5. ¿Qué hace ahora?

Cada respuesta puede ser una sección, dos o media. Eliminar las que no respondan nada.

## Primera pantalla

Mostrar lo más característico del tema, no hablar de ello. Según el caso:

- **El producto funcionando:** una demo que se entiende antes de tocarla.
- **El material:** una foto grande, una textura, un objeto 3D.
- **La frase:** solo si es tan buena que no necesita imagen.
- **El resultado:** el antes y después, la pieza terminada.

En 390 px y en 1440 px deben verse completos el titular, la acción y una parte del protagonista.

## Dar a cada sección su propia forma

Decidir la forma por el contenido:

| Contenido | Formas posibles |
|---|---|
| Proceso | Secuencia numerada, línea que avanza, fotos en orden |
| Comparación | Tabla, dos columnas enfrentadas, control deslizante |
| Una prueba fuerte | Cita a pantalla completa, una cifra explicada |
| Muchas piezas | Retícula desigual, lista larga con vista previa, anillo 3D |
| Detalles técnicos | Lista de definiciones, ficha |
| Objeciones | Preguntas con respuesta directa |

No repetir la misma estructura dos veces seguidas. Texto a un lado e imagen al otro, alternando, cuenta como repetir.

`assets/secciones.html` muestra seis de estas formas ya construidas y adaptables a móvil. Tomar la estructura, no el aspecto.

**Página de una app.** La interfaz es el argumento: mostrarla viva y transformándose, una idea por paso, antes del precio. Dos ejemplos completos con tonos opuestos: `assets/app-pulida.html`, sobrio, con una computadora que se acerca y un panel de vidrio que funciona (sus fondos están en `assets/app-pulida/`), e `isla-viva` en `movimiento-ui`, ilustrado y colorido. Elegir por el producto, no por gusto.

**Capturas de una app.** Una pantalla de escritorio entera es ilegible en 390 px: ahí recortarla a la parte que importa (`object-fit: cover` con `object-position`) o usar la captura del celular. Mejor aún, rehacer en HTML la única función que convence y dejar que se vea ocurrir: seis pedidos que se juntan en cuatro tandas explican más que la pantalla donde pasa.

## Escribir

- Titular: algo que solo este negocio puede decir. Un afinador de pianos: "Tu piano, afinado sin sacarlo de la sala" supera a "Pasión por la música". Usar solo hechos que dio el cliente.
- Nombres, medidas, horarios y precios en lugar de adjetivos.
- Botones con verbo y objeto: "Reservar una mesa". La misma acción conserva su nombre en toda la página.
- No inventar testimonios, clientes, premios ni cifras. Si faltan, la sección se arma sin ellos y se avisa en la entrega. Un ejemplo ilustrativo se permite si está rotulado como ejemplo.
- Si el titular promete un orden ("empieza la noche anterior"), la sección sigue ese orden, también en celular.
- Una cifra favorable va con su límite al lado: de dónde sale y cuándo no se cumple. Si el producto aún no tiene clientes, decirlo y convertirlo en la invitación.
- Leer en voz alta. Quitar lo que nadie diría.

## 3D en una landing

Modo ligero por defecto. Subir un peldaño solo si el anterior no alcanza:

1. **Imagen o video corto ya renderizado.** Calidad de estudio y costo casi nulo. Sirve si nadie necesita tocarlo.
2. **CSS 3D.** Pantallas, tarjetas y capas (`movimiento-ui`).
3. **Un objeto o escena WebGL sencilla** (`escena-3d`, `scroll-3d`, `shaders-particulas`). Una sola por página.

El titular y el botón funcionan desde el primer segundo, sin esperar al 3D. Nada de pantallas de carga con porcentaje.

## Movimiento

Elegir un momento protagonista y dejar quieto lo demás. Para cámara con scroll usar `scroll-3d`; para texto y capas, `movimiento-ui`. El contenido no espera a la animación: se lee aunque el script no cargue.

## Antes de cerrar

- Después de la portada debe haber otro momento que alguien recuerde. Si todo lo que sigue es título más texto sobre un color, falta uno.
- Leer solo los titulares en orden: deben contar el argumento.
- Probar con el texto real más largo.
- Peso: imagen principal con dimensiones declaradas y `fetchpriority="high"`; las demás con `loading="lazy"`.
- Cabecera, orden de carga, metas de rendimiento, conversión y lista de entrega: `references/pagina-completa.md`.
