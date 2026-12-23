# Portfolio: movimiento con controles discretos

La versión local mantiene la identidad tipográfica, las letras interactivas y ambos temas. No modifica ni despliega `gnza.dev`.

## Comportamiento acordado

- Entrada directa: secuencia breve de letras, sin contador ni pantalla de carga.
- Proyectos con web pública: capturas reales (`public/projects`) en primer plano, recortadas por la tarjeta y con un ángulo por proyecto (`iso`, `tilt`, `stack`, `fan`). El resto, sin imagen. Todos: icono, título, descripción, tecnologías y enlaces. El indicador solo muestra flechas y posición.
- Escritorio: tras salir de la portada, subir muestra Proyectos y Contacto junto al menú; bajar recoge los enlaces. El foco de teclado no se oculta.
- Móvil: solo botón de menú. El diálogo nativo contiene todas las secciones.
- Contacto reserva 104px superiores para no cruzarse con la cabecera fija.
- Movimiento reducido: proyectos verticales y sin desplazamientos de entrada ni efecto telón.

## Verificación

- `npm run test:scenes`: 5 pruebas de geometría, destino de Contacto, dirección de scroll y umbral anti-parpadeo. Requiere Node con soporte nativo de TypeScript (entorno verificado: Node 24).
- `npm run build`: correcto; permanece el aviso de bundle grande.
- ESLint de archivos modificados: sin errores.
- Navegador: escritorio 1440×1000/900/800, móvil 390×844 y 320×740; navegación ascendente/descendente, enlaces, Escape, foco del diálogo, bloqueo/restauración del scroll, temas y movimiento reducido.
- Comprobado: cero imágenes en Proyectos, sin loading, sin desbordamiento horizontal y metadatos de Contacto por debajo de la firma.
- El chequeo global de TypeScript mantiene errores fuera de esta pasada (BackgroundShader, Cursor, KineticText, ScrubText, TextReveal y SkillsSection).

## Límites de reversión

La navegación compacta se puede retirar sin alterar las escenas: quitar el estado/efecto de navegación rápida y su envoltorio en `src/components/Navbar.tsx`, las reglas `.scroll-nav` de `src/styles/immersive-scenes.css` y `scrollNavigationChange` con sus dos pruebas. El menú modal es independiente.

El indicador de proyectos queda aislado en el bloque `work-navigation` de `src/sections/ProjectsSection.tsx` y sus reglas de `src/styles/work-gallery.css`. No cambia los datos de proyectos ni sus enlaces.

Todos los cambios están locales, sin commit ni despliegue.
