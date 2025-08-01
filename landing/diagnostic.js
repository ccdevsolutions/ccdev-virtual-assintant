// Basic diagnostic script - add this to your browser console
console.log('=== React App Diagnostic ===');

// Check if React is loaded
console.log('React version:', React?.version || 'Not loaded');
console.log('ReactDOM version:', ReactDOM?.version || 'Not loaded');

// Check root element
const root = document.getElementById('root');
console.log('Root element:', root ? 'Found' : 'Missing');
console.log('Root content:', root?.innerHTML ? 'Has content' : 'Empty');

// Check for common errors
console.log('Window errors:', window.onerror ? 'Handler set' : 'No handler');
console.log('Console errors:', console.error.toString());

// Check localStorage access
try {
  localStorage.setItem('test', 'test');
  localStorage.removeItem('test');
  console.log('localStorage:', 'Working');
} catch (e) {
  console.log('localStorage:', 'Error -', e.message);
}

// Check bundle.js loading
const scripts = Array.from(document.scripts);
const bundleScript = scripts.find(s => s.src.includes('bundle.js'));
console.log('Bundle script:', bundleScript ? 'Found' : 'Missing');
console.log('Bundle src:', bundleScript?.src || 'N/A');

// Check for axios
console.log('Axios:', typeof axios !== 'undefined' ? 'Loaded' : 'Not loaded');

// Check for styled-components
console.log('Styled-components:', typeof styled !== 'undefined' ? 'Loaded' : 'Not loaded');

// Check React Router
console.log('React Router:', typeof ReactRouterDOM !== 'undefined' ? 'Loaded' : 'Not loaded');

console.log('=== End Diagnostic ===');