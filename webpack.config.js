import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default {
  entry: './src/background.js',  // Source file with Firebase imports
  output: {
    filename: 'background.js',    // Bundled output
    path: path.resolve(__dirname, 'dist'),
    clean: true
  },
  mode: 'production',
  target: 'webworker',  // Service worker environment
  resolve: {
    extensions: ['.js'],
    fallback: {
      "crypto": false,
      "stream": false,
      "buffer": false
    }
  },
  optimization: {
    minimize: false  // Keep readable for debugging
  }
};
