# Listado del catálogo de productos

El widget muestra una selección de códigos V con una breve descripción, las ventajas para el cliente,
la descripción, los datos técnicos y las notas del catálogo de productos de MAN. En
el editor solo se seleccionan los códigos; las denominaciones y los contenidos se obtienen
del catálogo al cargar la página. De este modo, la página se mantiene actualizada,
sin necesidad de copiar textos.

Hasta que se establezca una conexión directa con el catálogo de productos, el widget lee un archivo de exportación
almacenado en la biblioteca de Staffbase (una colección que incluye `meta.json` y un archivo por cada código y
idioma).

## Lo que ven los lectores

Dependiendo del diseño:

- **Navegador del catálogo**: a la izquierda, una lista de códigos en la que se puede realizar una búsqueda; a la derecha, el contenido
  del código seleccionado. Encima del contenido, se puede filtrar por categoría.
- **Lista desplegable**: una línea por código; al desplegarla, aparece el contenido.
  La búsqueda y el filtro por categoría se encuentran encima. Tras las primeras entradas
  (por defecto, 5), la opción **Mostrar n entradas más** muestra el resto.

Los contenidos aparecen en el idioma que los lectores hayan configurado
en la aplicación. Encima de cada contenido, a la derecha, siempre aparece el enlace **Abrir en la cartera de productos**;
este enlaza con el mismo tema en el portal Sales Truck (se requiere registro).

En la esquina superior derecha se selecciona el tipo de propulsión (Todos, Diésel, Eléctrico). El filtro
se aplica antes que la categoría y la búsqueda, y muestra la versión correspondiente del
catálogo según el código. Las imágenes del catálogo aún no aparecen; las descargas en PDF abren el
portal de Sales Truck, donde es necesario iniciar sesión.

## Lo que ves en el editor del CMS

Lo mismo que los lectores, además de indicaciones sobre los códigos que el catálogo no
reconoce. La edición se realiza en la ventana a pantalla completa **Códigos de producto**; su vista previa
carga datos reales del catálogo.
