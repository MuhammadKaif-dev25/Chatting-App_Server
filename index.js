import express from 'express';
import http from 'http';
import {Server} from 'socket.io';

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
cors: {
    origin: "*",
    methods: ["GET", "POST"],
    credentials: true,
},
   maxHttpBufferSize: 1e7,
});
 
io.on("connection", (socket) => {
    console.log("a user connected", socket.id);
  
    const sendMembers = async (room) => {
      const sockets = await io.in(room).fetchSockets();
      io.to(room).emit("members", { room, users: sockets.map((s) => s.data.name) });
    };
  
    //join a room
    socket.on("join-room", ({ roomId, name }) => {
      socket.data.name = name;
      socket.join(roomId);
      sendMembers(roomId);
    });
  
    socket.on("leave-room", (roomId) => {
      socket.leave(roomId);
      sendMembers(roomId);
    });
  
    socket.on("send-message", (packet) => {
      io.to(packet.room).emit("message", packet);
    });
  
    socket.on("typing", ({ room, isTyping }) => {
      socket.to(room).emit("typing", { room, name: socket.data.name, isTyping });
    });
  
    socket.on("disconnecting", () => {
      [...socket.rooms]
        .filter((room) => room !== socket.id)
        .forEach((room) => {
          socket.leave(room);
          sendMembers(room);
        });
    });
  });

server.listen(5050, () => {
    const PORT = process.env.PORT || 5050;
server.listen(PORT, () => console.log(`Server is running on port ${PORT}`));
});