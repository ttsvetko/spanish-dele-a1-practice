export const firebaseConfig = {
  apiKey: 'AIzaSyC64AKHOcWhV89T-sE7RZ9joP5NnqKtZh8',
  authDomain: 'aula-5064f.firebaseapp.com',
  projectId: 'aula-5064f',
  storageBucket: 'aula-5064f.firebasestorage.app',
  messagingSenderId: '628546952720',
  appId: '1:628546952720:web:827d1f17857fe28654b495'
};

export const firebaseConfigured = Object.values(firebaseConfig).every(
  value => typeof value === 'string' && value.trim().length > 0
);
