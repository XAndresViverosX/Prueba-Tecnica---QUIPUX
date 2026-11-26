// Proxy del servidor de desarrollo de Angular hacia la API.
// El navegador solo habla con el origen de Angular, así que la API no necesita CORS.
// El destino sale de la variable de entorno API_URL; si no existe, usa el puerto por defecto de Spring.
const destino = process.env.API_URL || 'http://localhost:8080';

console.log(`[proxy] /auth y /lists -> ${destino}`);

const opciones = {
  target: destino,
  secure: false,
  changeOrigin: true,
};

module.exports = {
  '/auth': opciones,
  '/lists': opciones,
};
