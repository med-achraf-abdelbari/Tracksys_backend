import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Piece, PieceDocument } from '../schemas/piece.schema';
import { CreatePieceDto, UpdatePieceDto, UpdatePieceProgressDto, UpdatePieceStatusDto } from './dto/piece.dto';
import { PieceStatus } from '../common/enums';

@Injectable()
export class PiecesService {
  constructor(@InjectModel(Piece.name) private pieceModel: Model<PieceDocument>) {}

  async create(createPieceDto: CreatePieceDto): Promise<Piece> {
    try {
      const piece = new this.pieceModel(createPieceDto);
      return await piece.save();
    } catch (error) {
      if (error.code === 11000) {
        throw new ConflictException('Piece reference already exists');
      }
      throw error;
    }
  }

  async findAll(
    page: number = 1,
    limit: number = 50,
    search?: string,
    projectId?: string,
    status?: PieceStatus,
  ): Promise<{ pieces: Piece[]; total: number; page: number; totalPages: number }> {
    const query: any = {};

    if (search) {
      query.$or = [
        { reference: { $regex: search, $options: 'i' } },
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    if (projectId) {
      query.projectId = new Types.ObjectId(projectId);
    }

    if (status) {
      query.status = status;
    }

    const total = await this.pieceModel.countDocuments(query);
    const totalPages = Math.ceil(total / limit);
    const skip = (page - 1) * limit;

    const pieces = await this.pieceModel
      .find(query)
      .populate('materialId', 'material type shape')
      .populate('projectId', 'name')
      .populate('taskIds', 'name status progress')
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 })
      .exec();

    return { pieces, total, page, totalPages };
  }

  async findOne(id: string): Promise<{ piece: Piece; project: any; material: any; tasks: any[] }> {
    if (!Types.ObjectId.isValid(id)) {
      throw new NotFoundException('Invalid piece ID');
    }

    const piece = await this.pieceModel
      .findById(id)
      .populate('materialId')
      .populate('projectId')
      .populate('taskIds')
      .exec();

    if (!piece) {
      throw new NotFoundException('Piece not found');
    }

    return {
      piece,
      project: piece.projectId,
      material: piece.materialId,
      tasks: piece.taskIds,
    };
  }

  async update(id: string, updatePieceDto: UpdatePieceDto): Promise<Piece> {
    if (!Types.ObjectId.isValid(id)) {
      throw new NotFoundException('Invalid piece ID');
    }

    try {
      const piece = await this.pieceModel
        .findByIdAndUpdate(id, updatePieceDto, { new: true, runValidators: true })
        .populate('materialId', 'material type shape')
        .populate('projectId', 'name')
        .exec();

      if (!piece) {
        throw new NotFoundException('Piece not found');
      }

      return piece;
    } catch (error) {
      if (error.code === 11000) {
        throw new ConflictException('Piece reference already exists');
      }
      throw error;
    }
  }

  async updateProgress(id: string, updateProgressDto: UpdatePieceProgressDto): Promise<Piece> {
    if (!Types.ObjectId.isValid(id)) {
      throw new NotFoundException('Invalid piece ID');
    }

    const piece = await this.pieceModel
      .findByIdAndUpdate(
        id,
        { progress: updateProgressDto.progress },
        { new: true, runValidators: true }
      )
      .populate('materialId', 'material type shape')
      .populate('projectId', 'name')
      .exec();

    if (!piece) {
      throw new NotFoundException('Piece not found');
    }

    return piece;
  }

  async updateStatus(id: string, updateStatusDto: UpdatePieceStatusDto): Promise<Piece> {
    if (!Types.ObjectId.isValid(id)) {
      throw new NotFoundException('Invalid piece ID');
    }

    const piece = await this.pieceModel
      .findByIdAndUpdate(
        id,
        { status: updateStatusDto.status },
        { new: true, runValidators: true }
      )
      .populate('materialId', 'material type shape')
      .populate('projectId', 'name')
      .exec();

    if (!piece) {
      throw new NotFoundException('Piece not found');
    }

    return piece;
  }

  async remove(id: string): Promise<void> {
    if (!Types.ObjectId.isValid(id)) {
      throw new NotFoundException('Invalid piece ID');
    }

    const result = await this.pieceModel.findByIdAndDelete(id).exec();
    if (!result) {
      throw new NotFoundException('Piece not found');
    }
  }

  async findByProject(projectId: string): Promise<Piece[]> {
    if (!Types.ObjectId.isValid(projectId)) {
      return [];
    }

    return await this.pieceModel
      .find({ projectId: new Types.ObjectId(projectId) })
      .populate('materialId', 'material type shape')
      .populate('taskIds', 'name status progress')
      .exec();
  }
}
