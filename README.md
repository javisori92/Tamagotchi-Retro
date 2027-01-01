# Tamagotchi Retro
Recreación no oficial para uso lúdico y preservación. No afiliada a Bandai. El simulador es una implementación independiente aproximada; las carcasas son reconstrucciones. 
## Jugar
Abre la página de GitHub Pages; se puede añadir a pantalla de inicio en Safari o instalar en Chrome/Edge. Incluye simulación P1 sin ROM. Desde ajustes puedes cargar localmente una copia autorizada del P1 internacional o P2 japonés. Los datos se guardan en el navegador; nunca se envían a un servidor. P1 internacional y P2 japonés se han probado con ROMs aportadas por el usuario. En ajustes puedes importar también el SVG LCD exacto de MAME, que no se distribuye con esta edición. 
No se distribuyen ROMs ni grabaciones del dispositivo. No subir imágenes de firmware al repositorio.
## Código fuente
TamaLIB (GPL-2.0 o posterior) y la aplicación se incluyen en codigo-fuente.zip. Ver LICENSE y avisos en el archivo. 

### Mini Pets 8 en 1
Emulador original EM73000 (455 kHz), portado de BrickEmuPy de azya52 (CC0). Conserva las carcasas de Tamagotchi; el LCD y sus 290 segmentos se importan de la pantalla aportada por el usuario. Cada ROM tiene una partida independiente. La edición pública no incluye firmware ni SVG suministrados.

### Copias de progreso
En Carcasa y ajustes → Progreso, exporta un JSON con las partidas emuladas guardadas. Se identifica cada ROM por SHA-1 y se comprueba la integridad del estado. No contiene archivos de firmware ni SVG. Al importar, solo se sustituyen los modelos incluidos, previa confirmación.

### Textos P2 en inglés
Traducción opcional del LCD japonés, solo visual: se conservan el firmware original, botones, animaciones, iconos, sonidos, datos de partida y medidas en gramos.
