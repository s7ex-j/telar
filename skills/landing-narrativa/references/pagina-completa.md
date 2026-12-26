# De secciones a página publicada

## Usar `../assets/secciones.html`

Seis formas armadas: portada, lista con precio, proceso con horas, dato explicado, dudas y cierre con formulario. Copiar la estructura que corresponda al contenido y descartar el resto. El color celeste, el vino y la letra condensada son de ese taller, no de Telar.

Señal de que se copió de más: la página nueva tiene las seis secciones, en ese orden.

## Cabecera del documento

```html
<html lang="es">
<title>Nombre: lo que ofrece, en menos de 60 letras</title>
<meta name="description" content="Una frase con el dato que decide, en menos de 155 letras.">
<link rel="canonical" href="https://...">
<meta property="og:title" content="..."><meta property="og:description" content="...">
<meta property="og:image" content="https://.../compartir.jpg"> <!-- 1200 × 630, texto grande -->
<link rel="icon" href="/icono.svg" type="image/svg+xml">
```

Para un local, agregar datos estructurados `LocalBusiness` con dirección, horario y teléfono reales. No declarar reseñas que no existan.

## Orden de carga

1. Texto y estilos de la primera pantalla.
2. Fuente del titular.
3. Imagen protagonista, con medidas y `fetchpriority="high"`.
4. Escena 3D, después del evento `load`.
5. Analítica y chat, al final o tras la primera interacción.

Metas de Core Web Vitals en el percentil 75: LCP hasta 2.5 s, INP hasta 200 ms, CLS hasta 0.1. El elemento más grande debe ser texto o una imagen, nunca el lienzo.

## Conversión

- La acción principal aparece en la primera pantalla y al final. En páginas largas, también tras el argumento más fuerte.
- Junto al botón va lo que resuelve la duda más común: precio, tiempo o "sin tarjeta".
- Cada campo del formulario tiene que usarse. Si nadie lo lee, se quita.
- En salud, dinero o leyes, redactar solo lo general y pedir que un profesional lo valide antes de publicar.
- Reservar el alto del mensaje de error: si aparece y empuja el botón, el clic se pierde.
- Tras enviar, decir qué pasa ahora y cuándo.
- En servicios locales, ofrecer también teléfono o WhatsApp como enlace real (`tel:`, `https://wa.me/`), con el número del cliente.
- Sin contadores falsos, cupos inventados ni ventanas que tapan el contenido.

## Entregar

Listar al usuario lo que falta para publicar: textos por confirmar, fotos de muestra, destino del formulario, dominio y datos legales.
