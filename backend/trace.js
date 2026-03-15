process.on('exit', (code) => {
  console.log('TRACE EXIT CODE:', code);
  console.log(new Error().stack);
});
process.on('uncaughtException', err => console.error('UNCAUGHT:', err));
process.on('unhandledRejection', err => console.error('UNHANDLED:', err));

require('./src/app.js');
