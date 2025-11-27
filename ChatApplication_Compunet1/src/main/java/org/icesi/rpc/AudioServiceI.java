package org.icesi.rpc;

import Chat.*;
import org.icesi.service.AudioServiceCore;
import org.icesi.service.ChatServiceCore;
import org.icesi.db.DatabaseManager;
import java.util.List;
import java.util.Map;


public class AudioServiceI extends _AudioServiceDisp {
    private final AudioServiceCore serviceCore;
    private final ChatServiceCore chatServiceCore;
    private final DatabaseManager db;
    
    public AudioServiceI(AudioServiceCore serviceCore, ChatServiceCore chatServiceCore, DatabaseManager db) {
        this.serviceCore = serviceCore;
        this.chatServiceCore = chatServiceCore;
        this.db = db;
    }
    
    @Override
    public void sendVoiceMessage(VoiceMessageDTO msg, com.zeroc.Ice.Current current) {
        int senderId = Integer.parseInt(msg.fromId);
        int recipientId = Integer.parseInt(msg.toId);
        byte[] audioData = msg.audioData.toArray(new byte[0]);
        
        chatServiceCore.sendVoiceMessage(senderId, recipientId, audioData, 
                                         msg.isGroup, msg.fromUsername);
    }
    
    @Override
    public VoiceMessageDTO getVoiceMessage(String messageId, com.zeroc.Ice.Current current) {
        // TODO: Implementar obtención por ID
        return new VoiceMessageDTO();
    }
    
    @Override
    public VoiceMessageDTOSeq getVoiceHistory(String chatId, boolean isGroup, int limit, com.zeroc.Ice.Current current) {
        int chatIdInt = Integer.parseInt(chatId);
        List<Map<String, Object>> history = serviceCore.getVoiceHistory(chatIdInt, isGroup, limit);
        
        VoiceMessageDTOSeq result = new VoiceMessageDTOSeq();
        for (Map<String, Object> msg : history) {
            if (msg.get("type") != null && msg.get("type").toString().contains("AUDIO")) {
                VoiceMessageDTO dto = new VoiceMessageDTO();
                dto.id = String.valueOf(msg.get("audio_id") != null ? msg.get("audio_id") : msg.get("id"));
                dto.fromUsername = (String) msg.get("sender_name");
                dto.timestamp = parseTimestamp((String) msg.get("timestamp"));
                dto.isGroup = msg.get("group_name") != null;
                if (dto.isGroup) {
                    dto.groupName = (String) msg.get("group_name");
                }
                result.add(dto);
            }
        }
        return result;
    }
    
    private long parseTimestamp(String timestamp) {
        try {
            return java.sql.Timestamp.valueOf(timestamp).getTime();
        } catch (Exception e) {
            return System.currentTimeMillis();
        }
    }
}

