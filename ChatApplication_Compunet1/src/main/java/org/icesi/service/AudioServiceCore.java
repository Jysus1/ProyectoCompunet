package org.icesi.service;

import org.icesi.db.DatabaseManager;
import org.icesi.model.VoiceMessage;
import java.util.List;
import java.util.Map;

// Servicio core para la lógica de negocio de audio
public class AudioServiceCore {
    private final DatabaseManager db;
    
    public AudioServiceCore(DatabaseManager db) {
        this.db = db;
    }
    
    // Obtiene un mensaje de voz por ID
    public byte[] getVoiceMessageData(int messageId, boolean isGroup) {
        if (isGroup) {
            return db.getGroupVoiceMessage(messageId);
        } else {
            return db.getPrivateVoiceMessage(messageId);
        }
    }
    
    // Obtiene el historial de mensajes de voz
    public List<Map<String, Object>> getVoiceHistory(int chatId, boolean isGroup, int limit) {
        // Reutiliza la lógica de historial general
        if (isGroup) {
            return db.getHistoryForGroup(chatId);
        } else {
            return db.getHistoryForUser(chatId);
        }
    }
}

