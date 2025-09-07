import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { NotificationGateway } from './notification.gateway';

@Module({
  imports: [JwtModule],
  providers: [NotificationGateway],
  exports: [NotificationGateway],
})
export class WebsocketModule {}
