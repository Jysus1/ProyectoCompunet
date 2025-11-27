// Punto de entrada principal de la aplicación
import { initializeIce } from './services/IceClient.js';
import { login, listUsers } from './services/UserService.js';
import { UIController } from './UIController.js';
import { ChatService } from './services/ChatService.js';
import { GroupService } from './services/GroupService.js';
import { AudioService } from './services/AudioService.js';
import './styles.css';

// Exporta UserService para uso en app.js
const UserService = { login, listUsers };

let uiController;
let currentUser = null;
let currentChat = null;

// Inicializa la aplicación
async function init() {
  try {
    // Inicializa Ice
    const iceConnected = await initializeIce();
    if (!iceConnected) {
      alert('Error conectando con el servidor. Asegúrate de que el servidor Ice esté corriendo.');
      return;
    }

    // Inicializa el controlador de UI
    uiController = new UIController();
    uiController.initialize();

    // Configura los event listeners
    setupEventListeners();

    // Muestra el modal de login
    showLoginModal();
  } catch (error) {
    console.error('[APP] Error inicializando:', error);
    alert('Error inicializando la aplicación: ' + error.message);
  }
}

// Configura los event listeners
function setupEventListeners() {
  // Login
  const loginBtn = document.getElementById('login-btn');
  const usernameInput = document.getElementById('username-input');
  
  if (loginBtn) {
    loginBtn.addEventListener('click', handleLogin);
  }
  
  if (usernameInput) {
    usernameInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        handleLogin();
      }
    });
  }

  // Crear grupo
  const createGroupBtn = document.getElementById('confirm-create-group');
  if (createGroupBtn) {
    createGroupBtn.addEventListener('click', handleCreateGroup);
  }

  // Cerrar modales
  const closeModalBtns = document.querySelectorAll('.close-modal');
  closeModalBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      document.getElementById('group-modal').classList.remove('active');
    });
  });

  // Enviar mensaje
  const sendBtn = document.getElementById('send-btn');
  if (sendBtn) {
    sendBtn.addEventListener('click', handleSendMessage);
  }

  // Grabar audio
  const recordBtn = document.getElementById('record-btn');
  if (recordBtn) {
    let isRecording = false;
    let mediaRecorder = null;
    let audioChunks = [];

    recordBtn.addEventListener('mousedown', async () => {
      if (!isRecording) {
        isRecording = true;
        recordBtn.classList.add('recording');
        recordBtn.textContent = '⏹ Detener';
        
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          mediaRecorder = new MediaRecorder(stream);
          audioChunks = [];

          mediaRecorder.ondataavailable = (event) => {
            audioChunks.push(event.data);
          };

          mediaRecorder.onstop = async () => {
            const audioBlob = new Blob(audioChunks, { type: 'audio/webm' });
            await handleSendVoiceMessage(audioBlob);
            stream.getTracks().forEach(track => track.stop());
          };

          mediaRecorder.start();
        } catch (error) {
          console.error('[APP] Error grabando audio:', error);
          uiController.showError('Error al acceder al micrófono');
          isRecording = false;
          recordBtn.classList.remove('recording');
          recordBtn.textContent = '🎤';
        }
      }
    });

    recordBtn.addEventListener('mouseup', () => {
      if (isRecording && mediaRecorder && mediaRecorder.state !== 'inactive') {
        mediaRecorder.stop();
        isRecording = false;
        recordBtn.classList.remove('recording');
        recordBtn.textContent = '🎤';
      }
    });
  }
}

// Maneja el login
async function handleLogin() {
  const usernameInput = document.getElementById('username-input');
  const username = usernameInput?.value.trim();

  if (!username) {
    uiController.showError('Por favor ingresa un nombre de usuario');
    return;
  }

  try {
    const result = await login(username);
    if (result.success) {
      currentUser = result.user;
      hideLoginModal();
      uiController.setCurrentUser(currentUser);
      uiController.showSuccess(`Bienvenido, ${username}!`);
      
      // Carga los chats del usuario
      await loadUserChats();
      
      // Configura el UIController para manejar selección de chats
      uiController.onChatSelected = handleChatSelected;
    } else {
      uiController.showError(result.error || 'Error al iniciar sesión');
    }
  } catch (error) {
    console.error('[APP] Error en login:', error);
    uiController.showError('Error al iniciar sesión: ' + error.message);
  }
}

// Carga los chats del usuario
async function loadUserChats() {
  if (!currentUser) return;
  
  try {
    // Carga grupos del usuario
    const groupsResult = await GroupService.listGroups(currentUser.id);
    const groups = groupsResult.success ? groupsResult.groups || [] : [];
    
    // Carga usuarios disponibles para chat directo
    const usersResult = await UserService.listUsers(currentUser.id);
    const users = usersResult.success ? usersResult.users || [] : [];
    
    // Combina grupos y usuarios en una lista de chats
    const chats = [
      ...groups.map(g => ({
        id: g.id,
        name: g.name,
        isGroup: true,
        members: g.memberUsernames || []
      })),
      ...users.map(u => ({
        id: u.id,
        name: u.username,
        isGroup: false,
        status: u.status
      }))
    ];
    
    uiController.renderChatList(chats);
  } catch (error) {
    console.error('[APP] Error cargando chats:', error);
    uiController.showError('Error al cargar los chats');
  }
}

// Maneja la creación de grupo
async function handleCreateGroup() {
  const nameInput = document.getElementById('group-name-input');
  const membersInput = document.getElementById('group-members-input');

  const name = nameInput?.value.trim();
  const members = membersInput?.value.split(',').map(s => s.trim()).filter(Boolean);

  if (!name || members.length === 0) {
    uiController.showError('Nombre y al menos un miembro son requeridos');
    return;
  }

  try {
    const result = await GroupService.createGroup(name, members, currentUser.id);
    if (result.success) {
      uiController.showSuccess('Grupo creado exitosamente');
      document.getElementById('group-modal').classList.remove('active');
      nameInput.value = '';
      membersInput.value = '';
      await loadUserChats();
    } else {
      uiController.showError(result.error || 'Error al crear el grupo');
    }
  } catch (error) {
    console.error('[APP] Error creando grupo:', error);
    uiController.showError('Error al crear el grupo: ' + error.message);
  }
}

// Maneja el envío de mensaje
async function handleSendMessage() {
  if (!currentChat || !currentUser) return;

  const input = document.getElementById('message-input');
  const content = input?.value.trim();

  if (!content) return;

  input.value = '';

  try {
    const messageDTO = {
      id: `msg-${Date.now()}`,
      fromId: currentUser.id,
      fromUsername: currentUser.username,
      toId: currentChat.id,
      toUsername: currentChat.name,
      isGroup: currentChat.isGroup,
      groupId: currentChat.isGroup ? currentChat.id : undefined,
      groupName: currentChat.isGroup ? currentChat.name : undefined,
      content: content,
      timestamp: Date.now()
    };

    const result = await ChatService.sendMessage(messageDTO);
    if (!result.success) {
      uiController.showError(result.error || 'Error al enviar mensaje');
      input.value = content; // Restaura el texto si falla
    }
  } catch (error) {
    console.error('[APP] Error enviando mensaje:', error);
    uiController.showError('Error al enviar mensaje: ' + error.message);
    input.value = content;
  }
}

// Maneja el envío de mensaje de voz
async function handleSendVoiceMessage(audioBlob) {
  if (!currentChat || !currentUser) return;

  try {
    const arrayBuffer = await audioBlob.arrayBuffer();
    const audioData = Array.from(new Uint8Array(arrayBuffer));

    const voiceMessageDTO = {
      id: `aud-${Date.now()}`,
      fromId: currentUser.id,
      fromUsername: currentUser.username,
      toId: currentChat.id,
      toUsername: currentChat.name,
      isGroup: currentChat.isGroup,
      groupId: currentChat.isGroup ? currentChat.id : undefined,
      groupName: currentChat.isGroup ? currentChat.name : undefined,
      audioData: audioData,
      mimeType: 'audio/webm',
      durationMs: 0, // TODO: Calcular duración
      timestamp: Date.now()
    };

    const result = await AudioService.sendVoiceMessage(voiceMessageDTO);
    if (!result.success) {
      uiController.showError(result.error || 'Error al enviar audio');
    }
  } catch (error) {
    console.error('[APP] Error enviando audio:', error);
    uiController.showError('Error al enviar audio: ' + error.message);
  }
}

// Muestra el modal de login
function showLoginModal() {
  const modal = document.getElementById('login-modal');
  if (modal) {
    modal.classList.add('active');
  }
}

// Oculta el modal de login
function hideLoginModal() {
  const modal = document.getElementById('login-modal');
  if (modal) {
    modal.classList.remove('active');
  }
}

// Maneja la selección de un chat
async function handleChatSelected(chat) {
  if (!chat || !currentUser) return;
  
  currentChat = chat;
  
  try {
    // Carga el historial del chat
    const historyResult = await ChatService.getHistory(chat.id, chat.isGroup, 50);
    const messages = historyResult.success ? historyResult.messages || [] : [];
    
    // Convierte los mensajes al formato esperado por el UI
    const formattedMessages = messages.map(msg => ({
      id: msg.id,
      fromId: msg.fromId,
      fromUsername: msg.fromUsername,
      content: msg.content,
      timestamp: msg.timestamp,
      type: 'text'
    }));
    
    uiController.renderMessages(formattedMessages);
    
    // Suscribe a eventos en tiempo real
    await ChatService.subscribe(
      chat.id,
      chat.isGroup,
      (newMsg) => {
        // Nuevo mensaje recibido
        uiController.addMessage({
          id: newMsg.id,
          fromId: newMsg.fromId,
          fromUsername: newMsg.fromUsername,
          content: newMsg.content,
          timestamp: newMsg.timestamp,
          type: 'text'
        });
      },
      (newVoiceMsg) => {
        // Nuevo mensaje de voz recibido
        uiController.addMessage({
          id: newVoiceMsg.id,
          fromId: newVoiceMsg.fromId,
          fromUsername: newVoiceMsg.fromUsername,
          timestamp: newVoiceMsg.timestamp,
          type: 'audio',
          audioId: newVoiceMsg.id,
          audioData: newVoiceMsg.audioData
        });
      }
    );
    
    // Actualiza el título del chat
    const chatTitle = document.getElementById('chat-title');
    if (chatTitle) {
      chatTitle.innerHTML = `<h3>${chat.name || 'Chat'}</h3>`;
    }
    
    // Habilita el input
    const messageInput = document.getElementById('message-input');
    const sendBtn = document.getElementById('send-btn');
    if (messageInput) messageInput.disabled = false;
    if (sendBtn) sendBtn.disabled = false;
    
  } catch (error) {
    console.error('[APP] Error seleccionando chat:', error);
    uiController.showError('Error al cargar el chat');
  }
}

// Inicia la aplicación cuando el DOM está listo
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

