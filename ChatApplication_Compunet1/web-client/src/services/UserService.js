// Servicio de usuarios - patrón delegado
import { getUserService } from './IceClient.js';

// Inicia sesión
export async function login(username) {
  try {
    const service = getUserService();
    if (!service) {
      throw new Error("Servicio de usuarios no disponible");
    }
    const user = await service.login(username);
    return { success: true, user: user };
  } catch (error) {
    console.error("[UserService] Error en login:", error);
    return { success: false, error: error.message };
  }
}

// Cierra sesión
export async function logout(userId) {
  try {
    const service = getUserService();
    if (!service) {
      throw new Error("Servicio de usuarios no disponible");
    }
    await service.logout(userId);
    return { success: true };
  } catch (error) {
    console.error("[UserService] Error en logout:", error);
    return { success: false, error: error.message };
  }
}

// Lista usuarios
export async function listUsers(currentUserId) {
  try {
    const service = getUserService();
    if (!service) {
      throw new Error("Servicio de usuarios no disponible");
    }
    const users = await service.listUsers(currentUserId);
    return { success: true, users: users };
  } catch (error) {
    console.error("[UserService] Error listando usuarios:", error);
    return { success: false, error: error.message };
  }
}

// Obtiene un usuario
export async function getUser(userId) {
  try {
    const service = getUserService();
    if (!service) {
      throw new Error("Servicio de usuarios no disponible");
    }
    const user = await service.getUser(userId);
    return { success: true, user: user };
  } catch (error) {
    console.error("[UserService] Error obteniendo usuario:", error);
    return { success: false, error: error.message };
  }
}

