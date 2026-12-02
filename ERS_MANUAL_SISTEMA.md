# ESPECIFICACIÓN DEL SISTEMA Y MANUAL OPERATIVO
## Plataforma de Menú Digital Interactivo y Gestión de Pedidos vía WhatsApp

---

## 1. Ficha Técnica y Resumen Ejecutivo del Proyecto

### 1.1 Ficha Técnica del Sistema

| Atributo | Detalle del Sistema |
| :--- | :--- |
| **Nombre del Sistema** | Plataforma Web de Menú Digital y Pedidos Estructurados por WhatsApp |
| **Propósito Comercial** | Exhibición gastronómica digital, autogestión de catálogo en tiempo real y recepción ordenada de pedidos para Delivery y Retiro en tienda |
| **Arquitectura General** | Aplicación Web Moderna *Mobile-First* (optimizada prioritariamente para teléfonos inteligentes, tabletas y computadoras) + Panel Administrativo Privado en la Nube |
| **Modalidad de Acceso Público** | Enlace web directo (y código QR para mesas o empaques) sin necesidad de descargar aplicaciones |
| **Modalidad de Administración** | Acceso privado mediante ruta exclusiva (`/admin`) protegida con correo electrónico y contraseña cifrada |
| **Canal de Recepción de Ventas** | Envío directo de comandas estructuradas al número oficial de WhatsApp del establecimiento |
| **Infraestructura Tecnológica** | Alojamiento global de alta disponibilidad (**Vercel**) + Base de datos segura y almacenamiento multimedia (**Supabase**) |
| **Idioma de Operación** | Español |

### 1.2 Resumen Ejecutivo

El presente documento describe el funcionamiento, alcance, infraestructura y guía de operación del **Sistema de Menú Digital y Pedidos por WhatsApp** implementado para el establecimiento. La solución ha sido diseñada bajo los estándares visuales y de experiencia de usuario de las principales aplicaciones gastronómicas modernas, combinando una estética cálida, limpia y apetitosa con una operación ágil pensada para el día a día de un restaurante o cafetería.

A través de un único enlace web accesible desde cualquier teléfono inteligente, los comensales exploran el catálogo actualizado al instante, personalizan sus platos con adicionales y notas de cocina, eligen entre entrega a domicilio (*Delivery*) o retiro en el local, y envían su pedido perfectamente desglosado al WhatsApp del negocio. Por su parte, la gerencia dispone de un **Panel Administrativo Privado** diseñado para manejarse cómodamente desde el teléfono móvil, sin requerir conocimientos técnicos.

**Principales beneficios operativos para el negocio:**
- **Autonomía total e inmediata:** Cambios de precios, nuevos platos, promociones, horarios o cierres por agotamiento de ingredientes se reflejan al instante en los teléfonos de todos los clientes.
- **Cero comisiones por pedido:** Las ventas ingresan directamente al WhatsApp del establecimiento, sin cargos porcentuales de intermediación por cada venta realizada.
- **Reducción de errores en atención y cocina:** Cada mensaje recibido en WhatsApp llega con cantidades, adicionales, instrucciones especiales, dirección de entrega, método de pago y monto exacto ya calculados, eliminando confusiones o preguntas repetitivas por chat.
- **Protección contra ventas de productos agotados:** El sistema verifica automáticamente la disponibilidad real de cada plato y de cada adicional justo en el segundo previo a que el cliente envíe su pedido.
- **Imagen comercial profesional:** Identidad visual adaptable en tiempo real a los colores, logotipo, fotografía y estilo propio de la marca.

---

## 2. Objetivos y Alcance del Sistema

### 2.1 Objetivo General

Dotar al establecimiento de un canal propio de exhibición gastronómica y toma de pedidos digitales rápido, confiable y autoadministrable, que eleve la experiencia de compra del cliente final y simplifique la recepción de órdenes por WhatsApp.

### 2.2 Alcance Incluido (Qué resuelve el sistema)

1. **Catálogo Digital Autoadministrable 24/7:** Publicación ilimitada en el tiempo de categorías y platos con fotografías optimizadas, descripciones detalladas, precios en divisas (`$`), etiquetas de productos recomendados e indicadores de disponibilidad.
2. **Personalización de Identidad Visual en Vivo:** Control autónomo sobre logotipo, imagen de portada, paleta de colores corporativos, estilo geométrico de las tarjetas y formato de visualización del menú.
3. **Control Granular de Disponibilidad (Platos y Adicionales):** Capacidad de marcar como *"Agotado"* tanto un plato completo como cualquiera de sus adicionales individuales (hasta 5 por producto), evitando que el cliente solicite ingredientes temporalmente inexistentes en cocina.
4. **Validación de Inventario en Tiempo Real:** Comprobación automática contra la base de datos en la nube al momento de confirmar la compra, notificando al cliente si algún elemento de su carrito se agotó mientras elegía.
5. **Estructuración Automática de Pedidos hacia WhatsApp:** Cálculo automático de subtotales, adicionales y tarifa de envío, generando un resumen claro y listo para despachar con los datos del cliente y su método de pago elegido.
6. **Resguardo de Información:** Herramienta integrada para exportar copias de seguridad completas del menú y restaurarlas cuando el propietario lo requiera.

### 2.3 Exclusiones del Alcance (Qué no incluye el sistema)

Para mantener una operación ligera, directa y libre de comisiones bancarias de terceros, quedan fuera del alcance de esta plataforma:
- **Pasarelas de cobro bancario automático en línea:** El sistema no debita tarjetas bancarias ni ejecuta cobros electrónicos automáticos dentro de la página web. El cliente indica su método de pago preferido (*Pago Móvil, Zelle, Efectivo o Binance*) y la verificación o envío del comprobante se realiza directamente en la conversación de WhatsApp con el comercio.
- **Facturación fiscal o contabilidad administrativa:** No sustituye máquinas fiscales, sistemas administrativos contables ni control de inventario interno por gramaje de recetas.
- **Rastreo satelital de repartidores:** No incluye geolocalización en vivo de motorizados ni asignación automatizada de flotas externas de reparto.

---

## 3. Requisitos Funcionales (RF)

### 3.1 Vista Pública del Cliente (`/`)

La vista principal del sistema está dedicada **100% de forma exclusiva a los clientes finales**, libre de botones de edición o enlaces administrativos visibles, garantizando una experiencia limpia, segura y enfocada en la compra.

- **RF-PUB-01 · Cabecera Inmersiva e Información del Local:** Muestra la fotografía de portada fundida suavemente con el fondo del menú, el logotipo circular del negocio, nombre comercial, reseña corta, indicador en vivo (**Abierto ahora** en verde / **Cerrado** en rojo), tiempo estimado de entrega, horario y un botón **"Ubicación e info"** que despliega dirección exacta, teléfono, tarifa de envío y acceso directo a **Google Maps**.
- **RF-PUB-02 · Carrusel "Recomendados de la Casa":** Sección superior de desplazamiento táctil horizontal que destaca los platos estrella seleccionados por el restaurante para impulsar su rotación.
- **RF-PUB-03 · Buscador Instantáneo y Navegación Fija por Categorías:** Barra superior que acompaña la lectura del cliente permitiendo buscar platos por nombre o ingredientes y saltar con un toque entre las categorías del menú (*Todas*, *Burgers*, *Pizzas*, *Cafés*, *Bebidas*, o las que defina el negocio).
- **RF-PUB-04 · Visualización de Productos y Bloqueo de Agotados:** Presenta cada plato según el diseño elegido por el local e indica cuántos ejemplares ya fueron añadidos al pedido. Si un plato es marcado como **Agotado** desde la administración, aparece automáticamente en tonos grises con el sello *"Agotado"* y bloquea su selección.
- **RF-PUB-05 · Ficha de Personalización del Plato:** Al tocar un producto disponible, se despliega una ventana inferior con fotografía ampliada, descripción completa, lista de **Extras y Adicionales** (los adicionales disponibles suman su valor automáticamente al total; los adicionales pausados se muestran deshabilitados con la etiqueta *"Agotado"*), campo libre de **Notas para cocina** (ej. *"Sin cebolla, salsa aparte"*) y control de cantidad.
- **RF-PUB-06 · Carrito Flotante Persistente:** Barra inferior visible en todo momento cuando existen productos seleccionados, mostrando el número total de artículos y el monto acumulado. El contenido del carrito permanece guardado en el teléfono del cliente aunque cierre accidentalmente la pestaña o sufra una breve interrupción de señal.
- **RF-PUB-07 · Cierre de Pedido (Delivery o Retiro en Tienda):** Dentro del carrito, el cliente puede ajustar cantidades, elegir entre **Delivery** (sumando automáticamente el costo de envío configurado y solicitando dirección/referencia obligatoria) o **Retiro en tienda**, ingresar su nombre y apellido, y seleccionar su **Método de pago** (*Pago Móvil*, *Zelle*, *Efectivo* o *Binance*).
- **RF-PUB-08 · Validación de Stock en Tiempo Real previo a WhatsApp:** Al pulsar **"Enviar pedido por WhatsApp"**, el sistema consulta en vivo a la nube el estado actual de todos los platos y adicionales del carrito. Si algún producto o adicional pasó a *"Agotado"* mientras el cliente armaba su orden, el sistema **detiene el envío**, retira automáticamente el elemento agotado recalculando el total, muestra un aviso claro detallando exactamente qué se agotó y permite regresar al menú para elegir otra opción. Si todo está disponible, abre WhatsApp con el pedido listo para enviar.

### 3.2 Panel Administrativo Privado (`/admin`)

El centro de control es accesible únicamente escribiendo `/admin` al final de la dirección web del negocio e iniciando sesión con las credenciales autorizadas del propietario.

- **RF-ADM-01 · Control de Acceso Seguro y Vista Previa:** Pantalla de ingreso protegida mediante correo electrónico y contraseña en la nube. Una vez dentro, incluye en la barra superior el botón discreto **"Ver tienda pública"** (que abre el menú público en una nueva pestaña para verificar cambios) y el botón de cierre de sesión.
- **RF-ADM-02 · Gestión de Productos y Disponibilidad Instantánea:** Listado completo con buscador rápido, contador de productos activos/agotados, edición, eliminación con paso de confirmación e **interruptor directo Disponible / Agotado** de un solo toque.
- **RF-ADM-03 · Constructor y Pausa Individual de Adicionales (Máx. 5 por Producto):** Dentro del formulario de creación o edición de cada plato, el propietario dispone de un constructor para añadir hasta **5 adicionales opcionales** con nombre y precio (o sin costo). Cada adicional cuenta con su propio interruptor **Disponible / Agotado** para pausarlo temporalmente sin borrarlo, además de su botón individual de eliminación.
- **RF-ADM-04 · Carga y Optimización Automática de Fotografías:** Permite subir fotografías directamente desde la cámara o galería del teléfono (o mediante enlace web) tanto para productos como para el logotipo y la portada, mostrando vista previa inmediata y optimizando automáticamente el peso y tamaño de la imagen antes de guardarla en la nube.
- **RF-ADM-05 · Administración y Orden de Categorías:** Permite crear nuevas categorías, renombrar las existentes, cambiar su orden de aparición mediante flechas (**Subir / Bajar**) y eliminar categorías mostrando previamente cuántos productos contienen.
- **RF-ADM-06 · Editor Visual y de Marca en Tiempo Real:** Panel interactivo con vista previa instantánea que permite:
  - Actualizar **Foto de Perfil (Logo)** y **Foto de Portada**.
  - Aplicar cualquiera de las **5 paletas gastronómicas predefinidas de un clic** (*Burger Fuego*, *Cafetería Tostada*, *Pizzería Italiana*, *Sushi Minimal*, *Postres Pastel*) o elegir libremente los 4 colores base (*Principal, Fondo, Tarjetas y Texto*).
  - Elegir la **Forma de Tarjetas** (*Bordes Redondeados*, *Cuadrado Minimalista* o *Circular / Cápsula*).
  - Elegir la **Distribución del Menú** (*Lista Compacta*, *Cuadrícula de 2 Columnas* o *Tarjetas Grandes Panorámicas*).
- **RF-ADM-07 · Configuración Operativa del Establecimiento:** Edición de nombre comercial, descripción corta, número de WhatsApp receptor de pedidos, costo de Delivery, interruptor general **Abierto / Cerrado**, horarios de atención, tiempo estimado de preparación, dirección física, enlace de Google Maps, usuario de Instagram y actualización de contraseña administrativa.
- **RF-ADM-08 · Respaldo y Restauración de Seguridad:** Botones dedicados para **Descargar Copia de Seguridad (`.json`)** con toda la información del menú y configuración visual, y **Restaurar Copia (`.json`)** para recuperar o restablecer el catálogo completo de forma inmediata.

---

## 4. Infraestructura en la Nube y Capacidades Incluidas (Vercel & Supabase)

Su sistema opera sobre dos plataformas tecnológicas líderes a nivel mundial, seleccionadas por su velocidad, estabilidad y seguridad empresarial:

### 4.1 Alojamiento Web de Alta Velocidad (Vercel)

La interfaz web del menú y del panel administrativo se encuentra publicada en **Vercel**, una red global de distribución que entrega la página desde servidores de alta velocidad.
- **Disponibilidad continua 24/7:** Su menú permanece accesible día y noche desde cualquier navegador móvil o de escritorio.
- **Certificado de Seguridad SSL incluido (Candado Seguro HTTPS):** Toda la comunicación entre los teléfonos de sus clientes, su panel administrativo y internet viaja cifrada, brindando plena confianza al visitante.
- **Capacidad de tráfico mensual:** Incluye hasta **100 GB de transferencia de datos mensuales**, capacidad holgada para atender decenas de miles de visitas al mes con tiempos de carga inmediatos.

### 4.2 Base de Datos Segura y Galería de Imágenes (Supabase)

Toda la información viva del restaurante (categorías, platos, precios, estado de disponibilidad, colores y fotografías) se resguarda en **Supabase**, una plataforma segura en la nube configurada con políticas estrictas de protección: cualquier cliente puede visualizar la carta, pero **únicamente el propietario con sesión iniciada puede crear, modificar o eliminar información**.

Las capacidades incluidas en su plan base comprenden:
- **500 MB de Base de Datos en la Nube:** Destinados exclusivamente a guardar textos y configuraciones (productos, descripciones, categorías, adicionales, horarios y colores). Dado que el texto ocupa un espacio mínimo, 500 MB permiten almacenar miles de platos y configuraciones sin inconvenientes.
- **1 GB Exclusivo para Fotografías del Menú:** Espacio dedicado a las imágenes de portada, logotipo y platos.
- **Motor Integrado de Compresión Inteligente:** Cada vez que usted sube una fotografía desde su teléfono o computadora, el sistema la redimensiona automáticamente a un tamaño óptimo (máximo 1000 píxeles de ancho) y la convierte a formato digital de última generación, logrando que cada foto pese habitualmente **menos de 100 KB** sin perder nitidez ni atractivo visual. Gracias a esta optimización automática, **1 GB rinde para almacenar miles de fotografías** y permite que sus clientes carguen el menú con rapidez incluso usando datos móviles.

---

## 5. Políticas de Uso, Continuidad Operativa y Consideraciones Importantes (SLA y Riesgos Operativos)

Para garantizar una operación fluida a largo plazo, es importante tener presentes las siguientes condiciones operativas de los servicios en la nube y del entorno de telecomunicaciones:

### 5.1 Continuidad de Actividad (Pausa Automática por Inactividad Prolongada)

El plan base en la nube mantiene su menú digital y su base de datos activos **24/7 de manera ininterrumpida** mientras el establecimiento mantenga su flujo habitual de visitas de clientes o ediciones en el panel.

> **Importante en cierres por vacaciones o remodelación:** Por políticas de ahorro energético del proveedor de base de datos en su plan base gratuito, si el sistema pasa **más de 7 días continuos sin recibir absolutamente ninguna visita ni movimiento administrativo**, la base de datos entra automáticamente en **modo de pausa/hibernación** y requiere reactivación manual desde el panel de la cuenta en la nube (proceso que toma un par de minutos y conserva intactos todos sus datos).
>
> **Buena práctica recomendada:** Si el restaurante cierra temporalmente por vacaciones durante más de una semana, basta con abrir el menú desde el teléfono o realizar un toque en `/admin` una vez cada 5 o 6 días para mantener el servidor activo sin interrupción.

### 5.2 Gestión de Capacidad y Almacenamiento

Su plataforma cuenta con cuotas mensuales y de almacenamiento amplias incluidas sin costo mensual de servidor dentro del plan base (**500 MB de registros de datos, 1 GB de galería fotográfica y 100 GB de ancho de banda mensual**), dimensionadas para cubrir con holgura la operación normal de un restaurante o cafetería.

No obstante, aunque el sistema comprime automáticamente cada fotografía subida, un crecimiento extraordinario de visitas masivas virales o la carga reiterada e indiscriminada de miles de archivos innecesarios podría llegar a consumir la cuota gratuita incluida. En caso de requerir mayor capacidad por expansión comercial, el negocio siempre dispone de la opción de actualizar directamente su cuenta en el proveedor de nube (**Vercel** o **Supabase**) a un plan comercial pago, conservando intacto todo su sistema y catálogo.

### 5.3 Conectividad y Factores de Red Local (Operación en Venezuela)

Al tratarse de una plataforma 100% alojada en la nube, la rapidez con la que abre el menú o se guardan los cambios administrativos depende directamente de la calidad de conexión a internet disponible en ese instante tanto en el local como en el teléfono del cliente.

- **Factores externos al sistema:** Intermitencias del servicio de internet local, cortes eléctricos, congestión de radiobases de operadoras móviles nacionales (Movistar, Digitel, Movilnet) o bloqueos/fallos temporales de resolución DNS aplicados por proveedores de internet en Venezuela son eventos de infraestructura externa ajenos al funcionamiento del software.
- **Protección ante microcortes:** Como respaldo para el comensal, el sistema conserva automáticamente en la memoria del teléfono los platos agregados al carrito. Si el cliente sufre una caída momentánea de señal mientras revisa el menú, su selección permanece intacta para que pueda enviar el pedido apenas recupere conexión.

---

## 6. Actores, Casos de Uso y Manual Rápido de Operación

### 6.1 Actores y Casos de Uso Principales

| Actor | Rol en el Sistema | Casos de Uso Principales |
| :--- | :--- | :--- |
| **Comensal / Cliente Final** | Visitante que accede al enlace público (`/`) desde su teléfono o computadora para consultar la carta y realizar un pedido. | • Consultar menú, precios, recomendados, horarios y ubicación en Google Maps.<br>• Buscar platos o filtrar por categoría.<br>• Personalizar productos con adicionales disponibles y notas para cocina.<br>• Elegir Delivery o Retiro, método de pago y enviar su pedido validado a WhatsApp. |
| **Propietario / Administrador** | Responsable autorizado del negocio que gestiona el catálogo y la imagen del local desde `/admin`. | • Abrir o cerrar la recepción del local en vivo.<br>• Crear, editar o eliminar categorías y productos.<br>• Activar o marcar como *Agotado* cualquier plato o adicional individual al instante.<br>• Personalizar colores, logotipo, portada y diseño del menú.<br>• Descargar y restaurar copias de seguridad del sistema. |

---

### 6.2 Manual Rápido de Operación Paso a Paso

Toda la administración puede realizarse cómodamente desde el navegador de su teléfono móvil siguiendo estos pasos:

#### Paso 1: Cómo entrar al Panel Administrativo (`/admin`)
1. Abra el navegador de su teléfono o computadora y escriba la dirección web de su menú seguida de **`/admin`** (por ejemplo: `https://sumenu.vercel.app/admin`).
2. Ingrese su **Correo electrónico** de administrador y su **Contraseña de acceso**.
3. Pulse **"Entrar al panel"**.
4. En cualquier momento puede tocar el botón superior **"Ver tienda pública"** para abrir su menú en una pestaña nueva tal como lo ven sus clientes. Cuando termine de gestionar en un equipo compartido, pulse el ícono de **Cerrar sesión** arriba a la derecha.

#### Paso 2: Cómo abrir/cerrar el local y editar WhatsApp, horarios o Delivery
1. Dentro de `/admin`, toque la cuarta pestaña: **"Local y Respaldo"**.
2. En el primer recuadro (**Estado actual del local**), toque el botón para alternar entre **🟢 Abierto** y **🔴 Cerrado**.
3. Más abajo podrá actualizar el **Nombre del local**, **Descripción corta**, **WhatsApp receptor de pedidos** (escríbalo con código de país sin el signo `+` ni espacios, por ejemplo: `584121234567`), **Costo de Delivery ($)**, **Horarios**, **Tiempo estimado**, **Dirección** y enlace de **Google Maps**.
4. Deslice hasta abajo y pulse **"Guardar datos del local"**.

#### Paso 3: Cómo cambiar colores, portada, logo y estilo del menú
1. Toque la tercera pestaña: **"Visual y Marca"**.
2. En **Vista previa en vivo** verá al instante cómo lucirá cada cambio antes de publicarlo.
3. En **Imágenes de Marca**, pulse **"Cambiar logo"** o **"Cambiar portada"** para seleccionar una foto de su teléfono (el sistema la optimizará automáticamente).
4. En **Paleta de Colores**, elija con un toque cualquiera de las 5 combinaciones listas (*Burger Fuego, Cafetería Tostada, Pizzería Italiana, Sushi Minimal o Postres Pastel*) o toque cada recuadro de color para elegir un tono exacto.
5. Elija la **Forma de Tarjetas** (*Bordes Redondeados*, *Cuadrado Minimalista* o *Circular / Cápsula*) y la **Distribución del Menú** (*Lista Compacta*, *Cuadrícula 2 Col* o *Tarjetas Grandes*).
6. Pulse **"Guardar cambios"** (o **"Ver cómo queda mi menú"** para guardar e ir directo a la vista pública).

#### Paso 4: Cómo crear o editar un plato y configurar sus adicionales
1. En la primera pestaña (**"Productos"**), pulse el botón naranja **"+ Nuevo producto"** (o toque **"Editar"** sobre un plato existente).
2. Toque **"Subir foto"** para elegir la imagen del plato desde su galería o cámara.
3. Complete **Nombre del producto**, seleccione su **Categoría**, indique su **Precio ($)** y redacte una **Descripción** apetitosa.
4. Si desea que aparezca en el carrusel destacado superior, marque la casilla **"Destacar en Recomendados"**.
5. En **Constructor de Extras / Adicionales** (máximo **5 adicionales** por plato): escriba el nombre del adicional (ej. *Extra Queso*), su precio (ej. `1.50`, o `0` si no tiene recargo) y pulse **"Añadir"**.
6. Pulse **"Crear producto"** o **"Guardar cambios"**.

#### Paso 5: Cómo agotar un plato o pausar un adicional agotado en segundos
- **Si se agotó un plato completo:** En la pestaña **"Productos"**, ubique el plato y toque directamente su interruptor verde **"Disponible"**; cambiará a **"Agotado"** de inmediato y en el menú público aparecerá en gris sin permitir pedidos. Vuelva a tocarlo cuando tenga disponibilidad nuevamente.
- **Si solo se agotó un ingrediente adicional (ej. Tocineta):** Toque **"Editar"** en el plato correspondiente, baje al listado de extras y toque el botón **"Disponible"** junto a ese adicional para cambiarlo a **"Agotado"** (sin necesidad de borrarlo) y pulse **"Guardar cambios"**. El plato seguirá vendiéndose normalmente, pero ese adicional aparecerá como agotado.

#### Paso 6: Cómo ordenar o crear Categorías
1. Ingrese a la segunda pestaña: **"Categorías"**.
2. Para crear una sección nueva (ej. *Postres* o *Promociones*), escriba el nombre arriba y pulse **"Crear"**.
3. Use las flechas **Arriba (↑)** y **Abajo (↓)** a la izquierda de cada categoría para definir exactamente en qué orden aparecerán en el menú de sus clientes.

#### Paso 7: Cómo descargar y guardar su Copia de Seguridad
1. Diríjase a la pestaña **"Local y Respaldo"** y baje hasta la sección **Copia de Seguridad (Respaldo)**.
2. Pulse **"Descargar Copia de Seguridad (.json)"**. Se guardará en su teléfono o computadora un archivo ligero con todos sus platos, categorías, precios y diseño actual.
3. Se recomienda descargar una copia cada vez que realice actualizaciones importantes de carta o precios. Si alguna vez necesita recuperar esa versión exacta, basta con pulsar **"Restaurar Copia (.json)"** y seleccionar el archivo guardado.
