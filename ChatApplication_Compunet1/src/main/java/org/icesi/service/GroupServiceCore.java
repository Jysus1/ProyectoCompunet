package org.icesi.service;

import org.icesi.db.DatabaseManager;
import java.util.ArrayList;
import java.util.List;

// Servicio core para la lógica de negocio de grupos
public class GroupServiceCore {
    private final DatabaseManager db;
    
    public GroupServiceCore(DatabaseManager db) {
        this.db = db;
    }
    
    // Crea un nuevo grupo
    public int createGroup(String name, List<String> memberUsernames, int creatorId) {
        int groupId = db.createGroup(name, creatorId);
        
        // Agrega los miembros
        for (String username : memberUsernames) {
            int memberId = db.getUserIdByUsername(username.trim());
            if (memberId != -1) {
                db.addGroupMember(groupId, memberId);
            }
        }
        
        return groupId;
    }
    
    // Obtiene los grupos de un usuario
    public List<Integer> getUserGroups(int userId) {
        return db.getUserGroups(userId);
    }
    
    // Obtiene información de un grupo
    public String getGroupName(int groupId) {
        return db.getGroupnameById(groupId);
    }
    
    // Obtiene los miembros de un grupo
    public List<Integer> getGroupMembers(int groupId) {
        return db.getGroupMembers(groupId);
    }
    
    // Agrega un miembro a un grupo
    public void addMember(int groupId, String username) {
        int memberId = db.getUserIdByUsername(username);
        if (memberId != -1) {
            db.addGroupMember(groupId, memberId);
        }
    }
    
    // Remueve un miembro de un grupo
    public void removeMember(int groupId, int userId) {
        // TODO: Implementar remoción de miembros
    }
}

