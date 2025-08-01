/**
 * Virtual Assistant Widget Loader
 * Embeds the widget into any website with a simple script tag
 * Usage: <script src="https://your-domain.com/loader.js" data-client-id="your-client-id"></script>
 */

(function() {
  'use strict';

  // Configuration
  const WIDGET_CONFIG = {
    baseUrl: 'http://localhost:3001', // Will be replaced in production
    version: '1.0.0',
    reactVersion: '18.2.0',
    reactDomVersion: '18.2.0'
  };

  // Get current script element and extract configuration
  const currentScript = document.currentScript || (function() {
    const scripts = document.getElementsByTagName('script');
    return scripts[scripts.length - 1];
  })();

  const clientId = currentScript.getAttribute('data-client-id');
  const position = currentScript.getAttribute('data-position') || 'bottom-right';
  const layout = currentScript.getAttribute('data-layout') || 'floating';
  const debug = currentScript.getAttribute('data-debug') === 'true';
  const baseUrl = currentScript.getAttribute('data-base-url') || WIDGET_CONFIG.baseUrl;

  // Validate required parameters
  if (!clientId) {
    console.error('Virtual Assistant Widget: data-client-id is required');
    return;
  }

  // Prevent multiple instances
  if (window.VirtualAssistantWidgetLoader) {
    console.warn('Virtual Assistant Widget: Already loaded');
    return;
  }

  // Mark as loaded
  window.VirtualAssistantWidgetLoader = {
    version: WIDGET_CONFIG.version,
    clientId: clientId,
    loaded: false
  };

  /**
   * Load external dependencies
   */
  function loadDependencies() {
    return new Promise((resolve, reject) => {
      let loadedCount = 0;
      const totalDeps = 2;
      const deps = [];

      function onLoad() {
        loadedCount++;
        if (loadedCount === totalDeps) {
          resolve(deps);
        }
      }

      // Load React only if not already present
      if (!window.React) {
        const reactScript = document.createElement('script');
        reactScript.src = `https://unpkg.com/react@${WIDGET_CONFIG.reactVersion}/umd/react.production.min.js`;
        reactScript.crossOrigin = 'anonymous';
        reactScript.onload = () => {
          deps.push('react');
          onLoad();
        };
        reactScript.onerror = () => reject(new Error('Failed to load React'));
        document.head.appendChild(reactScript);
      } else {
        deps.push('react');
        onLoad();
      }

      // Load ReactDOM only if not already present
      if (!window.ReactDOM) {
        const reactDOMScript = document.createElement('script');
        reactDOMScript.src = `https://unpkg.com/react-dom@${WIDGET_CONFIG.reactDomVersion}/umd/react-dom.production.min.js`;
        reactDOMScript.crossOrigin = 'anonymous';
        reactDOMScript.onload = () => {
          deps.push('react-dom');
          onLoad();
        };
        reactDOMScript.onerror = () => reject(new Error('Failed to load ReactDOM'));
        document.head.appendChild(reactDOMScript);
      } else {
        deps.push('react-dom');
        onLoad();
      }
    });
  }

  /**
   * Load the widget component
   */
  function loadWidget() {
    return new Promise((resolve, reject) => {
      const widgetScript = document.createElement('script');
      widgetScript.src = `${baseUrl}/widget-build/widget.js`;
      widgetScript.crossOrigin = 'anonymous';
      widgetScript.onload = () => {
        // Wait a bit for the widget to be fully processed
        setTimeout(() => {
          if (window.VirtualAssistantWidget && window.VirtualAssistantWidget.init) {
            console.log('Virtual Assistant Widget: Widget loaded successfully');
            resolve();
          } else {
            console.error('Virtual Assistant Widget: Widget not found in window object');
            console.log('Available window properties:', Object.keys(window).filter(key => key.includes('Virtual')));
            reject(new Error('Widget component not properly exported'));
          }
        }, 500); // Increased timeout
      };
      widgetScript.onerror = () => reject(new Error('Failed to load widget'));
      document.head.appendChild(widgetScript);
    });
  }

  /**
   * Load widget styles
   */
  function loadStyles() {
    // Create a style element for the widget
    const style = document.createElement('style');
    style.textContent = `
      /* Widget base styles */
      .virtual-assistant-widget {
        --primary-color: #007bff;
        --widget-z-index: 10000;
      }
      
      /* Ensure widget doesn't interfere with existing styles */
      .virtual-assistant-widget * {
        box-sizing: border-box !important;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif !important;
      }
      
      /* Override any conflicting styles */
      .virtual-assistant-widget button {
        background: none !important;
        border: none !important;
        padding: 0 !important;
        margin: 0 !important;
        outline: none !important;
        text-decoration: none !important;
        color: inherit !important;
        font: inherit !important;
        cursor: pointer !important;
      }
      
      .virtual-assistant-widget input,
      .virtual-assistant-widget textarea {
        background: white !important;
        border: 1px solid #e9ecef !important;
        padding: 12px 16px !important;
        margin: 0 !important;
        outline: none !important;
        font: inherit !important;
      }
    `;
    document.head.appendChild(style);
  }

  /**
   * Initialize the widget
   */
  function initializeWidget() {
    if (!window.VirtualAssistantWidget || !window.VirtualAssistantWidget.init) {
      console.error('Virtual Assistant Widget: Widget component not loaded');
      return;
    }

    // Initialize widget using its init method
    const widgetInstance = window.VirtualAssistantWidget.init({
      clientId: clientId,
      baseUrl: baseUrl,
      position: position,
      layout: layout,
      debug: debug
    });

    // Store the widget instance for potential cleanup
    window.VirtualAssistantWidgetLoader.instance = widgetInstance;

    // Mark as loaded
    window.VirtualAssistantWidgetLoader.loaded = true;

    if (debug) {
      console.log('Virtual Assistant Widget: Initialized successfully', {
        clientId,
        position,
        baseUrl,
        version: WIDGET_CONFIG.version,
        react: window.React.version,
        reactDOM: window.ReactDOM.version
      });
    }
  }

  /**
   * Main loader function
   */
  async function loadVirtualAssistant() {
    try {
      if (debug) {
        console.log('Virtual Assistant Widget: Loading...', { clientId, position });
      }

      // Load styles first
      loadStyles();

      // Load dependencies
      await loadDependencies();

      // Wait for DOM to be ready
      if (document.readyState === 'loading') {
        await new Promise(resolve => {
          document.addEventListener('DOMContentLoaded', resolve);
        });
      }

      // Load and initialize widget
      await loadWidget();
      initializeWidget();

    } catch (error) {
      console.error('Virtual Assistant Widget: Failed to load', error);
    }
  }

  // Start loading
  loadVirtualAssistant();

  // Export for debugging
  if (debug) {
    window.VirtualAssistantWidgetLoader.reload = loadVirtualAssistant;
  }

})(); 