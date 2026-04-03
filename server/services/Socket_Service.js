import { Server } from "socket.io";
import { pool } from "../database/Database.js";

let io;

export const initSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: ["http://localhost:5173"],
      credentials: true,
    },
  });

  io.on("connection", (socket) => {
    console.log("A user connected:", socket.id);

    // Join a room based on user_id
    socket.on("join_room", (userId) => {
      socket.join(`user_${userId}`);
      console.log(`User ${userId} joined room user_${userId}`);
    });

    // Handle sending a message
    socket.on("send_message", async (data) => {
      const { sender_id, receiver_id, message_text, message_type, file_url } = data;

      try {
        // Save to database
        const [result] = await pool.execute(
          "INSERT INTO chat_messages (sender_id, receiver_id, message_text, message_type, file_url) VALUES (?, ?, ?, ?, ?)",
          [sender_id, receiver_id, message_text || null, message_type || 'text', file_url || null]
        );

        const newMessage = {
          message_id: result.insertId,
          sender_id,
          receiver_id,
          message_text,
          message_type,
          file_url,
          created_at: new Date(),
        };

        // Notify receiver
        io.to(`user_${receiver_id}`).emit("receive_message", newMessage);
        
        // Notify sender (for sync across tabs)
        io.to(`user_${sender_id}`).emit("receive_message", newMessage);

      } catch (error) {
        console.error("Error saving message:", error);
        socket.emit("error", "Failed to send message.");
      }
    });

    socket.on("disconnect", () => {
      console.log("User disconnected:", socket.id);
    });
  });

  return io;
};

export const getIO = () => {
  if (!io) {
    throw new Error("Socket.io not initialized!");
  }
  return io;
};
