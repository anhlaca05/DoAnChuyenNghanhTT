import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

function forceUtf8Html(server) {
  server.middlewares.use((_request, response, next) => {
    const setHeader = response.setHeader.bind(response);
    response.setHeader = (name, value) => {
      if (
        String(name).toLowerCase() === 'content-type' &&
        typeof value === 'string' &&
        value.toLowerCase().startsWith('text/html') &&
        !value.toLowerCase().includes('charset=')
      ) {
        value += '; charset=utf-8';
      }

      return setHeader(name, value);
    };
    next();
  });
}

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'force-utf8-html',
      configureServer: forceUtf8Html,
      configurePreviewServer: forceUtf8Html,
    },
  ],
  server: { port: 5173 }
});
