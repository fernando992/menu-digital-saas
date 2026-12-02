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

El presente documento describe el funcionamiento, alcance, infraestructura, modalidades de entrega, condiciones operativas y guía de manejo del **Sistema de Menú Digital y Pedidos por WhatsApp** implementado para el establecimiento. La solución ha sido diseñada bajo los estándares visuales y de experiencia de usuario de las principales aplicaciones gastronómicas modernas, combinando una estética cálida, limpia y apetitosa con una operación ágil pensada para el día a día de un restaurante o cafetería.

A través de un único enlace web accesible desde cualquier teléfono inteligente, los comensales exploran el catálogo actualizado al instante, personalizan sus platos con adicionales y notas de cocina, eligen entre las modalidades de entrega habilitadas (*Delivery* o *Retiro en tienda*), y envían su pedido perfectamente desglosado al WhatsApp del negocio. Por su parte, la gerencia dispone de un **Panel Administrativo Privado** diseñado para manejarse cómodamente desde el teléfono móvil, sin requerir conocimientos técnicos.

**Principales beneficios operativos para el negocio:**
- **Autonomía total e inmediata:** Cambios de precios, nuevos platos, promociones, métodos de pago, modalidades de entrega, horarios o cierres por agotamiento de ingredientes se reflejan al instante en los teléfonos de todos los clientes.
- **Cero comisiones por pedido:** Las ventas ingresan directamente al WhatsApp del establecimiento, sin cargos porcentuales de intermediación por cada venta realizada.
- **Reducción de errores en atención y cocina:** Cada mensaje recibido en WhatsApp llega con cantidades, adicionales, instrucciones especiales, datos validados del cliente, dirección coherente de entrega, método de pago y monto exacto ya calculados, eliminando confusiones o preguntas repetitivas por chat.
- **Protección contra ventas fuera de horario o sin stock:** El sistema bloquea automáticamente el envío de pedidos cuando el local está cerrado y verifica en tiempo real la disponibilidad de cada plato y adicional en el segundo previo a confirmar la orden.
- **Imagen comercial profesional:** Identidad visual adaptable en tiempo real a los colores, logotipo, fotografía y estilo propio de la marca.

---

## 2. Objetivos y Alcance del Sistema

### 2.1 Objetivo General

Dotar al establecimiento de un canal propio de exhibición gastronómica y toma de pedidos digitales rápido, confiable y autoadministrable, que eleve la experiencia de compra del cliente final y simplifique la recepción de órdenes por WhatsApp.

### 2.2 Alcance Incluido (Qué resuelve el sistema)

1. **Catálogo Digital Autoadministrable 24/7:** Publicación ilimitada en el tiempo de categorías y platos con fotografías optimizadas, descripciones detalladas, precios en divisas (`$`), etiquetas de productos recomendados e indicadores de disponibilidad.
2. **Personalización de Identidad Visual en Vivo:** Control autónomo sobre logotipo, imagen de portada, paleta de colores corporativos, estilo geométrico de las tarjetas y formato de visualización del menú.
3. **Control Granular de Disponibilidad (Platos, Adicionales y Horario Operativo):** Capacidad de marcar como *"Agotado"* tanto un plato completo como cualquiera de sus adicionales individuales (hasta 5 por producto), así como pausar la recepción general de pedidos colocando el negocio en estado *"Cerrado"*.
4. **Configuración Dinámica de Pagos y Entregas:** Libertad total para activar o desactivar *Delivery* y *Retiro en tienda*, y para administrar los métodos de pago aceptados por el establecimiento.
5. **Validación Estricta de Datos e Inventario en Tiempo Real:** Verificación de coherencia en los datos ingresados por el comensal y comprobación automática de stock en la nube justo antes de abrir WhatsApp.
6. **Estructuración Automática de Pedidos hacia WhatsApp:** Cálculo automático de subtotales, adicionales y tarifa de envío, generando un resumen claro y listo para despachar.
7. **Resguardo de Información:** Herramienta integrada para exportar copias de seguridad completas del menú y restaurarlas cuando el propietario lo requiera.

### 2.3 Exclusiones del Alcance (Qué no incluye el sistema)

Para mantener una operación ligera, directa y libre de comisiones bancarias de terceros, quedan fuera del alcance de esta plataforma:
- **Pasarelas de cobro bancario automático en línea:** El sistema no debita tarjetas bancarias ni ejecuta cobros electrónicos automáticos dentro de la página web. El cliente indica su método de pago preferido entre los habilitados por el local y la verificación o envío del comprobante se realiza directamente en la conversación de WhatsApp con el comercio.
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
- **RF-PUB-07 · Cierre de Pedido Adaptable (Modalidades y Pagos Dinámicos):** Dentro del carrito, el sistema presenta únicamente las modalidades de entrega habilitadas por el negocio (**Delivery** y/o **Retiro en tienda**; si *Delivery* está desactivado, oculta automáticamente el campo de dirección y el recargo de envío) y muestra exclusivamente los **Métodos de pago activos** configurados desde el panel administrativo.
- **RF-PUB-08 · Validación de Stock en Tiempo Real previo a WhatsApp:** Al pulsar **"Enviar pedido por WhatsApp"**, el sistema consulta en vivo a la nube el estado actual del local y de todos los platos y adicionales del carrito. Si algún producto o adicional pasó a *"Agotado"* mientras el cliente armaba su orden, el sistema **detiene el envío**, retira automáticamente el elemento agotado recalculando el total, muestra un aviso claro detallando exactamente qué se agotó y permite regresar al menú para elegir otra opción. Si todo está disponible, abre WhatsApp con el pedido listo para enviar.
- **RF-PUB-09 · Bloqueo Automático de Recepción de Pedidos cuando el Local está Cerrado:** Si el estado del negocio se encuentra marcado como **Cerrado** (indicador rojo), los comensales pueden seguir explorando libremente el menú y sus precios, pero dentro del carrito el botón **"Enviar pedido por WhatsApp"** queda deshabilitado junto a un aviso destacado que informa que el establecimiento está cerrado en ese momento y muestra su horario de atención. En cuanto el administrador cambia el estado a **Abierto**, el envío de pedidos se habilita de inmediato.
- **RF-PUB-10 · Validación Estricta de Formato en Datos del Cliente:** Para garantizar órdenes reales y legibles en WhatsApp, el campo **Nombre y Apellido** acepta estrictamente caracteres alfabéticos (incluyendo acentos, `ü` y `ñ`) y espacios con un mínimo de 3 letras reales, bloqueando en tiempo real cualquier número o símbolo (`@`, `*`, `#`, `$`, etc.) con un aviso claro. Cuando la orden es por **Delivery**, el campo **Dirección de entrega y referencia** admite únicamente letras, números y signos básicos de ubicación (`. , # - /`), exigiendo al menos 10 caracteres de extensión y un mínimo obligatorio de 2 palabras alfabéticas para impedir textos incoherentes o compuestos solo por números.

### 3.2 Panel Administrativo Privado (`/admin`)

El centro de control es accesible únicamente escribiendo `/admin` al final de la dirección web del negocio e iniciando sesión con las credenciales autorizadas del propietario.

- **RF-ADM-01 · Control de Acceso Seguro y Vista Previa:** Pantalla de ingreso protegida mediante correo electrónico y contraseña en la nube. Una vez dentro, incluye en la barra superior el botón discreto **"Ver tienda pública"** (que abre el menú público en una nueva pestaña para verificar cambios) y el botón de cierre de sesión.
- **RF-ADM-02 · Gestión de Productos y Disponibilidad Instantánea:** Listado completo con buscador rápido, contador de productos activos/agotados, edición, eliminación con paso de confirmación e **interruptor directo Disponible / Agotado** de un solo toque.
- **RF-ADM-03 · Constructor y Pausa Individual de Adicionales (Máx. 5 por Producto):** Dentro del formulario de creación o edición de cada plato, el propietario dispone de un constructor para añadir hasta **5 adicionales opcionales** con nombre y precio (o sin costo). Cada adicional cuenta con su propio interruptor **Disponible / Agotado** para pausarlo temporalmente sin borrarlo, además de su botón individual de eliminación.
- **RF-ADM-04 · Optimización Fotográfica `.webp` y Caché Prolongada:** Al subir fotografías desde la cámara o galería para productos, logotipo o portada, el sistema redimensiona automáticamente la imagen en el navegador a un máximo de **800 píxeles de ancho** en formato **`.webp`** de alta eficiencia (calidad `0.80`) y la almacena en la nube con una directiva de **memoria caché prolongada de 1 año**, logrando cargas ultrarrápidas en teléfonos móviles y reduciendo al mínimo el consumo mensual de transferencia de datos.
- **RF-ADM-05 · Administración y Orden de Categorías:** Permite crear nuevas categorías, renombrar las existentes, cambiar su orden de aparición mediante flechas (**Subir / Bajar**) y eliminar categorías mostrando previamente cuántos productos contienen.
- **RF-ADM-06 · Editor Visual y de Marca en Tiempo Real:** Panel interactivo con vista previa instantánea que permite:
  - Actualizar **Foto de Perfil (Logo)** y **Foto de Portada**.
  - Aplicar cualquiera de las **5 paletas gastronómicas predefinidas de un clic** (*Burger Fuego*, *Cafetería Tostada*, *Pizzería Italiana*, *Sushi Minimal*, *Postres Pastel*) o elegir libremente los 4 colores base (*Principal, Fondo, Tarjetas y Texto*).
  - Elegir la **Forma de Tarjetas** (*Bordes Redondeados*, *Cuadrado Minimalista* o *Circular / Cápsula*).
  - Elegir la **Distribución del Menú** (*Lista Compacta*, *Cuadrícula de 2 Columnas* o *Tarjetas Grandes Panorámicas*).
- **RF-ADM-07 · Configuración Operativa, Modalidades de Entrega y Métodos de Pago:** Edición integral de nombre comercial, descripción corta, número de WhatsApp receptor, interruptor general **Abierto / Cerrado**, **interruptores independientes para activar o desactivar Delivery (Envío a domicilio) y Retiro en tienda (Pickup)**, **gestor dinámico para agregar, editar y eliminar libremente los Métodos de Pago aceptados** (ej. *Pago Móvil*, *Zelle*, *Efectivo*, *Binance*, *Punto de Venta*), tarifa de Delivery, horarios, tiempo estimado, dirección física, enlace de Google Maps, Instagram y cambio de contraseña administrativa.
- **RF-ADM-08 · Respaldo y Restauración de Seguridad:** Botones dedicados para **Descargar Copia de Seguridad (`.json`)** con toda la información del menú, métodos de pago, modalidades y configuración visual, y **Restaurar Copia (`.json`)** para recuperar o restablecer el catálogo completo de forma inmediata.

---

## 4. Infraestructura en la Nube y Capacidades Incluidas (Vercel & Supabase)

Su sistema opera sobre dos plataformas tecnológicas líderes a nivel mundial, seleccionadas por su velocidad, estabilidad y seguridad empresarial:

### 4.1 Alojamiento Web de Alta Velocidad (Vercel)

La interfaz web del menú y del panel administrativo se encuentra publicada en **Vercel**, una red global de distribución que entrega la página desde servidores de alta velocidad.
- **Disponibilidad continua 24/7:** Su menú permanece accesible día y noche desde cualquier navegador móvil o de escritorio.
- **Certificado de Seguridad SSL incluido (Candado Seguro HTTPS):** Toda la comunicación entre los teléfonos de sus clientes, su panel administrativo e internet viaja cifrada, brindando plena confianza al visitante.
- **Capacidad de tráfico mensual:** Incluye hasta **100 GB de transferencia de datos mensuales**, capacidad holgada para atender decenas de miles de visitas al mes con tiempos de carga inmediatos.

### 4.2 Base de Datos Segura y Galería de Imágenes (Supabase)

Toda la información viva del restaurante (categorías, platos, precios, estado de disponibilidad, modalidades, métodos de pago, colores y fotografías) se resguarda en **Supabase**, una plataforma segura en la nube configurada con políticas estrictas de protección: cualquier cliente puede visualizar la carta, pero **únicamente el propietario con sesión iniciada puede crear, modificar o eliminar información**.

Las capacidades incluidas en su plan base comprenden:
- **500 MB de Base de Datos en la Nube:** Destinados exclusivamente a guardar textos y configuraciones (productos, descripciones, categorías, adicionales, horarios y colores). Dado que el texto ocupa un espacio mínimo, 500 MB permiten almacenar miles de platos y configuraciones sin inconvenientes.
- **1 GB Exclusivo para Fotografías del Menú:** Espacio dedicado a las imágenes de portada, logotipo y platos.
- **Motor Integrado de Compresión `.webp` y Caché de 1 Año:** Cada vez que usted sube una fotografía desde su teléfono o computadora, el sistema la redimensiona automáticamente a un máximo de **800 píxeles de ancho** en formato **`.webp`** (calidad `0.80`), logrando que cada foto pese habitualmente **menos de 80 – 100 KB** sin perder nitidez ni atractivo gastronómico, y activando almacenamiento en caché por **1 año** en el navegador de los clientes recurrentes. Gracias a ello, **1 GB rinde para miles de fotografías** y maximiza la velocidad en redes móviles.

### 4.3 Cláusula de Capacidad de Tráfico Mensual y Escalamiento Comercial (Límite de 5 GB en Supabase)

Para total transparencia operativa, se detalla el funcionamiento del tráfico mensual de base de datos e imágenes incluido en el plan base gratuito de **Supabase**:

- **Capacidad mensual incluida (5 GB de *Egress*):** El plan base gratuito de Supabase contempla **5 GB mensuales de transferencia saliente de datos y fotografías (*Egress*)**. Gracias a la compresión en formato `.webp` (máximo 800 px) y a la caché prolongada en los teléfonos de los usuarios, esta cuota está optimizada para soportar aproximadamente entre **5,000 y 15,000 visitas mensuales**, variando según el número de fotos del menú y la recurrencia de los clientes.
- **Advertencia por alto volumen de tráfico:** En caso de que el establecimiento alcance un volumen elevado de visitas y pedidos que consuma la totalidad de los **5 GB incluidos** antes del cierre del mes calendario, el proveedor de nube (**Supabase**) puede limitar o restringir temporalmente la carga de fotografías y las consultas al catálogo hasta el reinicio automático del ciclo mensual siguiente o hasta realizar una ampliación de plan.
- **Escalamiento comercial ante crecimiento del negocio:** Alcanzar este umbral constituye una señal directa de alto flujo comercial y rentabilidad en ventas digitales. En dicho escenario, el propietario del establecimiento deberá contratar y abonar directamente ante el proveedor su plan comercial superior (**Supabase Pro**, actualmente con un valor referencial de **$25 USD/mes**, que amplía la cuota a **250 GB mensuales de transferencia**, incrementa el almacenamiento y mantiene la base de datos activa sin pausas), quedando dicho pago mensual bajo cargo y responsabilidad exclusiva del cliente.

---

## 5. Políticas de Uso, Continuidad Operativa y Consideraciones Importantes (SLA y Riesgos Operativos)

Para garantizar una operación fluida a largo plazo, es importante tener presentes las siguientes condiciones operativas de los servicios en la nube y del entorno de telecomunicaciones:

### 5.1 Continuidad de Actividad (Pausa Automática por Inactividad Prolongada)

El plan base en la nube mantiene su menú digital y su base de datos activos **24/7 de manera ininterrumpida** mientras el establecimiento mantenga su flujo habitual de visitas de clientes o ediciones en el panel.

> **Importante en cierres por vacaciones o remodelación:** Por políticas de ahorro energético del proveedor de base de datos en su plan base gratuito, si el sistema pasa **más de 7 días continuos sin recibir absolutamente ninguna visita ni movimiento administrativo**, la base de datos entra automáticamente en **modo de pausa/hibernación** y requiere reactivación manual desde el panel de la cuenta en la nube (proceso que toma un par de minutos y conserva intactos todos sus datos).
>
> **Buena práctica recomendada:** Si el restaurante cierra temporalmente por vacaciones durante más de una semana, basta con abrir el menú desde el teléfono o realizar un toque en `/admin` una vez cada 5 o 6 días para mantener el servidor activo sin interrupción.

### 5.2 Gestión de Capacidad y Almacenamiento

Su plataforma cuenta con cuotas mensuales y de almacenamiento amplias incluidas sin costo mensual de servidor dentro del plan base (**500 MB de registros de datos, 1 GB de galería fotográfica, 5 GB de transferencia en Supabase y 100 GB de ancho de banda web en Vercel**), dimensionadas para cubrir con holgura la operación habitual de un restaurante o cafetería.

No obstante, aunque el sistema comprime automáticamente cada fotografía subida y aprovecha la caché del navegador, un crecimiento extraordinario de visitas masivas o la carga reiterada e indiscriminada de archivos innecesarios podría llegar a consumir la cuota gratuita incluida. En caso de requerir mayor capacidad por expansión comercial, el negocio siempre dispone de la opción de actualizar directamente su cuenta en el proveedor de nube (**Vercel** o **Supabase**) a un plan comercial pago, conservando intacto todo su sistema y catálogo.

### 5.3 Conectividad y Factores de Red Local (Operación en Venezuela)

Al tratarse de una plataforma 100% alojada en la nube, la rapidez con la que abre el menú o se guardan los cambios administrativos depende directamente de la calidad de conexión a internet disponible en ese instante tanto en el local como en el teléfono del cliente.

- **Factores externos al sistema:** Intermitencias del servicio de internet local, cortes eléctricos, congestión de radiobases de operadoras móviles nacionales (Movistar, Digitel, Movilnet) o bloqueos/fallos temporales de resolución DNS aplicados por proveedores de internet en Venezuela son eventos de infraestructura externa ajenos al funcionamiento del software.
- **Protección ante microcortes:** Como respaldo para el comensal, el sistema conserva automáticamente en la memoria del teléfono los platos agregados al carrito. Si el cliente sufre una caída momentánea de señal mientras revisa el menú, su selección permanece intacta para que pueda enviar el pedido apenas recupere conexión.

---

## 6. Actores, Casos de Uso y Manual Rápido de Operación

### 6.1 Actores y Casos de Uso Principales

| Actor | Rol en el Sistema | Casos de Uso Principales |
| :--- | :--- | :--- |
| **Comensal / Cliente Final** | Visitante que accede al enlace público (`/`) desde su teléfono o computadora para consultar la carta y realizar un pedido. | • Consultar menú, precios, recomendados, horarios y ubicación en Google Maps.<br>• Buscar platos o filtrar por categoría.<br>• Personalizar productos con adicionales disponibles y notas para cocina.<br>• Elegir modalidad habilitada (Delivery o Retiro), método de pago activo, completar datos validados y enviar su pedido a WhatsApp. |
| **Propietario / Administrador** | Responsable autorizado del negocio que gestiona el catálogo, reglas operativas e imagen del local desde `/admin`. | • Abrir o cerrar la recepción de pedidos del local en vivo.<br>• Habilitar o deshabilitar Delivery y Retiro en tienda.<br>• Agregar, editar o eliminar métodos de pago aceptados.<br>• Crear, editar o eliminar categorías y productos, y marcar como *Agotado* platos o adicionales individuales.<br>• Personalizar colores, logotipo, portada y diseño, y gestionar copias de seguridad. |

---

### 6.2 Manual Rápido de Operación Paso a Paso

Toda la administración puede realizarse cómodamente desde el navegador de su teléfono móvil siguiendo estos pasos:

#### Paso 1: Cómo entrar al Panel Administrativo (`/admin`)
1. Abra el navegador de su teléfono o computadora y escriba la dirección web de su menú seguida de **`/admin`** (por ejemplo: `https://sumenu.vercel.app/admin`).
2. Ingrese su **Correo electrónico** de administrador y su **Contraseña de acceso**.
3. Pulse **"Entrar al panel"**.
4. En cualquier momento puede tocar el botón superior **"Ver tienda pública"** para abrir su menú en una pestaña nueva tal como lo ven sus clientes. Cuando termine de gestionar en un equipo compartido, pulse el ícono de **Cerrar sesión** arriba a la derecha.

#### Paso 2: Cómo abrir/cerrar el local, configurar Entregas, Métodos de Pago y WhatsApp
1. Dentro de `/admin`, toque la cuarta pestaña: **"Local y Respaldo"**.
2. En **Estado actual del local**, toque el botón para alternar entre **🟢 Abierto** (habilita los pedidos) y **🔴 Cerrado** (permite ver el menú pero bloquea el envío de pedidos mostrando su horario).
3. En **Modalidades de Entrega**, active o desactive libremente los interruptores de **Delivery (Envío a domicilio)** y **Retiro en tienda (Pickup)** según cómo trabaje su negocio.
4. En **Métodos de Pago Aceptados**, añada nuevos métodos escribiendo su nombre y pulsando **"Añadir"**, edite el nombre con el ícono de lápiz o elimine los que no utilice con el ícono de papelera.
5. Más abajo actualice **Nombre del local**, **Descripción corta**, **WhatsApp receptor de pedidos** (con código de país sin `+` ni espacios, ej. `584121234567`), **Costo de Delivery ($)**, **Horarios**, **Tiempo estimado**, **Dirección** y enlace de **Google Maps**.
6. Deslice hasta abajo y pulse **"Guardar datos del local"**.

#### Paso 3: Cómo cambiar colores, portada, logo y estilo del menú
1. Toque la tercera pestaña: **"Visual y Marca"**.
2. En **Vista previa en vivo** verá al instante cómo lucirá cada cambio antes de publicarlo.
3. En **Imágenes de Marca**, pulse **"Cambiar logo"** o **"Cambiar portada"** para seleccionar una foto de su teléfono (el sistema la optimizará automáticamente a `.webp`).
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
2. Pulse **"Descargar Copia de Seguridad (.json)"**. Se guardará en su teléfono o computadora un archivo ligero con todos sus platos, categorías, precios, métodos de pago y diseño actual.
3. Se recomienda descargar una copia cada vez que realice actualizaciones importantes de carta o precios. Si alguna vez necesita recuperar esa versión exacta, basta con pulsar **"Restaurar Copia (.json)"** y seleccionar el archivo guardado.

---

## 7. Modalidades de Entrega Comercial y Propiedad de Infraestructura

Para adaptarse al modelo operativo y de inversión de cada establecimiento, el sistema puede adquirirse e implementarse bajo una de las siguientes dos modalidades comerciales:

### 7.1 Modalidad A — Entrega Llave en Mano (Propiedad Total del Cliente)

Bajo este esquema, la plataforma completa se despliega sobre cuentas independientes creadas directamente a nombre y correo electrónico del propietario del establecimiento (**Vercel**, **Supabase** y, en caso de contratarlo, su propio dominio comercial `.com` o `.co`). Al finalizar la puesta en marcha, se hace entrega formal al cliente de su enlace público del menú, su enlace privado `/admin` con sus claves de acceso y la totalidad de las credenciales maestras de su propia infraestructura en la nube.

- **Ventajas para el cliente:**
  - **Propiedad absoluta desde el primer día:** Titularidad total e independiente sobre sus cuentas en la nube, base de datos, fotografías y dominio web.
  - **Cero pagos mensuales al desarrollador:** No existe cuota recurrente de mantenimiento ni alquiler de plataforma hacia el proveedor tecnológico.
  - **Libertad total sobre su infraestructura:** Control pleno para administrar sus servicios en la nube o escalar planes directamente con los proveedores cuando su negocio crezca.
- **Consideraciones a tener en cuenta:**
  - **Mayor inversión inicial:** Se adquiere mediante un pago único de implementación y entrega definitiva.
  - **Autogestión de cuentas y renovaciones:** El propietario asume el resguardo directo de sus contraseñas maestras, la atención de avisos de sus proveedores en la nube (como evitar la pausa por inactividad prolongada) y la renovación anual de su dominio web propio si aplica.
  - **Soporte evolutivo bajo cotización:** Concluido el período de garantía inicial de entrega, cualquier soporte técnico adicional, reconfiguración o nuevo requerimiento se cotiza de forma puntual por evento.

### 7.2 Modalidad B — Servicio Administrado (Alojamiento y Mantenimiento Gestionado)

Bajo este esquema, el alojamiento en la nube, la administración técnica de servidores, el monitoreo operativo y el mantenimiento preventivo son gestionados íntegramente por el proveedor tecnológico a cambio de una cuota periódica acordada. El propietario recibe exclusivamente su enlace público del menú (`/`), su acceso operativo diario al panel administrativo (`/admin`) con usuario y contraseña, y soporte continuo, sin necesidad de lidiar con paneles técnicos de servidores ni código fuente.

- **Ventajas para el cliente:**
  - **Menor inversión inicial:** Facilita la adopción inmediata de la plataforma con un desembolso inicial reducido.
  - **Cero preocupaciones técnicas:** El proveedor técnico se encarga de mantener los servidores operativos, supervisar el rendimiento, aplicar mejoras de estabilidad y brindar asistencia continua.
  - **Puesta en marcha ágil:** El propietario se concentra exclusivamente en administrar sus platos, precios y ventas diarias desde `/admin`.
- **Consideraciones a tener en cuenta:**
  - **Cuota periódica de servicio:** Requiere el pago puntual de la tarifa periódica establecida para mantener el menú activo y respaldado en línea.
  - **Alcance administrativo acotado a la operación diaria:** El cliente cuenta con control total sobre su catálogo, precios, horarios e identidad visual desde `/admin`, pero no posee acceso directo a las consolas internas de servidores, bases de datos ni código base.

### 7.3 Cuadro Comparativo de Modalidades

| Característica | Modalidad A: Llave en Mano | Modalidad B: Servicio Administrado |
| :--- | :--- | :--- |
| **Titularidad de cuentas en la nube** | Propiedad directa del cliente | Gestionadas por el proveedor técnico |
| **Esquema de pago** | Inversión única inicial | Inversión inicial menor + cuota periódica |
| **Acceso al panel diario (`/admin`)** | Completo e ilimitado | Completo e ilimitado |
| **Acceso a servidores (Vercel / Supabase)** | Incluido (credenciales entregadas) | No incluido (administrado por soporte) |
| **Mantenimiento y monitoreo técnico** | A cargo del propietario (o por evento) | Incluido durante la vigencia del servicio |

---

## 8. Términos, Condiciones, Deslinde de Responsabilidad y Acta de Conformidad

Las siguientes cláusulas regulan el uso comercial del sistema, delimitan las responsabilidades de las partes y formalizan la recepción conforme de la plataforma:

### 8.1 Veracidad de Precios, Inventario y Contenido Publicado

El propietario y/o representante del establecimiento es el **único responsable legal, fiscal y comercial** de toda la información publicada en su menú digital, incluyendo de manera enunciativa más no limitativa: exactitud de precios, descripciones de platos, declaración de ingredientes o alérgenos, promociones vigentes, actualización oportuna del estado de disponibilidad (*Abierto / Cerrado* y *Agotados*) y titularidad o derechos de uso sobre las fotografías, nombres comerciales y logotipos cargados en el sistema.

### 8.2 Transacciones Comerciales, Cobros y Logística Externa

El sistema opera estrictamente como una herramienta tecnológica de exhibición de catálogo y estructuración de pedidos enviados hacia la aplicación **WhatsApp**. El desarrollador **no interviene, procesa ni custodia dinero alguno**, por lo que queda expresamente libre de toda responsabilidad frente a pagos no recibidos, capturas o transferencias bancarias fraudulentas, aplicación de tasas cambiarias, reclamos de clientes finales sobre calidad o tiempos de preparación, así como cualquier eventualidad ocurrida durante el despacho en tienda o el traslado a domicilio (*Delivery*).

### 8.3 Disponibilidad, Políticas y Tarifas de Proveedores Externos

El funcionamiento continuo en internet se apoya en servicios tecnológicos globales de terceros (**Vercel**, **Supabase**, **WhatsApp / Meta**, registradores de nombres de dominio y operadoras de telecomunicaciones). El desarrollador no será responsable por caídas globales o regionales de dichos servicios, bloqueos de red de operadoras locales, ni por modificaciones futuras en las condiciones comerciales, reducción de cuotas gratuitas o ajustes de precios que dichos proveedores internacionales decidan aplicar en sus planes.

### 8.4 Propiedad Intelectual y Licencia de Uso Comercial

Con la adquisición del sistema, el establecimiento contratante recibe una **licencia de uso comercial exclusiva para la operación de su propio negocio gastronómico**. La arquitectura de software y su código base constituyen propiedad intelectual protegida del desarrollador; en consecuencia, queda **estrictamente prohibida la reproducción total o parcial, copia, ingeniería inversa, cesión, sublicenciamiento, distribución o reventa del código fuente** a terceros o a otros comercios sin la autorización previa, expresa y por escrito del desarrollador.

### 8.5 Garantía Técnica y Alcance de Nuevos Desarrollos

El desarrollador garantiza el correcto funcionamiento técnico de todas las herramientas y requisitos funcionales detallados en el presente documento al momento de la entrega oficial. Cualquier solicitud posterior que implique el desarrollo de módulos nuevos, integraciones con sistemas administrativos o fiscales externos, pasarelas bancarias en línea o rediseños estructurales fuera del alcance aquí suscrito será evaluada y cotizada mediante presupuesto independiente.

---

### 8.6 Acta de Aceptación y Conformidad de Entrega

Por medio de la presente acta, las partes dejan constancia de que la **Plataforma de Menú Digital y Pedidos por WhatsApp** ha sido entregada, revisada y probada satisfactoriamente en su vista pública (`/`) y en su panel administrativo (`/admin`), encontrándose plenamente operativa conforme a las especificaciones técnicas, alcances, condiciones de infraestructura y términos establecidos en este documento.

| Datos de Formalización | Información Registrada |
| :--- | :--- |
| **Nombre Comercial del Establecimiento** | ________________________________________________________ |
| **Nombre y Apellido del Propietario / Representante** | ________________________________________________________ |
| **Documento de Identidad / Cédula / RIF (Cliente)** | ________________________________________________________ |
| **Nombre y Apellido del Desarrollador / Consultor** | ________________________________________________________ |
| **Documento de Identidad / Cédula (Desarrollador)** | ________________________________________________________ |
| **Modalidad Comercial Seleccionada** | `[  ]` **Modalidad A:** Entrega Llave en Mano (Propiedad Total)<br>`[  ]` **Modalidad B:** Servicio Administrado (Cuota Periódica) |
| **Enlace Público del Menú (`/`)** | ________________________________________________________ |
| **Enlace del Panel Administrativo (`/admin`)** | ________________________________________________________ |
| **Lugar y Fecha de Entrega** | __________________________, ____ de ______________ de 202___ |

<br>

| Firma de Conformidad del Propietario (Cliente) | Firma del Desarrollador / Proveedor Tecnológico |
| :--- | :--- |
| <br><br>_____________________________________________<br>**Firma y Sello (si aplica)**<br>Acepto las especificaciones y términos descritos | <br><br>_____________________________________________<br>**Firma del Consultor Responsable**<br>Constancia de entrega operativa |
