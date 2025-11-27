// Servicio de grupos - patrón delegado
import { getGroupService } from './IceClient.js';

// Crea un nuevo grupo
export async function createGroup(name, memberUsernames, creatorId) {
  try {
    const service = getGroupService();
    if (!service) {
      throw new Error("Servicio de grupos no disponible");
    }
    const group = await service.createGroup(name, memberUsernames, creatorId);
    return { success: true, group: group };
  } catch (error) {
    console.error("[GroupService] Error creando grupo:", error);
    return { success: false, error: error.message };
  }
}

// Lista los grupos de un usuario
export async function listGroups(userId) {
  try {
    const service = getGroupService();
    if (!service) {
      throw new Error("Servicio de grupos no disponible");
    }
    const groups = await service.listGroups(userId);
    return { success: true, groups: groups };
  } catch (error) {
    console.error("[GroupService] Error listando grupos:", error);
    return { success: false, error: error.message };
  }
}

// Obtiene información de un grupo
export async function getGroup(groupId) {
  try {
    const service = getGroupService();
    if (!service) {
      throw new Error("Servicio de grupos no disponible");
    }
    const group = await service.getGroup(groupId);
    return { success: true, group: group };
  } catch (error) {
    console.error("[GroupService] Error obteniendo grupo:", error);
    return { success: false, error: error.message };
  }
}

// Agrega un miembro a un grupo
export async function addMember(groupId, username) {
  try {
    const service = getGroupService();
    if (!service) {
      throw new Error("Servicio de grupos no disponible");
    }
    await service.addMember(groupId, username);
    return { success: true };
  } catch (error) {
    console.error("[GroupService] Error agregando miembro:", error);
    return { success: false, error: error.message };
  }
}

// Exporta funciones como objeto para compatibilidad
export const GroupService = {
  createGroup,
  listGroups,
  getGroup,
  addMember
};

