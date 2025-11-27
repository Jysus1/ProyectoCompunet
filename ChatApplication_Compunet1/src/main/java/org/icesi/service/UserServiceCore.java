package org.icesi.service;

import org.icesi.db.DatabaseManager;
import java.util.ArrayList;
import java.util.List;

// Servicio core para la lógica de negocio de usuarios
public class UserServiceCore {
    private final DatabaseManager db;
    
    public UserServiceCore(DatabaseManager db) {
        this.db = db;
    }
    
    // Registra o autentica un usuario
    public int login(String username) {
        return db.registerUser(username);
    }
    
    // Actualiza el estado de un usuario
    public void updateStatus(int userId, String status) {
        db.setUserStatus(userId, status);
    }
    
    // Obtiene el nombre de usuario por ID
    public String getUsername(int userId) {
        return db.getUsernameById(userId);
    }
    
    // Obtiene el ID de usuario por nombre
    public int getUserIdByUsername(String username) {
        return db.getUserIdByUsername(username);
    }
    
    // Lista todos los usuarios
    public List<Integer> listUserIds(int currentUserId) {
        List<java.util.Map<String, Object>> usersData = db.listAllUsersData(currentUserId);
        List<Integer> userIds = new ArrayList<>();
        for (java.util.Map<String, Object> userData : usersData) {
            userIds.add((Integer) userData.get("id"));
        }
        return userIds;
    }

    // Obtiene el estado de un usuario
    public String getUserStatus(int userId) {
        return db.getUserStatus(userId);
    }
}

