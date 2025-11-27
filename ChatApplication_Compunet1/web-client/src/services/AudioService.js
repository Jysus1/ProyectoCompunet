// Servicio de audio - patrón delegado
import { getAudioService } from './IceClient.js';

// Envía un mensaje de voz
export async function sendVoiceMessage(voiceMessageDTO) {
  try {
    const service = getAudioService();
    if (!service) {
      throw new Error("Servicio de audio no disponible");
    }
    await service.sendVoiceMessage(voiceMessageDTO);
    return { success: true };
  } catch (error) {
    console.error("[AudioService] Error enviando audio:", error);
    return { success: false, error: error.message };
  }
}

// Obtiene un mensaje de voz por ID
export async function getVoiceMessage(messageId) {
  try {
    const service = getAudioService();
    if (!service) {
      throw new Error("Servicio de audio no disponible");
    }
    const voiceMsg = await service.getVoiceMessage(messageId);
    return { success: true, voiceMessage: voiceMsg };
  } catch (error) {
    console.error("[AudioService] Error obteniendo audio:", error);
    return { success: false, error: error.message };
  }
}

// Obtiene el historial de mensajes de voz
export async function getVoiceHistory(chatId, isGroup, limit = 50) {
  try {
    const service = getAudioService();
    if (!service) {
      throw new Error("Servicio de audio no disponible");
    }
    const history = await service.getVoiceHistory(chatId, isGroup, limit);
    return { success: true, history: history };
  } catch (error) {
    console.error("[AudioService] Error obteniendo historial de audio:", error);
    return { success: false, error: error.message };
  }
}

// Reproduce un mensaje de voz
export async function playVoiceMessage(voiceMessageDTO) {
  try {
    // Obtiene los datos de audio si no están incluidos
    let audioData = voiceMessageDTO.audioData;
    if (!audioData || audioData.length === 0) {
      const result = await getVoiceMessage(voiceMessageDTO.id);
      if (result.success) {
        audioData = result.voiceMessage.audioData;
      } else {
        throw new Error("No se pudieron obtener los datos de audio");
      }
    }

   
    const blob = new Blob([new Uint8Array(audioData)], { type: voiceMessageDTO.mimeType || 'audio/webm' });
    const url = URL.createObjectURL(blob);
    
    // Crea un elemento de audio y lo reproduce
    const audio = new Audio(url);
    audio.play();
    
    return { success: true, audio: audio };
  } catch (error) {
    console.error("[AudioService] Error reproduciendo audio:", error);
    return { success: false, error: error.message };
  }
}

// Exporta funciones como objeto
export const AudioService = {
  sendVoiceMessage,
  getVoiceMessage,
  getVoiceHistory,
  playVoiceMessage
};

