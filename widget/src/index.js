import React from 'react';
import ReactDOM from 'react-dom/client';
import VirtualAssistantWidget from './VirtualAssistantWidget';

// Development mode - render directly to root
if (process.env.NODE_ENV === 'development' && document.getElementById('root')) {
  // Get clientId from URL parameters
  const urlParams = new URLSearchParams(window.location.search);
  const clientId = urlParams.get('clientId') || 'demo';
  
  const root = ReactDOM.createRoot(document.getElementById('root'));
  root.render(
    <VirtualAssistantWidget 
      clientId={clientId}
      baseUrl="http://localhost:3001"
      debug={true}
    />
  );
}

// Export for both development and production
const init = (config) => {
  const { clientId, baseUrl, position, layout, debug } = config;
  
  // Create container if it doesn't exist
  const containerId = `va-widget-container-${clientId}`;
  let container = document.getElementById(containerId);
  
  if (!container) {
    container = document.createElement('div');
    container.id = containerId;
    document.body.appendChild(container);
  }

  // Render widget
  const root = ReactDOM.createRoot(container);
  root.render(
    <VirtualAssistantWidget 
      clientId={clientId}
      baseUrl={baseUrl}
      position={position}
      layout={layout}
      debug={debug}
    />
  );

  return {
    unmount: () => {
      root.unmount();
      if (container && container.parentNode) {
        container.parentNode.removeChild(container);
      }
    }
  };
};

// Export for loader script
const WidgetAPI = { init };

// Make sure it's available on window object
if (typeof window !== 'undefined') {
  window.VirtualAssistantWidget = WidgetAPI;
}

// Also export as default and named exports for UMD
export { init };
export default WidgetAPI; 