import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import AutoLogout from './Components/shared/AutoLogout';
import App from './App';
import DataApp from './Components/shared/DataApp';
import { store } from './store';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
    <BrowserRouter>
  <Provider store={store}>
    <AutoLogout />
      <DataApp>
        <App />
      </DataApp>
  </Provider>
    </BrowserRouter>
);
