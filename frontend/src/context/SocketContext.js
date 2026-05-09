import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { io } from "socket.io-client";
import { useAuth } from "./AuthContext";
import toast from "react-hot-toast";

const SocketContext = createContext(null);

export const SocketProvider = ({ children }) => {
  const { user } = useAuth();
  const socketRef = useRef(null);
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    // If no logged-in user, disconnect socket
    if (!user) {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
        setSocket(null);
      }
      return;
    }

    // Create socket connection
    const socketInstance = io("http://localhost:5000", {
      withCredentials: true,
      transports: ["websocket", "polling"],
      reconnection: true,
    });

    socketRef.current = socketInstance;
    setSocket(socketInstance);

    // Connection success
    socketInstance.on("connect", () => {
      console.log("Socket connected:", socketInstance.id);

      // Join user-specific room
      socketInstance.emit("join_room", user._id);
    });

    // Connection error
    socketInstance.on("connect_error", (error) => {
      console.error("Socket connection error:", error.message);
    });

    // Receive notifications
    socketInstance.on("new_notification", (notification) => {
      toast(notification.message, {
        icon: "🔔",
        duration: 4000,
      });

      window.dispatchEvent(
        new CustomEvent("new_notification", {
          detail: notification,
        }),
      );
    });

    // Cleanup
    return () => {
      socketInstance.off("connect");
      socketInstance.off("connect_error");
      socketInstance.off("new_notification");
      socketInstance.disconnect();

      socketRef.current = null;
      setSocket(null);
    };
  }, [user]);

  return (
    <SocketContext.Provider value={socket}>{children}</SocketContext.Provider>
  );
};

export const useSocket = () => useContext(SocketContext);
