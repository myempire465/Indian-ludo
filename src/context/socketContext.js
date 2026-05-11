import { createContext, useEffect } from 'react';
import io from 'socket.io-client';

// Create a singleton socket instance
const socket = io(process.env.NODE_ENV === 'production' 
  ? 'https://your-production-server.com'
  : 'http://localhost:3001');

const SocketContext = createContext(socket);

export { socket, SocketContext };
