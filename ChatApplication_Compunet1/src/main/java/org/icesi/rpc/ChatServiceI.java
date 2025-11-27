package org.icesi.rpc;

import Chat.*;
import org.icesi.service.ChatServiceCore;
import org.icesi.db.DatabaseManager;
import org.icesi.model.Message;
import org.icesi.model.VoiceMessage;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;


public class ChatServiceI extends _ChatServiceDisp implements ChatServiceCore.ChatCallback {
    private final ChatServiceCore serviceCore;
    private final DatabaseManager db;
    private final Map<String, List<ChatCallbackPrx>> callbacks = new ConcurrentHashMap<>();
    
    public ChatServiceI(ChatServiceCore serviceCore, DatabaseManager db) {
        this.serviceCore = serviceCore;
        this.db = db;
    }
    
    @Override
    public void sendMessage(MessageDTO msg, com.zeroc.Ice.Current current) {
        int senderId = Integer.parseInt(msg.fromId);
        int recipientId = Integer.parseInt(msg.toId);
        
        serviceCore.sendMessage(senderId, recipientId, msg.content, msg.isGroup);
    }
    
    @Override
    public MessageDTOSeq getHistory(String chatId, boolean isGroup, int limit, com.zeroc.Ice.Current current) {
        int chatIdInt = Integer.parseInt(chatId);
        List<Map<String, Object>> history = serviceCore.getHistory(chatIdInt, isGroup, limit);
        
        MessageDTOSeq result = new MessageDTOSeq();
        for (Map<String, Object> msg : history) {
            MessageDTO dto = new MessageDTO();
            dto.id = String.valueOf(msg.get("id"));
            dto.fromUsername = (String) msg.get("sender_name");
            dto.content = (String) msg.get("content");
            dto.timestamp = parseTimestamp((String) msg.get("timestamp"));
            dto.isGroup = "GRUPO".equals(msg.get("type"));
            if (dto.isGroup) {
                dto.groupName = (String) msg.get("group_name");
            }
            result.add(dto);
        }
        return result;
    }
    
    @Override
    public void subscribe(String chatId, boolean isGroup, ChatCallbackPrx callback, com.zeroc.Ice.Current current) {
        String chatKey = isGroup ? "group:" + chatId : "user:" + chatId;
        callbacks.computeIfAbsent(chatKey, k -> new java.util.concurrent.CopyOnWriteArrayList<>()).add(callback);
        serviceCore.subscribe(chatKey, this);
        System.out.println("[RPC] Cliente suscrito a " + chatKey);
    }
    
    @Override
    public void unsubscribe(String chatId, boolean isGroup, ChatCallbackPrx callback, com.zeroc.Ice.Current current) {
        String chatKey = isGroup ? "group:" + chatId : "user:" + chatId;
        List<ChatCallbackPrx> callbackList = callbacks.get(chatKey);
        if (callbackList != null) {
            callbackList.remove(callback);
            if (callbackList.isEmpty()) {
                callbacks.remove(chatKey);
                serviceCore.unsubscribe(chatKey, this);
            }
        }
        System.out.println("[RPC] Cliente desuscrito de " + chatKey);
    }
    
    // Implementación de ChatCallback del servicio core
    @Override
    public void onNewMessage(Message msg) {
        MessageDTO dto = convertToDTO(msg);
        String chatKey = msg.isGroup() ? "group:" + msg.getRecipientId() : "user:" + msg.getRecipientId();
        List<ChatCallbackPrx> callbackList = callbacks.get(chatKey);
        if (callbackList != null) {
            for (ChatCallbackPrx callback : callbackList) {
                try {
                    callback.onNewMessage(dto);
                } catch (Exception e) {
                    System.err.println("[RPC] Error notificando mensaje: " + e.getMessage());
                }
            }
        }
    }
    
    @Override
    public void onNewVoiceMessage(VoiceMessage voiceMsg) {
        VoiceMessageDTO dto = convertToDTO(voiceMsg);
        String chatKey = voiceMsg.isGroup() ? "group:" + voiceMsg.getRecipientId() : "user:" + voiceMsg.getRecipientId();
        List<ChatCallbackPrx> callbackList = callbacks.get(chatKey);
        if (callbackList != null) {
            for (ChatCallbackPrx callback : callbackList) {
                try {
                    callback.onNewVoiceMessage(dto);
                } catch (Exception e) {
                    System.err.println("[RPC] Error notificando audio: " + e.getMessage());
                }
            }
        }
    }
    
    private MessageDTO convertToDTO(Message msg) {
        MessageDTO dto = new MessageDTO();
        dto.id = String.valueOf(msg.getId());
        dto.fromId = String.valueOf(msg.getSenderId());
        dto.fromUsername = db.getUsernameById(msg.getSenderId());
        dto.toId = String.valueOf(msg.getRecipientId());
        dto.content = msg.getContent();
        dto.isGroup = msg.isGroup();
        dto.timestamp = msg.getTimestamp().atZone(java.time.ZoneId.systemDefault()).toInstant().toEpochMilli();
        if (msg.isGroup()) {
            dto.groupId = String.valueOf(msg.getRecipientId());
            dto.groupName = db.getGroupnameById(msg.getRecipientId());
        }
        return dto;
    }
    
    private VoiceMessageDTO convertToDTO(VoiceMessage voiceMsg) {
        VoiceMessageDTO dto = new VoiceMessageDTO();
        dto.id = String.valueOf(voiceMsg.getId());
        dto.fromId = String.valueOf(voiceMsg.getSenderId());
        dto.fromUsername = voiceMsg.getSenderUsername();
        dto.toId = String.valueOf(voiceMsg.getRecipientId());
        dto.isGroup = voiceMsg.isGroup();
        dto.audioData = voiceMsg.getAudioData();
        dto.mimeType = "audio/webm";
        dto.timestamp = voiceMsg.getTimestamp().atZone(java.time.ZoneId.systemDefault()).toInstant().toEpochMilli();
        if (voiceMsg.isGroup()) {
            dto.groupId = String.valueOf(voiceMsg.getRecipientId());
            dto.groupName = db.getGroupnameById(voiceMsg.getRecipientId());
        }
        return dto;
    }
    
    private long parseTimestamp(String timestamp) {
        try {
            return java.sql.Timestamp.valueOf(timestamp).getTime();
        } catch (Exception e) {
            return System.currentTimeMillis();
        }
    }
}

