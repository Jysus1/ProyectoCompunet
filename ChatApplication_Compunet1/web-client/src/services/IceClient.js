// Cliente Ice para conectar con el servidor
import Ice from 'ice';

// Nota: Los archivos generados de Chat deben estar en ./generated/
// Generar con: slice2js --output-dir src/services/generated slice/chat.ice
// Por ahora usamos un stub básico - reemplazar con import real cuando se generen los archivos
// import Chat from './generated/Chat.js';

// Stub temporal para desarrollo (reemplazar cuando se generen los archivos)
const Chat = {
  ChatServicePrx: { 
    checkedCast: async (base) => base 
  },
  GroupServicePrx: { 
    checkedCast: async (base) => base 
  },
  AudioServicePrx: { 
    checkedCast: async (base) => base 
  },
  UserServicePrx: { 
    checkedCast: async (base) => base 
  },
  ChatCallbackPrx: { 
    uncheckedCast: (obj) => obj 
  },
  _ChatCallbackDisp: class {
    constructor() {}
  }
};

let communicator = null;
let objectAdapter = null;
let chatService = null;
let groupService = null;
let audioService = null;
let userService = null;

// Inicializa la conexión con Ice
export async function initializeIce() {
  try {
    // Inicializa el communicator
    communicator = Ice.initialize();
    
    // Crea un adapter para callbacks (necesario para recibir callbacks del servidor)
    objectAdapter = communicator.createObjectAdapter("");
    
    // Obtiene los proxies de los servicios
    const chatBase = communicator.stringToProxy("ChatService:ws -h localhost -p 10000");
    chatService = await Chat.ChatServicePrx.checkedCast(chatBase);
    
    const groupBase = communicator.stringToProxy("GroupService:ws -h localhost -p 10000");
    groupService = await Chat.GroupServicePrx.checkedCast(groupBase);
    
    const audioBase = communicator.stringToProxy("AudioService:ws -h localhost -p 10000");
    audioService = await Chat.AudioServicePrx.checkedCast(audioBase);
    
    const userBase = communicator.stringToProxy("UserService:ws -h localhost -p 10000");
    userService = await Chat.UserServicePrx.checkedCast(userBase);
    
    // Activa el adapter para callbacks
    objectAdapter.activate();
    
    console.log("[ICE] Conexión establecida con el servidor");
    return true;
  } catch (error) {
    console.error("[ICE] Error conectando:", error);
    return false;
  }
}

// Obtiene los servicios
export function getChatService() {
  return chatService;
}

export function getGroupService() {
  return groupService;
}

export function getAudioService() {
  return audioService;
}

export function getUserService() {
  return userService;
}

// Obtiene el adapter para crear callbacks
export function getObjectAdapter() {
  return objectAdapter;
}

// Obtiene el communicator
export function getCommunicator() {
  return communicator;
}

// Cierra la conexión
export function closeIce() {
  if (objectAdapter) {
    try {
      objectAdapter.deactivate();
    } catch (e) {
      console.error("[ICE] Error desactivando adapter:", e);
    }
  }
  if (communicator) {
    try {
      communicator.destroy();
    } catch (e) {
      console.error("[ICE] Error destruyendo communicator:", e);
    }
    communicator = null;
    objectAdapter = null;
  }
}

