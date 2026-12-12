import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { MantineProvider } from '@mantine/core';
import { Notifications } from '@mantine/notifications';
import { theme } from './theme/theme';
import App from './App';

// CSS de Mantine (obligatorio) y estilos globales Embalse
import '@mantine/core/styles.css';
import '@mantine/notifications/styles.css';
import './theme/embalse.css';
import './theme/interiores.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MantineProvider theme={theme} defaultColorScheme="light">
      <Notifications position="top-right" />
      <App />
    </MantineProvider>
  </StrictMode>
);
