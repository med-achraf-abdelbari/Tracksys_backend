import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Comment, CommentDocument } from '../schemas/comment.schema';
import { CreateCommentDto, UpdateCommentDto } from './dto/comment.dto';

@Injectable()
export class CommentsService {
  constructor(@InjectModel(Comment.name) private commentModel: Model<CommentDocument>) {}

  async create(taskId: string, createCommentDto: CreateCommentDto, authorId: string): Promise<Comment> {
    if (!Types.ObjectId.isValid(taskId)) {
      throw new NotFoundException('Invalid task ID');
    }

    const comment = new this.commentModel({
      ...createCommentDto,
      taskId: new Types.ObjectId(taskId),
      authorId: new Types.ObjectId(authorId),
    });

    return await comment.save();
  }

  async findByTask(taskId: string): Promise<Comment[]> {
    if (!Types.ObjectId.isValid(taskId)) {
      throw new NotFoundException('Invalid task ID');
    }

    return await this.commentModel
      .find({ taskId: new Types.ObjectId(taskId) })
      .populate('authorId', 'firstName lastName email')
      .sort({ createdAt: -1 })
      .exec();
  }

  async findOne(id: string): Promise<Comment> {
    if (!Types.ObjectId.isValid(id)) {
      throw new NotFoundException('Invalid comment ID');
    }

    const comment = await this.commentModel
      .findById(id)
      .populate('authorId', 'firstName lastName email')
      .populate('taskId', 'name')
      .exec();

    if (!comment) {
      throw new NotFoundException('Comment not found');
    }

    return comment;
  }

  async update(id: string, updateCommentDto: UpdateCommentDto, userId: string): Promise<Comment> {
    if (!Types.ObjectId.isValid(id)) {
      throw new NotFoundException('Invalid comment ID');
    }

    const comment = await this.commentModel.findById(id).exec();
    if (!comment) {
      throw new NotFoundException('Comment not found');
    }

    // Check if user is the author of the comment
    if (comment.authorId.toString() !== userId) {
      throw new ForbiddenException('You can only edit your own comments');
    }

    const updatedComment = await this.commentModel
      .findByIdAndUpdate(id, updateCommentDto, { new: true, runValidators: true })
      .populate('authorId', 'firstName lastName email')
      .exec();

    return updatedComment!;
  }

  async remove(id: string, userId: string): Promise<void> {
    if (!Types.ObjectId.isValid(id)) {
      throw new NotFoundException('Invalid comment ID');
    }

    const comment = await this.commentModel.findById(id).exec();
    if (!comment) {
      throw new NotFoundException('Comment not found');
    }

    // Check if user is the author of the comment
    if (comment.authorId.toString() !== userId) {
      throw new ForbiddenException('You can only delete your own comments');
    }

    await this.commentModel.findByIdAndDelete(id).exec();
  }

  async getCommentCount(taskId: string): Promise<number> {
    if (!Types.ObjectId.isValid(taskId)) {
      return 0;
    }

    return await this.commentModel.countDocuments({ taskId: new Types.ObjectId(taskId) });
  }

  async getRecentComments(limit: number = 10): Promise<Comment[]> {
    return await this.commentModel
      .find()
      .populate('authorId', 'firstName lastName email')
      .populate('taskId', 'name')
      .sort({ createdAt: -1 })
      .limit(limit)
      .exec();
  }
}
