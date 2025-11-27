// Definiciones Slice para el sistema de chat

module Chat {
    
    // DTOs básicos
    struct UserDTO {
        string id;
        string username;
        string status;
    };
    
    struct MessageDTO {
        string id;
        string fromId;
        string fromUsername;
        string toId;
        string toUsername;
        bool isGroup;
        string groupId;
        string groupName;
        string content;
        long timestamp;
    };
    
    struct VoiceMessageDTO {
        string id;
        string fromId;
        string fromUsername;
        string toId;
        string toUsername;
        bool isGroup;
        string groupId;
        string groupName;
        sequence<byte> audioData;
        string mimeType;
        long durationMs;
        long timestamp;
    };
    
    struct GroupDTO {
        string id;
        string name;
        sequence<string> memberIds;
        sequence<string> memberUsernames;
        long createdAt;
    };
    
    // Secuencias de DTOs
    sequence<MessageDTO> MessageDTOSeq;
    sequence<VoiceMessageDTO> VoiceMessageDTOSeq;
    sequence<GroupDTO> GroupDTOSeq;
    sequence<UserDTO> UserDTOSeq;
    sequence<string> StringSeq;
    
    // Interfaz de callback para eventos en tiempo real
    interface ChatCallback {
        void onNewMessage(MessageDTO msg);
        void onNewVoiceMessage(VoiceMessageDTO msg);
        void onUserStatusChanged(string userId, string status);
        void onGroupUpdated(GroupDTO group);
    };
    
    // Servicio de grupos
    interface GroupService {
        GroupDTO createGroup(string name, StringSeq memberUsernames, string creatorId);
        GroupDTOSeq listGroups(string userId);
        GroupDTO getGroup(string groupId);
        void addMember(string groupId, string username);
        void removeMember(string groupId, string userId);
    };
    
    // Servicio de chat
    interface ChatService {
        void sendMessage(MessageDTO msg);
        MessageDTOSeq getHistory(string chatId, bool isGroup, int limit);
        void subscribe(string chatId, bool isGroup, ChatCallback* callback);
        void unsubscribe(string chatId, bool isGroup, ChatCallback* callback);
    };
    
    // Servicio de audio
    interface AudioService {
        void sendVoiceMessage(VoiceMessageDTO msg);
        VoiceMessageDTO getVoiceMessage(string messageId);
        VoiceMessageDTOSeq getVoiceHistory(string chatId, bool isGroup, int limit);
    };
    
    // Servicio de usuarios
    interface UserService {
        UserDTO login(string username);
        void logout(string userId);
        UserDTOSeq listUsers(string currentUserId);
        UserDTO getUser(string userId);
        void updateStatus(string userId, string status);
    };
};

