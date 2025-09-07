import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { UseGuards } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

@WebSocketGateway({
  cors: {
    origin: ['http://localhost:4200', 'http://localhost:3000'],
    credentials: true,
  },
})
export class NotificationGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private connectedUsers = new Map<string, Socket>();

  constructor(private jwtService: JwtService) {}

  async handleConnection(client: Socket) {
    try {
      const token = client.handshake.auth.token;
      const payload = this.jwtService.verify(token);
      
      this.connectedUsers.set(payload.sub, client);
      console.log(`User ${payload.email} connected`);
      
      client.join(`user:${payload.sub}`);
    } catch (error) {
      console.log('Unauthorized connection attempt');
      client.disconnect();
    }
  }

  handleDisconnect(client: Socket) {
    // Find and remove user from connected users
    for (const [userId, socket] of this.connectedUsers.entries()) {
      if (socket.id === client.id) {
        this.connectedUsers.delete(userId);
        console.log(`User ${userId} disconnected`);
        break;
      }
    }
  }

  @SubscribeMessage('join-room')
  handleJoinRoom(@MessageBody() room: string, @ConnectedSocket() client: Socket) {
    client.join(room);
    return { event: 'joined-room', data: room };
  }

  // Method to send notifications to specific users
  sendNotificationToUser(userId: string, notification: any) {
    this.server.to(`user:${userId}`).emit('notification:new', notification);
  }

  // Method to send alerts to all users
  sendAlertToAll(alert: any) {
    this.server.emit('alert:new', alert);
  }

  // Method to broadcast task updates
  broadcastTaskUpdate(task: any) {
    this.server.emit('task:updated', task);
  }

  // Method to broadcast material stock updates
  broadcastStockUpdate(material: any) {
    this.server.emit('material:stock-updated', material);
  }
}
