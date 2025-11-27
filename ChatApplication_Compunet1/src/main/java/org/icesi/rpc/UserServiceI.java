package org.icesi.rpc;

import Chat.*;
import org.icesi.service.UserServiceCore;
import org.icesi.db.DatabaseManager;
import java.util.ArrayList;
import java.util.List;

// Servant de Ice para el servicio de usuarios
public class UserServiceI extends _UserServiceDisp {
    private final UserServiceCore serviceCore;
    private final DatabaseManager db;
    
    public UserServiceI(UserServiceCore serviceCore, DatabaseManager db) {
        this.serviceCore = serviceCore;
        this.db = db;
    }
    
    @Override
    public UserDTO login(String username, com.zeroc.Ice.Current current) {
        int userId = serviceCore.login(username);
        serviceCore.updateStatus(userId, "online");
        
        UserDTO dto = new UserDTO();
        dto.id = String.valueOf(userId);
        dto.username = username;
        dto.status = "online";
        return dto;
    }
    
    @Override
    public void logout(String userId, com.zeroc.Ice.Current current) {
        int userIdInt = Integer.parseInt(userId);
        serviceCore.updateStatus(userIdInt, "offline");
    }
    
    @Override
    public UserDTOSeq listUsers(String currentUserId, com.zeroc.Ice.Current current) {
        int currentUserIdInt = Integer.parseInt(currentUserId);
        List<java.util.Map<String, Object>> usersData = db.listAllUsersData(currentUserIdInt);
        
        UserDTOSeq result = new UserDTOSeq();
        for (java.util.Map<String, Object> userData : usersData) {
            UserDTO dto = new UserDTO();
            dto.id = String.valueOf(userData.get("id"));
            dto.username = (String) userData.get("username");
            dto.status = (String) userData.get("status");
            result.add(dto);
        }
        return result;
    }
    
    @Override
    public UserDTO getUser(String userId, com.zeroc.Ice.Current current) {
        int userIdInt = Integer.parseInt(userId);
        String username = serviceCore.getUsername(userIdInt);
        String status = serviceCore.getUserStatus(userIdInt);
        
        UserDTO dto = new UserDTO();
        dto.id = userId;
        dto.username = username;
        dto.status = status;
        return dto;
    }
    
    @Override
    public void updateStatus(String userId, String status, com.zeroc.Ice.Current current) {
        int userIdInt = Integer.parseInt(userId);
        serviceCore.updateStatus(userIdInt, status);
    }
}

