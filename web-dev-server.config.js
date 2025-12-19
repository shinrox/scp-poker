import path from 'path';
import { fileURLToPath } from 'url';
import { hmrPlugin, presets } from '@open-wc/dev-server-hmr';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/** Use Hot Module replacement by adding --hmr to the start command */
const hmr = process.argv.includes('--hmr');

export default /** @type {import('@web/dev-server').DevServerConfig} */ ({
  open: true,
  appIndex: 'index.html',
  static: {
    directory: path.resolve(__dirname, 'public/assets'),
    publicPath: '/public',
  },
  /** Use regular watch mode if HMR is not enabled. */
  watch: !hmr,
  /** Resolve bare module imports */
  nodeResolve: {
    exportConditions: ['browser', 'development'],
  },

  /** Compile JS for older browsers. Requires @web/dev-server-esbuild plugin */
  // esbuildTarget: 'auto'

  /** Set appIndex to enable SPA routing */
  // appIndex: 'demo/index.html',

  plugins: [
    /** Use Hot Module Replacement by uncommenting. Requires @open-wc/dev-server-hmr plugin */
    hmr &&
      hmrPlugin({
        exclude: ['**/*/node_modules/**/*'],
        presets: [presets.lit],
      }),
  ],

  // See documentation for all available options
});
