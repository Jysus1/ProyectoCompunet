package org.icesi.rpc;

import Chat.*;
import org.icesi.service.GroupServiceCore;
import org.icesi.db.DatabaseManager;
import java.util.ArrayList;
import java.util.List;

// Servant de Ice para el servicio de grupos
public class GroupServiceI extends _GroupServiceDisp {
    private final GroupServiceCore serviceCore;
    private final DatabaseManager db;
    
    public GroupServiceI(GroupServiceCore serviceCore, DatabaseManager db) {
        this.serviceCore = serviceCore;
        this.db = db;
    }
    
    @Override
    public GroupDTO createGroup(String name, StringSeq memberUsernames, String creatorId, com.zeroc.Ice.Current current) {
        int creatorIdInt = Integer.parseInt(creatorId);
        List<String> members = new ArrayList<>(memberUsernames);
        
        int groupId = serviceCore.createGroup(name, members, creatorIdInt);
        
        GroupDTO dto = new GroupDTO();
        dto.id = String.valueOf(groupId);
        dto.name = name;
        dto.memberIds = new StringSeq();
        dto.memberUsernames = new StringSeq();
        
        List<Integer> memberIds = serviceCore.getGroupMembers(groupId);
        for (Integer memberId : memberIds) {
            dto.memberIds.add(String.valueOf(memberId));
            dto.memberUsernames.add(db.getUsernameById(memberId));
        }
        dto.createdAt = System.currentTimeMillis();
        
        return dto;
    }
    
    @Override
    public GroupDTOSeq listGroups(String userId, com.zeroc.Ice.Current current) {
        int userIdInt = Integer.parseInt(userId);
        List<Integer> groupIds = serviceCore.getUserGroups(userIdInt);
        
        GroupDTOSeq result = new GroupDTOSeq();
        for (Integer groupId : groupIds) {
            GroupDTO dto = getGroup(String.valueOf(groupId), current);
            result.add(dto);
        }
        return result;
    }
    
    @Override
    public GroupDTO getGroup(String groupId, com.zeroc.Ice.Current current) {
        int groupIdInt = Integer.parseInt(groupId);
        String name = serviceCore.getGroupName(groupIdInt);
        List<Integer> memberIds = serviceCore.getGroupMembers(groupIdInt);
        
        GroupDTO dto = new GroupDTO();
        dto.id = groupId;
        dto.name = name;
        dto.memberIds = new StringSeq();
        dto.memberUsernames = new StringSeq();
        
        for (Integer memberId : memberIds) {
            dto.memberIds.add(String.valueOf(memberId));
            dto.memberUsernames.add(db.getUsernameById(memberId));
        }
        
        return dto;
    }
    
    @Override
    public void addMember(String groupId, String username, com.zeroc.Ice.Current current) {
        int groupIdInt = Integer.parseInt(groupId);
        serviceCore.addMember(groupIdInt, username);
    }
    
    @Override
    public void removeMember(String groupId, String userId, com.zeroc.Ice.Current current) {
        int groupIdInt = Integer.parseInt(groupId);
        int userIdInt = Integer.parseInt(userId);
        serviceCore.removeMember(groupIdInt, userIdInt);
    }
}

