const { build } = require('esbuild');
const path = require('path');

build({
  entryPoints: [path.join(__dirname, 'server', 'src', 'app.ts')],
  bundle: true,
  platform: 'node',
  target: 'node20',
  outfile: path.join(__dirname, 'api', 'app.js'),
  format: 'cjs',
  sourcemap: false,
  minify: false,
}).then(() => {
  console.log('Server bundled successfully to api/app.js');
}).catch((err) => {
  console.error('Bundle failed:', err);
  process.exit(1);
});
