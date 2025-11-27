package org.icesi.service;

import org.icesi.db.DatabaseManager;
import org.icesi.model.Message;
import org.icesi.model.VoiceMessage;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CopyOnWriteArrayList;

// Servicio core para la lógica de negocio del chat
public class ChatServiceCore {
    private final DatabaseManager db;
    private final Map<String, List<ChatCallback>> subscriptions = new ConcurrentHashMap<>();
    
    public ChatServiceCore(DatabaseManager db) {
        this.db = db;
    }
    
    // Interfaz para callbacks 
        void onNewMessage(Message msg);
        void onNewVoiceMessage(VoiceMessage voiceMsg);
    }
    
    // Guarda y distribuye un mensaje de texto
    public void sendMessage(int senderId, int recipientId, String content, boolean isGroup) {
        if (isGroup) {
            db.saveGroupMessage(senderId, recipientId, content);
        } else {
            db.savePrivateMessage(senderId, recipientId, content);
        }
        
        Message msg = new Message(senderId, recipientId, content, isGroup);
        String chatKey = isGroup ? "group:" + recipientId : "user:" + recipientId;
        
        // Notifica a los suscriptores
        List<ChatCallback> callbacks = subscriptions.get(chatKey);
        if (callbacks != null) {
            for (ChatCallback callback : callbacks) {
                callback.onNewMessage(msg);
            }
        }
    }
    
    // Obtiene el historial de mensajes
    public List<Map<String, Object>> getHistory(int chatId, boolean isGroup, int limit) {
        if (isGroup) {
            return db.getHistoryForGroup(chatId);
        } else {
            return db.getHistoryForUser(chatId);
        }
    }
    
    // Suscribe un callback a un chat
    public void subscribe(String chatKey, ChatCallback callback) {
        subscriptions.computeIfAbsent(chatKey, k -> new CopyOnWriteArrayList<>()).add(callback);
    }
    
    // Desuscribe un callback de un chat
    public void unsubscribe(String chatKey, ChatCallback callback) {
        List<ChatCallback> callbacks = subscriptions.get(chatKey);
        if (callbacks != null) {
            callbacks.remove(callback);
        }
    }
    
    // Guarda y distribuye un mensaje de voz
    public void sendVoiceMessage(int senderId, int recipientId, byte[] audioData, 
                                 boolean isGroup, String senderUsername) {
        if (isGroup) {
            db.saveGroupVoiceMessage(senderId, recipientId, audioData);
        } else {
            db.savePrivateVoiceMessage(senderId, recipientId, audioData);
        }
        
        VoiceMessage voiceMsg = new VoiceMessage(senderId, recipientId, audioData, isGroup, senderUsername);
        String chatKey = isGroup ? "group:" + recipientId : "user:" + recipientId;
        
        // Notifica a los suscriptores
        List<ChatCallback> callbacks = subscriptions.get(chatKey);
        if (callbacks != null) {
            for (ChatCallback callback : callbacks) {
                callback.onNewVoiceMessage(voiceMsg);
            }
        }
    }
}

