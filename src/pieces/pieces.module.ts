import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Piece, PieceSchema } from '../schemas/piece.schema';
import { PiecesController } from './pieces.controller';
import { PiecesService } from './pieces.service';

@Module({
  imports: [MongooseModule.forFeature([{ name: Piece.name, schema: PieceSchema }])],
  controllers: [PiecesController],
  providers: [PiecesService],
  exports: [PiecesService],
})
export class PiecesModule {}
