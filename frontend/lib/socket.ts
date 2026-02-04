import socketIOClient from "socket.io-client";

type Socket = ReturnType<typeof socketIOClient>;

const SOCKET_URL =
  process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:5000";

class SocketService {
  private socket: Socket | null = null;

  connect(token?: string) {
    if (this.socket?.connected) return this.socket;

    this.socket = socketIOClient(SOCKET_URL, {
      auth: {
        token: token || localStorage.getItem("token"),
      },
      transports: ["websocket", "polling"],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    this.socket.on("connect", () => {
      console.log("✅ Socket connected:", this.socket?.id);
    });

    this.socket.on("disconnect", (reason: string) => {
      console.log("❌ Socket disconnected:", reason);
    });

    this.socket.on("connect_error", (error: Error) => {
      console.error("Socket connection error:", error);
    });

    return this.socket;
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  getSocket(): Socket | null {
    return this.socket;
  }

  emit(event: string, data?: any) {
    if (this.socket?.connected) {
      this.socket.emit(event, data);
    }
  }

  on(event: string, callback: (...args: any[]) => void) {
    if (this.socket) {
      this.socket.on(event, callback);
    }
  }

  off(event: string, callback?: (...args: any[]) => void) {
    if (this.socket) {
      this.socket.off(event, callback);
    }
  }

  // Auction-specific methods
  joinAuction(auctionId: string) {
    this.emit("join-auction", auctionId);
  }

  leaveAuction(auctionId: string) {
    this.emit("leave-auction", auctionId);
  }

  onNewBid(callback: (data: any) => void) {
    this.on("new-bid", callback);
  }

  onAuctionState(callback: (data: any) => void) {
    this.on("auction-state", callback);
  }

  onAuctionStatusChanged(callback: (data: any) => void) {
    this.on("auction-status-changed", callback);
  }

  onOutbidNotification(callback: (data: any) => void) {
    this.on("outbid-notification", callback);
  }

  onAuctionWon(callback: (data: any) => void) {
    this.on("auction-won", callback);
  }
}

export const socketService = new SocketService();
export default socketService;
