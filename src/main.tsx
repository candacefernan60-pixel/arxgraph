import ReactDOM from 'react-dom/client';
import { BrowserRouter as Router } from 'react-router-dom';
import App from './App';
import { AuthProvider } from './components/Authentication/AuthContext'; 
import './css/style.css';
import ErrorBoundary from './ErrorBoundary';

import { LanguageProvider } from './components/Translation/LanguageContext';

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <ErrorBoundary>
    <Router>
      <LanguageProvider>
        <AuthProvider> 
          <App />
         
        </AuthProvider>
      </LanguageProvider>
    </Router>
  </ErrorBoundary>
);