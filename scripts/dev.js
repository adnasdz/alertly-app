const { spawn } = require('child_process');
const path = require('path');

const root = path.join(__dirname, '..');

// Starts the backend and the website together. Ctrl+C reaches both, and this
// script ends once they have stopped.
const services = [
  { name: 'server', script: 'server/node_modules/nodemon/bin/nodemon.js', args: ['src/app.js'] },
  { name: 'client', script: 'node_modules/vite/bin/vite.js', args: [] }
];

for (const { name, script, args } of services) {
  const child = spawn(process.execPath, [path.join(root, script), ...args], {
    cwd: path.join(root, name),
    stdio: 'inherit'
  });

  child.on('exit', (code) => {
    if (code) console.error(`\nThe ${name} stopped. The reason is shown above. If packages are missing, run: npm install && npm run setup\n`);
  });
}

process.on('SIGINT', () => {});
