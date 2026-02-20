import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  // Fix: Cast process to any to avoid "Property 'cwd' does not exist on type 'Process'" error
  const env = loadEnv(mode, (process as any).cwd(), '');
  
  // Use the env var if it exists, otherwise use the hardcoded key provided by the user
  const apiKey = env.API_KEY || "AIzaSyAt4qcIpGN8m8d7eHPWHdry6wgJ8Gmeqgg";

  return {
    plugins: [react()],
    define: {
      // Vital: Maps process.env.API_KEY used in your code to the variable available at build time
      'process.env.API_KEY': JSON.stringify(apiKey)
    },
    build: {
      chunkSizeWarningLimit: 1600,
    }
  };
});