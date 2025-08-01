const path = require('path');

class WidgetService {
  constructor() {
    this.widgetTemplate = null;
    this.cssTemplate = null;
  }

  async generateLoaderScript(hostDomain) {
    const protocol = process.env.NODE_ENV === 'production' ? 'https' : 'http';
    const baseUrl = `${protocol}://${hostDomain}`;

    return `
(function() {
  'use strict';
  
  // Prevent multiple widget loads
  if (window.__virtualAssistantLoaded) {
    return;
  }
  window.__virtualAssistantLoaded = true;

  // Get script configuration
  const scripts = document.querySelectorAll('script[data-client-id]');
  const currentScript = scripts[scripts.length - 1];
  const clientId = currentScript.getAttribute('data-client-id');
  
  if (!clientId) {
    console.error('Virtual Assistant: data-client-id attribute is required');
    return;
  }

  // Configuration options
  const config = {
    clientId: clientId,
    position: currentScript.getAttribute('data-position') || 'bottom-right',
    debug: currentScript.getAttribute('data-debug') === 'true',
    baseUrl: '${baseUrl}'
  };

  // Debug logging
  if (config.debug) {
    console.log('Virtual Assistant: Loading widget with config:', config);
  }

  // Create container
  const containerId = 'va-widget-container-' + clientId;
  let container = document.getElementById(containerId);
  
  if (!container) {
    container = document.createElement('div');
    container.id = containerId;
    container.style.cssText = \`
      position: fixed;
      z-index: 999999;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      pointer-events: none;
    \`;
    
    // Position the container
    switch(config.position) {
      case 'bottom-left':
        container.style.bottom = '20px';
        container.style.left = '20px';
        break;
      case 'bottom-right':
      default:
        container.style.bottom = '20px';
        container.style.right = '20px';
        break;
    }
    
    document.body.appendChild(container);
  }

  // Load widget CSS (skip for now as widget doesn't generate CSS file)
  // const cssLink = document.createElement('link');
  // cssLink.rel = 'stylesheet';
  // cssLink.href = config.baseUrl + '/widget-build/widget.css?clientId=' + encodeURIComponent(clientId);
  // document.head.appendChild(cssLink);

  // Load widget JavaScript
  const widgetScript = document.createElement('script');
  widgetScript.src = config.baseUrl + '/widget-build/widget.js?clientId=' + encodeURIComponent(clientId);
  widgetScript.onload = function() {
    if (config.debug) {
      console.log('Virtual Assistant: Widget loaded successfully');
    }
    
    // Initialize widget
    if (window.VirtualAssistantWidget) {
      window.VirtualAssistantWidget.init(config);
    }
  };
  
  widgetScript.onerror = function() {
    console.error('Virtual Assistant: Failed to load widget script');
  };
  
  document.head.appendChild(widgetScript);
})();`;
  }

  async generateWidgetScript(clientId) {
    // This generates the actual React widget component as a standalone script
    return `
(function() {
  'use strict';
  
  // Widget implementation
  class VirtualAssistantWidget {
    constructor(config) {
      this.config = config;
      this.isOpen = false;
      this.conversations = [];
      this.currentConversationId = null;
      this.clientConfig = null;
      this.container = null;
      this.chatButton = null;
      this.chatWindow = null;
    }

    async init(config) {
      this.config = config;
      this.container = document.getElementById('va-widget-container-' + config.clientId);
      
      if (!this.container) {
        console.error('Virtual Assistant: Container not found');
        return;
      }

      try {
        // Fetch client configuration
        const response = await fetch(config.baseUrl + '/api/client/' + config.clientId + '/config');
        if (!response.ok) {
          throw new Error('Failed to load configuration');
        }
        
        this.clientConfig = await response.json();
        this.render();
      } catch (error) {
        console.error('Virtual Assistant: Failed to initialize:', error);
        this.renderError();
      }
    }

    render() {
      this.container.innerHTML = '';
      this.createChatButton();
      this.createChatWindow();
    }

    renderError() {
      this.container.innerHTML = \`
        <div style="
          background: #f44336;
          color: white;
          padding: 12px;
          border-radius: 8px;
          font-size: 12px;
          max-width: 200px;
          text-align: center;
        ">
          Widget failed to load
        </div>
      \`;
    }

    createChatButton() {
      this.chatButton = document.createElement('button');
      this.chatButton.innerHTML = \`
        <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
          <path d="M20 2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h4l4 4 4-4h4c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/>
        </svg>
      \`;
      
      this.chatButton.style.cssText = \`
        position: absolute;
        bottom: 0;
        right: 0;
        width: 60px;
        height: 60px;
        border: none;
        border-radius: 50%;
        background: \${this.clientConfig.primaryColor || '#007bff'};
        color: white;
        cursor: pointer;
        box-shadow: 0 4px 12px rgba(0,0,0,0.3);
        transition: all 0.3s ease;
        pointer-events: auto;
        display: flex;
        align-items: center;
        justify-content: center;
      \`;

      this.chatButton.addEventListener('click', () => this.toggleChat());
      this.chatButton.addEventListener('mouseenter', () => {
        this.chatButton.style.transform = 'scale(1.1)';
      });
      this.chatButton.addEventListener('mouseleave', () => {
        this.chatButton.style.transform = 'scale(1)';
      });

      this.container.appendChild(this.chatButton);
    }

    createChatWindow() {
      this.chatWindow = document.createElement('div');
      this.chatWindow.style.cssText = \`
        position: absolute;
        bottom: 70px;
        right: 0;
        width: 350px;
        height: 500px;
        background: white;
        border-radius: 12px;
        box-shadow: 0 8px 32px rgba(0,0,0,0.3);
        display: none;
        flex-direction: column;
        pointer-events: auto;
        overflow: hidden;
      \`;

      this.chatWindow.innerHTML = \`
        <div style="
          background: \${this.clientConfig.primaryColor || '#007bff'};
          color: white;
          padding: 16px;
          display: flex;
          align-items: center;
          justify-content: space-between;
        ">
          <div style="display: flex; align-items: center; gap: 12px;">
            <img src="\${this.clientConfig.avatarUrl || ''}" 
                 style="width: 32px; height: 32px; border-radius: 50%; object-fit: cover;"
                 onerror="this.style.display='none'">
            <div>
              <div style="font-weight: 600; font-size: 14px;">\${this.clientConfig.name || 'Assistant'}</div>
              <div style="font-size: 12px; opacity: 0.9;">Online now</div>
            </div>
          </div>
          <button onclick="window.VirtualAssistantWidget.instance.toggleChat()" 
                  style="background: none; border: none; color: white; cursor: pointer; font-size: 18px;">✕</button>
        </div>
        
        <div id="chat-messages" style="
          flex: 1;
          padding: 16px;
          overflow-y: auto;
          background: #f8f9fa;
        ">
          <div class="message assistant-message">
            \${this.clientConfig.greeting || 'Hello! How can I help you today?'}
          </div>
        </div>
        
        <div style="
          padding: 16px;
          border-top: 1px solid #e9ecef;
          background: white;
        ">
          <div style="display: flex; gap: 8px;">
            <input type="text" 
                   id="chat-input" 
                   placeholder="Type your message..."
                   style="
                     flex: 1;
                     padding: 12px;
                     border: 1px solid #ddd;
                     border-radius: 8px;
                     outline: none;
                     font-size: 14px;
                   ">
            <button onclick="window.VirtualAssistantWidget.instance.sendMessage()" 
                    style="
                      padding: 12px 16px;
                      background: \${this.clientConfig.primaryColor || '#007bff'};
                      color: white;
                      border: none;
                      border-radius: 8px;
                      cursor: pointer;
                      font-size: 14px;
                    ">Send</button>
          </div>
        </div>
      \`;

      this.container.appendChild(this.chatWindow);

      // Add enter key support
      const input = this.chatWindow.querySelector('#chat-input');
      input.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
          this.sendMessage();
        }
      });
    }

    toggleChat() {
      this.isOpen = !this.isOpen;
      this.chatWindow.style.display = this.isOpen ? 'flex' : 'none';
      
      if (this.isOpen) {
        const input = this.chatWindow.querySelector('#chat-input');
        setTimeout(() => input.focus(), 100);
      }
    }

    async sendMessage() {
      const input = this.chatWindow.querySelector('#chat-input');
      const message = input.value.trim();
      
      if (!message) return;

      input.value = '';
      this.addMessage(message, 'user');
      this.showTyping();

      try {
        const response = await fetch(this.config.baseUrl + '/api/chat/' + this.config.clientId, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            message: message,
            conversationId: this.currentConversationId
          })
        });

        if (!response.ok) {
          throw new Error('Failed to send message');
        }

        const data = await response.json();
        this.currentConversationId = data.conversationId;
        
        this.hideTyping();
        this.addMessage(data.response, 'assistant');
      } catch (error) {
        this.hideTyping();
        this.addMessage('Sorry, I\\'m having trouble responding right now. Please try again.', 'assistant');
        console.error('Chat error:', error);
      }
    }

    addMessage(text, sender) {
      const messagesContainer = this.chatWindow.querySelector('#chat-messages');
      const messageDiv = document.createElement('div');
      messageDiv.className = \`message \${sender}-message\`;
      messageDiv.textContent = text;
      messagesContainer.appendChild(messageDiv);
      messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    showTyping() {
      const messagesContainer = this.chatWindow.querySelector('#chat-messages');
      const typingDiv = document.createElement('div');
      typingDiv.id = 'typing-indicator';
      typingDiv.className = 'message assistant-message';
      typingDiv.innerHTML = 'Typing<span class="dots">...</span>';
      messagesContainer.appendChild(typingDiv);
      messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    hideTyping() {
      const typingIndicator = this.chatWindow.querySelector('#typing-indicator');
      if (typingIndicator) {
        typingIndicator.remove();
      }
    }
  }

  // Make widget globally available
  window.VirtualAssistantWidget = {
    init: function(config) {
      if (!window.VirtualAssistantWidget.instance) {
        window.VirtualAssistantWidget.instance = new VirtualAssistantWidget(config);
      }
      window.VirtualAssistantWidget.instance.init(config);
    }
  };
})();`;
  }

  async generateWidgetCSS(clientId) {
    // Generate dynamic CSS based on client configuration
    // For now, we'll return base styles - in production, this could be customized per client
    return `
/* Virtual Assistant Widget Styles */
.message {
  margin-bottom: 12px;
  max-width: 80%;
  word-wrap: break-word;
}

.user-message {
  background: #007bff;
  color: white;
  padding: 8px 12px;
  border-radius: 18px 18px 4px 18px;
  margin-left: auto;
  margin-right: 0;
  text-align: right;
}

.assistant-message {
  background: white;
  color: #333;
  padding: 8px 12px;
  border-radius: 18px 18px 18px 4px;
  border: 1px solid #e9ecef;
  margin-right: auto;
  margin-left: 0;
}

.dots {
  animation: typing 1.4s infinite;
}

@keyframes typing {
  0%, 60%, 100% {
    opacity: 0;
  }
  30% {
    opacity: 1;
  }
}

/* Responsive design */
@media (max-width: 480px) {
  #va-widget-container-${clientId} .chat-window {
    width: calc(100vw - 40px) !important;
    height: calc(100vh - 40px) !important;
    bottom: 20px !important;
    right: 20px !important;
    left: 20px !important;
  }
}

/* Scrollbar styling */
#chat-messages::-webkit-scrollbar {
  width: 6px;
}

#chat-messages::-webkit-scrollbar-track {
  background: #f1f1f1;
}

#chat-messages::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 3px;
}

#chat-messages::-webkit-scrollbar-thumb:hover {
  background: #a1a1a1;
}
`;
  }
}

module.exports = WidgetService; 