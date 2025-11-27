// Servicio de chat - patrón delegado
import { getChatService, getObjectAdapter, getCommunicator } from './IceClient.js';
import Ice from 'ice';


let currentCallbackServant = null;
let currentCallbackProxy = null;
let currentChatId = null;
let currentIsGroup = false;

// Envía un mensaje de texto
export async function sendMessage(messageDTO) {
  try {
    const service = getChatService();
    if (!service) {
      throw new Error("Servicio de chat no disponible");
    }
    await service.sendMessage(messageDTO);
    return { success: true };
  } catch (error) {
    console.error("[ChatService] Error enviando mensaje:", error);
    return { success: false, error: error.message };
  }
}

// Obtiene el historial de mensajes
export async function getHistory(chatId, isGroup, limit = 50) {
  try {
    const service = getChatService();
    if (!service) {
      throw new Error("Servicio de chat no disponible");
    }
    const messages = await service.getHistory(chatId, isGroup, limit);
    return { success: true, messages: messages || [] };
  } catch (error) {
    console.error("[ChatService] Error obteniendo historial:", error);
    return { success: false, error: error.message, messages: [] };
  }
}

// Suscribe a eventos en tiempo real
export async function subscribe(chatId, isGroup, onNewMessage, onNewVoiceMessage) {
  try {
    const service = getChatService();
    const adapter = getObjectAdapter();
    const communicator = getCommunicator();
    
    if (!service || !adapter) {
      throw new Error("Servicio de chat o adapter no disponible");
    }
    
    // Desuscribe del chat anterior si existe
    if (currentCallbackProxy && currentChatId) {
      try {
        await service.unsubscribe(currentChatId, currentIsGroup, currentCallbackProxy);
      } catch (e) {
        console.warn("[ChatService] Error desuscribiéndose del chat anterior:", e);
      }
    }
    
    // Crea el callback servant
    class ChatCallbackI extends Chat._ChatCallbackDisp {
      constructor(onMsg, onVoice) {
        super();
        this.onMsg = onMsg;
        this.onVoice = onVoice;
      }
      
      async onNewMessage(msg, current) {
        if (this.onMsg) this.onMsg(msg);
      }
      
      async onNewVoiceMessage(msg, current) {
        if (this.onVoice) this.onVoice(msg);
      }
      
      async onUserStatusChanged(userId, status, current) {
        // Manejar cambio de estado si es necesario
      }
      
      async onGroupUpdated(group, current) {
        // Manejar actualización de grupo si es necesario
      }
    }
    
    const callbackServant = new ChatCallbackI(onNewMessage, onNewVoiceMessage);
    
    // Agrega el servant al adapter y obtiene su proxy
    const identity = communicator.stringToIdentity(`callback_${Date.now()}`);
    const callbackObj = adapter.add(callbackServant, identity);
    const callbackProxy = Chat.ChatCallbackPrx.uncheckedCast(
      adapter.createProxy(identity)
    );
    
    // Suscribe al servicio
    await service.subscribe(chatId, isGroup, callbackProxy);
    
    // Guarda la referencia
    currentCallbackServant = callbackServant;
    currentCallbackProxy = callbackProxy;
    currentChatId = chatId;
    currentIsGroup = isGroup;
    
    console.log(`[ChatService] Suscrito a ${isGroup ? 'grupo' : 'usuario'} ${chatId}`);
    return { success: true };
  } catch (error) {
    console.error("[ChatService] Error suscribiéndose:", error);
    return { success: false, error: error.message };
  }
}

// Desuscribe de eventos
export async function unsubscribe(chatId, isGroup) {
  try {
    const service = getChatService();
    const adapter = getObjectAdapter();
    
    if (!service || !currentCallbackProxy) {
      return { success: true };
    }
    
    await service.unsubscribe(chatId, isGroup, currentCallbackProxy);
    
    // Remueve el servant del adapter
    if (adapter && currentCallbackServant) {
      try {
        const identity = adapter.remove(currentCallbackServant);
      } catch (e) {
        console.warn("[ChatService] Error removiendo callback:", e);
      }
    }
    
    currentCallbackProxy = null;
    currentCallbackServant = null;
    currentChatId = null;
    currentIsGroup = false;
    
    return { success: true };
  } catch (error) {
    console.error("[ChatService] Error desuscribiéndose:", error);
    return { success: false, error: error.message };
  }
}

// Exporta funciones individuales para compatibilidad
export const ChatService = {
  sendMessage,
  getHistory,
  subscribe,
  unsubscribe
};

