# ChatApplication_Compunet1 - Sistema de Chat en Tiempo Real con ZeroC Ice

## Descripción del Proyecto

Este proyecto es un sistema de chat en tiempo real que utiliza **ZeroC Ice (RPC)** para la comunicación entre el cliente web y el servidor Java, con **WebSockets de Ice** para actualizaciones en tiempo real. El sistema permite crear grupos de chat, enviar mensajes de texto y notas de voz, y visualizar el historial de conversaciones.

## Integrantes del Grupo

- Jesús David Tascon - A00408280

## Arquitectura del Sistema

```
┌─────────────────┐
│  Cliente Web    │
│  (HTML/CSS/JS)  │
│  + Webpack      │
└────────┬────────┘
         │ WebSocket (Ice)
         │ RPC Calls
         ▼
┌─────────────────┐
│  Servidor Ice   │
│  (Java)         │
│  Puerto 10000   │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Base de Datos  │
│  PostgreSQL     │
└─────────────────┘
```

### Componentes Principales

1. **Backend Java (Servidor Ice)**
   - Servicios RPC: `ChatService`, `GroupService`, `AudioService`, `UserService`
   - Servants de Ice que delegan en servicios core
   - Base de datos PostgreSQL para persistencia
   - WebSockets para comunicación en tiempo real

2. **Frontend Web (Cliente)**
   - HTML/CSS/JavaScript vanilla
   - Empaquetado con Webpack
   - Servicios que se comunican con Ice (patrón delegado)
   - Interfaz de usuario moderna y responsiva

3. **Definiciones Slice**
   - Archivos `.ice` que definen las interfaces RPC
   - Generación automática de código con Gradle  y slice2js

## Requerimientos de Ejecución

### Software Necesario

- **Java**: JDK 11 o superior
- **Gradle**: 7.0 o superior (incluido en el proyecto)
- **Node.js**: 16.0 o superior
- **npm**: 8.0 o superior
- **PostgreSQL**: 12.0 o superior
- **ZeroC Ice**: 3.7.10 (se descarga automáticamente con Gradle)

### Instalación de Dependencias

#### Backend Java

Las dependencias de Ice se descargan automáticamente con Gradle. Solo necesitas:

1. Asegúrate de tener PostgreSQL corriendo
2. Crea la base de datos (ver sección de configuración de BD)

#### Frontend Web

```bash
cd web-client
npm install
```

## Configuración de la Base de Datos

1. Crea una base de datos PostgreSQL:

```sql
CREATE DATABASE chatdb;
```

2. La base de datos se inicializa automáticamente al ejecutar el servidor por primera vez.

3. Si necesitas configurar la conexión, edita `src/main/java/org/icesi/db/DatabaseManager.java` y ajusta:
   - URL de conexión
   - Usuario
   - Contraseña

## Instrucciones de Ejecución

### 1. Compilar y Ejecutar el Servidor Java

```bash
# Compilar el proyecto (genera código a partir de archivos .ice)
./gradlew build

# Ejecutar el servidor Ice (método recomendado)
./gradlew runIceServer
```

O directamente con Java:

```bash
./gradlew build
java -cp build/classes/java/main:build/libs/* org.icesi.server.IceChatServer
```

**Nota para Windows**: Usa `gradlew.bat` en lugar de `./gradlew`:
```bash
gradlew.bat build
gradlew.bat runIceServer
```

El servidor se iniciará en `ws://0.0.0.0:10000` y mostrará:

```
╔════════════════════════════════╗
║   SERVIDOR ICE DE CHAT         ║
╚════════════════════════════════╝
[ICE] Servidor iniciado en ws://0.0.0.0:10000
[ICE] Servicios disponibles:
  - ChatService
  - GroupService
  - AudioService
  - UserService
[ICE] Esperando conexiones...
```

### 2. Generar Código JavaScript a partir de Archivos Slice

Si necesitas regenerar los archivos JavaScript desde los archivos `.ice`:

```bash
cd web-client
npm run generate-ice
```

**Nota**: Esto requiere tener `slice2js` instalado. Si no lo tienes, el proyecto incluye un stub básico que permite desarrollo.

### 3. Construir el Frontend Web

```bash
cd web-client

# Modo desarrollo
npm run dev

# Modo producción
npm run build
```

### 4. Servir el Frontend

#### Opción A: Usando webpack-dev-server (Recomendado para desarrollo)

```bash
cd web-client
npm run serve
```

El cliente estará disponible en `http://localhost:8080`

#### Opción B: Servidor estático simple

```bash
cd web-client/dist
python -m http.server 8080
# o
npx serve -p 8080
```

## Flujo de Comunicación Cliente-Servidor

### 1. Inicialización

1. El cliente web se conecta al servidor Ice mediante WebSocket (`ws://localhost:10000`)
2. El cliente obtiene proxies para los servicios: `ChatService`, `GroupService`, `AudioService`, `UserService`
3. El usuario inicia sesión con un nombre de usuario

### 2. Envío de Mensajes de Texto

1. El usuario escribe un mensaje y presiona "Enviar"
2. El cliente llama a `ChatService.sendMessage(messageDTO)` vía RPC
3. El servidor:
   - Guarda el mensaje en la base de datos
   - Notifica a todos los clientes suscritos al chat mediante callbacks
4. Los clientes reciben el mensaje en tiempo real y actualizan la UI

### 3. Envío de Notas de Voz

1. El usuario presiona y mantiene el botón de grabar
2. El navegador graba audio usando `MediaRecorder` API
3. Al soltar, el audio se convierte a bytes y se envía mediante `AudioService.sendVoiceMessage(voiceMessageDTO)`
4. El servidor guarda el audio y notifica a los clientes suscritos
5. Los clientes muestran un botón de reproducir para cada nota de voz

### 4. Suscripción a Eventos en Tiempo Real

1. Cuando un usuario selecciona un chat, el cliente se suscribe mediante:
   ```javascript
   ChatService.subscribe(chatId, isGroup, onNewMessage, onNewVoiceMessage)
   ```
2. El servidor registra el callback del cliente
3. Cuando llega un nuevo mensaje, el servidor llama al callback del cliente
4. El cliente actualiza la UI automáticamente

### 5. Historial de Mensajes

1. Al seleccionar un chat, el cliente llama a `ChatService.getHistory(chatId, isGroup, limit)`
2. El servidor consulta la base de datos y retorna los mensajes
3. El cliente renderiza el historial en la UI

## Patrón Delegado

### Frontend (Cliente Web)

El frontend está organizado en capas claramente separadas:

- **Servicios** (`web-client/src/services/`):
  - `IceClient.js`: Maneja la conexión con Ice
  - `ChatService.js`: Servicio de chat (envío, historial, suscripciones)
  - `GroupService.js`: Servicio de grupos (crear, listar)
  - `AudioService.js`: Servicio de audio (enviar, reproducir)
  - `UserService.js`: Servicio de usuarios (login, listar)

- **Controlador de UI** (`UIController.js`):
  - Maneja la manipulación del DOM
  - Renderiza mensajes, chats, etc.
  - No se comunica directamente con el backend

- **Aplicación Principal** (`app.js`):
  - Orquesta los servicios y el controlador de UI
  - Maneja eventos de usuario

### Backend (Servidor Java)

El backend también sigue el patrón delegado:

- **Servicios Core** (`org.icesi.service.*`):
  - `ChatServiceCore`: Lógica de negocio del chat
  - `GroupServiceCore`: Lógica de negocio de grupos
  - `AudioServiceCore`: Lógica de negocio de audio
  - `UserServiceCore`: Lógica de negocio de usuarios

- **Servants de Ice** (`org.icesi.rpc.*`):
  - `ChatServiceI`: Adaptador entre interfaz Ice y `ChatServiceCore`
  - `GroupServiceI`: Adaptador entre interfaz Ice y `GroupServiceCore`
  - `AudioServiceI`: Adaptador entre interfaz Ice y `AudioServiceCore`
  - `UserServiceI`: Adaptador entre interfaz Ice y `UserServiceCore`

- **Modelos y Base de Datos**:
  - `DatabaseManager`: Acceso a la base de datos
  - Modelos: `Message`, `VoiceMessage`, `User`, etc.

## Interfaces Slice

Las interfaces están definidas en `slice/chat.ice`:

- **DTOs**: `UserDTO`, `MessageDTO`, `VoiceMessageDTO`, `GroupDTO`
- **Servicios**: `ChatService`, `GroupService`, `AudioService`, `UserService`
- **Callbacks**: `ChatCallback` para eventos en tiempo real

## Funcionalidades Implementadas

### Crear Grupos de Chat
- Interfaz para crear grupos con nombre y lista de miembros
- Actualización en tiempo real de la lista de grupos

### Enviar Mensajes de Texto
- Mensajes a usuarios individuales o grupos
- Actualización en tiempo real sin recargar la página
- Persistencia en base de datos

### Visualizar Historial
- Historial de mensajes de texto y audio
- Carga paginada (últimos 50 mensajes)
- Diferenciación entre mensajes privados y grupales

### Envío de Notas de Voz
- Grabación de audio desde el navegador
- Envío mediante WebSockets de Ice
- Reproducción de notas de voz recibidas

### Tiempo Real
- Suscripción a eventos mediante callbacks de Ice
- Actualización automática de la UI cuando llegan nuevos mensajes

## Detalles Técnicos

### Manejo de Audio

- **Grabación**: Usa `MediaRecorder` API del navegador
- **Formato**: `audio/webm` (compatible con navegadores modernos)
- **Envío**: Los datos de audio se convierten a `ByteSeq` (secuencia de bytes) para Ice
- **Reproducción**: Se crea un `Blob` desde los bytes y se reproduce con `<audio>` o `Audio` API

### WebSockets de Ice

- El servidor escucha en `ws://0.0.0.0:10000`
- Los clientes se conectan mediante `ws://localhost:10000`
- Los callbacks requieren un `ObjectAdapter` en el cliente para recibir notificaciones

### Base de Datos

- Tablas principales: `users`, `groups`, `group_members`, `private_messages`, `group_messages`, `private_voice_messages`, `group_voice_messages`
- El esquema se crea automáticamente al iniciar el servidor por primera vez


- **Diseño Moderno**: Interfaz limpia con colores coherentes y tipografía legible
- **Animaciones**: Transiciones suaves para mensajes y modales
- **Responsive**: Layout adaptable con grid CSS
- **Feedback Visual**: Indicadores de grabación, estados de botones, mensajes de error/éxito
- **Scrollbar Personalizado**: Scrollbars estilizados para mejor presentación


- **Enter para Enviar**: Los usuarios pueden presionar Enter para enviar mensajes
- **Grabación Push-to-Talk**: Mantener presionado para grabar, soltar para enviar
- **Indicadores de Estado**: Muestra el estado de los usuarios (online/offline)
- **Lista de Chats**: Navegación clara entre chats y grupos
- **Mensajes Diferenciados**: Los mensajes enviados y recibidos tienen estilos diferentes

## Solución de Problemas

### El servidor no inicia

- Verifica que PostgreSQL esté corriendo
- Verifica que el puerto 10000 no esté en uso
- Revisa los logs del servidor para errores

### El cliente no se conecta

- Verifica que el servidor Ice esté corriendo
- Verifica la URL de conexión en `IceClient.js` (debe ser `ws://localhost:10000`)
- Abre la consola del navegador para ver errores

### Los mensajes no aparecen en tiempo real

- Verifica que la suscripción se haya realizado correctamente
- Revisa la consola del navegador para errores de callbacks
- Asegúrate de que los archivos generados de Ice estén presentes

### Error al generar código JavaScript desde Slice

- Instala `slice2js` de ZeroC Ice
- O usa el stub incluido en el proyecto

## Estructura del Proyecto

```
ChatApplication_Compunet1/
├── build.gradle                 # Configuración Gradle
├── settings.gradle
├── slice/
│   └── chat.ice                 # Definiciones Slice
├── src/main/java/org/icesi/
│   ├── server/
│   │   ├── IceChatServer.java  # Servidor principal Ice
│   │   ├── ChatServer.java     # Servidor TCP
│   │   └── ClientHandler.java
│   ├── rpc/                     # Servants de Ice
│   │   ├── ChatServiceI.java
│   │   ├── GroupServiceI.java
│   │   ├── AudioServiceI.java
│   │   └── UserServiceI.java
│   ├── service/                 
│   │   ├── ChatServiceCore.java
│   │   ├── GroupServiceCore.java
│   │   ├── AudioServiceCore.java
│   │   └── UserServiceCore.java
│   ├── db/
│   │   └── DatabaseManager.java
│   ├── model/
│   │   ├── Message.java
│   │   ├── VoiceMessage.java
│   │   └── User.java
│   └── ...
├── web-client/
│   ├── package.json
│   ├── webpack.config.js
│   ├── src/
│   │   ├── app.js               # Punto de entrada
│   │   ├── index.html
│   │   ├── styles.css
│   │   ├── UIController.js
│   │   └── services/
│   │       ├── IceClient.js
│   │       ├── ChatService.js
│   │       ├── GroupService.js
│   │       ├── AudioService.js
│   │       └── UserService.js
│   └── dist/                    # Archivos generados por webpack
└── proxy/                        # Proxy HTTP antiguo


