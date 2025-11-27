// Controlador de UI - maneja la manipulación del DOM
export class UIController {
  constructor() {
    this.currentChat = null;
    this.currentUser = null;
    this.messages = [];
  }
  
  // Inicializa la UI
  initialize() {
    this.setupEventListeners();
    this.renderChatList();
  }
  
  // Configura los event listeners
  setupEventListeners() {
    const sendBtn = document.getElementById('send-btn');
    const recordBtn = document.getElementById('record-btn');
    const groupCreateBtn = document.getElementById('create-group-btn');
    
    if (sendBtn) {
      sendBtn.addEventListener('click', () => this.handleSendMessage());
    }
    
    if (recordBtn) {
      recordBtn.addEventListener('mousedown', () => this.startRecording());
      recordBtn.addEventListener('mouseup', () => this.stopRecording());
    }
    
    if (groupCreateBtn) {
      groupCreateBtn.addEventListener('click', () => this.handleCreateGroup());
    }
    
    // Enter para enviar mensaje
    const messageInput = document.getElementById('message-input');
    if (messageInput) {
      messageInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
          this.handleSendMessage();
        }
      });
    }
  }
  
  // Renderiza la lista de chats
  renderChatList(chats = []) {
    const chatList = document.getElementById('chat-list');
    if (!chatList) return;
    
    if (chats.length === 0) {
      chatList.innerHTML = '<div class="chat-item">No hay chats disponibles</div>';
      return;
    }
    
    chatList.innerHTML = '';
    chats.forEach(chat => {
      const chatItem = document.createElement('div');
      chatItem.className = 'chat-item';
      if (this.currentChat && this.currentChat.id === chat.id) {
        chatItem.classList.add('active');
      }
      chatItem.innerHTML = `
        <div style="font-weight: 500;">${chat.name || 'Chat'}</div>
        <div style="font-size: 0.85rem; color: #999; margin-top: 0.25rem;">
          ${chat.isGroup ? '👥 Grupo' : '👤 Usuario'}
        </div>
      `;
      chatItem.addEventListener('click', () => this.selectChat(chat));
      chatList.appendChild(chatItem);
    });
  }
  
  // Selecciona un chat
  async selectChat(chat) {
    this.currentChat = chat;
    this.renderChatList(); // Re-renderiza para mostrar el activo
    
    // Llama al callback si está definido
    if (this.onChatSelected) {
      await this.onChatSelected(chat);
    }
  }
  
  // Carga el historial del chat
  async loadChatHistory(chat) {
    // Esta función será llamada desde app.js con los servicios
    this.messages = [];
    this.renderMessages([]);
  }
  
  // Establece el usuario actual
  setCurrentUser(user) {
    this.currentUser = user;
    const userInfo = document.getElementById('current-user-info');
    if (userInfo) {
      userInfo.innerHTML = `<span>👤 ${user.username}</span>`;
    }
  }
  
  // Renderiza los mensajes
  renderMessages(messages) {
    const messagesContainer = document.getElementById('messages-container');
    if (!messagesContainer) return;
    
    messagesContainer.innerHTML = '';
    
    messages.forEach(msg => {
      const messageDiv = document.createElement('div');
      messageDiv.className = `message ${msg.fromId === this.currentUser?.id ? 'sent' : 'received'}`;
      
      if (msg.type === 'text') {
        messageDiv.innerHTML = `
          <div class="message-header">
            <span class="message-sender">${msg.fromUsername || 'Usuario'}</span>
            <span class="message-time">${this.formatTime(msg.timestamp)}</span>
          </div>
          <div class="message-content">${this.escapeHtml(msg.content || msg.text)}</div>
        `;
      } else if (msg.type === 'audio') {
        messageDiv.innerHTML = `
          <div class="message-header">
            <span class="message-sender">${msg.fromUsername || 'Usuario'}</span>
            <span class="message-time">${this.formatTime(msg.timestamp)}</span>
          </div>
          <div class="message-content">
            <button class="play-audio-btn" data-audio-id="${msg.id || msg.audioId}" data-audio-data="${msg.audioData ? encodeURIComponent(JSON.stringify(msg.audioData)) : ''}">
              🔊 Reproducir audio
            </button>
          </div>
        `;
        
        // Agrega el event listener para reproducir audio
        const playBtn = messageDiv.querySelector('.play-audio-btn');
        if (playBtn) {
          playBtn.addEventListener('click', () => this.playAudioMessage(msg));
        }
      }
      
      messagesContainer.appendChild(messageDiv);
    });
    
    // Scroll al final
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
  }
  
  // Agrega un nuevo mensaje en tiempo real
  addMessage(message) {
    this.messages.push(message);
    this.renderMessages(this.messages);
  }
  
  // Maneja el envío de mensaje
  async handleSendMessage() {
    const input = document.getElementById('message-input');
    if (!input || !input.value.trim()) return;
    
    const content = input.value.trim();
    input.value = '';
    
    // El servicio se encargará del envío
    return { content, chatId: this.currentChat?.id, isGroup: this.currentChat?.isGroup };
  }
  
  // Inicia la grabación de audio
  async startRecording() {
    const recordBtn = document.getElementById('record-btn');
    if (recordBtn) {
      recordBtn.textContent = '⏹ Detener';
      recordBtn.classList.add('recording');
    }
    // El servicio se encargará de la grabación
  }
  
  // Detiene la grabación de audio
  async stopRecording() {
    const recordBtn = document.getElementById('record-btn');
    if (recordBtn) {
      recordBtn.textContent = '🎤 Grabar';
      recordBtn.classList.remove('recording');
    }
    // El servicio se encargará de detener y enviar
  }
  
  // Maneja la creación de grupo
  async handleCreateGroup() {
    const nameInput = document.getElementById('group-name-input');
    const membersInput = document.getElementById('group-members-input');
    
    if (!nameInput || !membersInput) return;
    
    const name = nameInput.value.trim();
    const members = membersInput.value.split(',').map(s => s.trim()).filter(Boolean);
    
    nameInput.value = '';
    membersInput.value = '';
    
    return { name, members };
  }
  
  // Formatea el tiempo
  formatTime(timestamp) {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
  }
  
  // Escapa HTML para prevenir XSS
  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
  
  // Muestra un error
  showError(message) {
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    errorDiv.textContent = message;
    document.body.appendChild(errorDiv);
    
    setTimeout(() => {
      errorDiv.remove();
    }, 5000);
  }
  
  // Muestra un mensaje de éxito
  showSuccess(message) {
    const successDiv = document.createElement('div');
    successDiv.className = 'success-message';
    successDiv.textContent = message;
    document.body.appendChild(successDiv);
    
    setTimeout(() => {
      successDiv.remove();
    }, 3000);
  }
  
  // Reproduce un mensaje de audio
  async playAudioMessage(msg) {
    try {
      // Importa AudioService dinámicamente para evitar dependencias circulares
      const { AudioService } = await import('./services/AudioService.js');
      
      const result = await AudioService.playVoiceMessage(msg);
      if (!result.success) {
        this.showError('Error al reproducir audio: ' + result.error);
      }
    } catch (error) {
      console.error('[UIController] Error reproduciendo audio:', error);
      this.showError('Error al reproducir audio');
    }
  }
}

