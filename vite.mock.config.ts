import { mergeConfig } from 'vite';
import appConfig from './vite.config';

export default mergeConfig(appConfig, {
  define: {
    'import.meta.env.VITE_USE_MSW': JSON.stringify('true'),
    'import.meta.env.VITE_API_BASE_URL': JSON.stringify(''),
  },
});
