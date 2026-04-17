import React from 'react';
import { Provider } from 'react-redux';
import { store } from './store/store';
import LogInteractionScreen from './components/LogInteractionScreen';

function App() {
  return (
    <Provider store={store}>
      <div>
        <header style={{ background: '#1f2937', color: 'white', padding: '1rem', textAlign: 'center' }}>
          <h1>AI-First CRM - HCP Module</h1>
          <p>Log interactions via form or chat (LangGraph + Groq)</p>
        </header>
        <LogInteractionScreen />
      </div>
    </Provider>
  );
}

export default App;