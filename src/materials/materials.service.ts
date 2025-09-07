import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Material, MaterialDocument } from '../schemas/material.schema';
import { CreateMaterialDto, UpdateMaterialDto, UpdateMaterialStockDto, ConsumeMaterialDto } from './dto/material.dto';
import { MaterialShape } from '../common/enums';

@Injectable()
export class MaterialsService {
  constructor(@InjectModel(Material.name) private materialModel: Model<MaterialDocument>) {}

  async create(createMaterialDto: CreateMaterialDto): Promise<Material> {
    const material = new this.materialModel({
      ...createMaterialDto,
      last_updated: new Date(),
    });
    return await material.save();
  }

  async findAll(
    page: number = 1,
    limit: number = 50,
    search?: string,
    shape?: MaterialShape,
    lowStock?: boolean,
    criticalStock?: boolean,
  ): Promise<{ materials: Material[]; total: number; page: number; totalPages: number }> {
    const query: any = {};

    if (search) {
      query.$or = [
        { material: { $regex: search, $options: 'i' } },
        { type: { $regex: search, $options: 'i' } },
      ];
    }

    if (shape) {
      query.shape = shape;
    }

    // Apply stock level filters
    if (lowStock || criticalStock) {
      const stockConditions = [];
      
      if (lowStock) {
        stockConditions.push({
          $or: [
            { $expr: { $lt: ['$available_length', '$min_length'] } },
            { $expr: { $lt: ['$available_area', '$min_area'] } },
          ]
        });
      }
      
      if (criticalStock) {
        stockConditions.push({
          $or: [
            { $expr: { $lt: ['$available_length', { $multiply: ['$min_length', 0.5] }] } },
            { $expr: { $lt: ['$available_area', { $multiply: ['$min_area', 0.5] }] } },
          ]
        });
      }
      
      if (stockConditions.length > 0) {
        query.$and = stockConditions;
      }
    }

    const total = await this.materialModel.countDocuments(query);
    const totalPages = Math.ceil(total / limit);
    const skip = (page - 1) * limit;

    const materials = await this.materialModel
      .find(query)
      .populate('pieceIds', 'reference name')
      .skip(skip)
      .limit(limit)
      .sort({ last_updated: -1 })
      .exec();

    return { materials, total, page, totalPages };
  }

  async findOne(id: string): Promise<Material> {
    if (!Types.ObjectId.isValid(id)) {
      throw new NotFoundException('Invalid material ID');
    }

    const material = await this.materialModel
      .findById(id)
      .populate('pieceIds', 'reference name project')
      .exec();

    if (!material) {
      throw new NotFoundException('Material not found');
    }

    return material;
  }

  async update(id: string, updateMaterialDto: UpdateMaterialDto): Promise<Material> {
    if (!Types.ObjectId.isValid(id)) {
      throw new NotFoundException('Invalid material ID');
    }

    const material = await this.materialModel
      .findByIdAndUpdate(
        id,
        { ...updateMaterialDto, last_updated: new Date() },
        { new: true, runValidators: true }
      )
      .populate('pieceIds', 'reference name')
      .exec();

    if (!material) {
      throw new NotFoundException('Material not found');
    }

    return material;
  }

  async updateStock(id: string, updateStockDto: UpdateMaterialStockDto): Promise<Material> {
    if (!Types.ObjectId.isValid(id)) {
      throw new NotFoundException('Invalid material ID');
    }

    const material = await this.materialModel
      .findByIdAndUpdate(
        id,
        { ...updateStockDto, last_updated: new Date() },
        { new: true, runValidators: true }
      )
      .populate('pieceIds', 'reference name')
      .exec();

    if (!material) {
      throw new NotFoundException('Material not found');
    }

    return material;
  }

  async consumeMaterial(id: string, consumeDto: ConsumeMaterialDto): Promise<Material> {
    if (!Types.ObjectId.isValid(id)) {
      throw new NotFoundException('Invalid material ID');
    }

    const material = await this.materialModel.findById(id).exec();
    if (!material) {
      throw new NotFoundException('Material not found');
    }

    // Check if sufficient stock is available
    if (material.quantity < consumeDto.quantity) {
      throw new BadRequestException('Insufficient material quantity');
    }

    if (consumeDto.length && material.available_length && material.available_length < consumeDto.length) {
      throw new BadRequestException('Insufficient material length');
    }

    if (consumeDto.area && material.available_area && material.available_area < consumeDto.area) {
      throw new BadRequestException('Insufficient material area');
    }

    // Update stock levels
    const updateData: any = {
      quantity: material.quantity - consumeDto.quantity,
      last_updated: new Date(),
    };

    if (consumeDto.length && material.available_length) {
      updateData.available_length = material.available_length - consumeDto.length;
    }

    if (consumeDto.area && material.available_area) {
      updateData.available_area = material.available_area - consumeDto.area;
    }

    // Add piece to pieceIds if not already there
    if (!material.pieceIds.includes(new Types.ObjectId(consumeDto.pieceId))) {
      updateData.$addToSet = { pieceIds: new Types.ObjectId(consumeDto.pieceId) };
    }

    const updatedMaterial = await this.materialModel
      .findByIdAndUpdate(id, updateData, { new: true, runValidators: true })
      .populate('pieceIds', 'reference name')
      .exec();

    return updatedMaterial!;
  }

  async remove(id: string): Promise<void> {
    if (!Types.ObjectId.isValid(id)) {
      throw new NotFoundException('Invalid material ID');
    }

    const result = await this.materialModel.findByIdAndDelete(id).exec();
    if (!result) {
      throw new NotFoundException('Material not found');
    }
  }

  async findLowStock(): Promise<Material[]> {
    return await this.materialModel
      .find({
        $or: [
          { $expr: { $lt: ['$available_length', '$min_length'] } },
          { $expr: { $lt: ['$available_area', '$min_area'] } },
        ],
      })
      .populate('pieceIds', 'reference name')
      .exec();
  }

  async findCriticalStock(): Promise<Material[]> {
    return await this.materialModel
      .find({
        $or: [
          { $expr: { $lt: ['$available_length', { $multiply: ['$min_length', 0.5] }] } },
          { $expr: { $lt: ['$available_area', { $multiply: ['$min_area', 0.5] }] } },
        ],
      })
      .populate('pieceIds', 'reference name')
      .exec();
  }

  async getMaterialStockLevels(): Promise<any[]> {
    const materials = await this.materialModel.find().exec();
    
    return materials.map(material => {
      let stockLevel = 'normal';
      let stockPercentage = 100;

      if (material.shape === MaterialShape.CYLINDRICAL_BAR && material.min_length && material.available_length) {
        stockPercentage = (material.available_length / material.min_length) * 100;
      } else if (material.shape === MaterialShape.PLATE && material.min_area && material.available_area) {
        stockPercentage = (material.available_area / material.min_area) * 100;
      }

      if (stockPercentage <= 50) {
        stockLevel = 'critical';
      } else if (stockPercentage <= 100) {
        stockLevel = 'low';
      }

      return {
        materialId: material._id,
        material: material.material,
        type: material.type,
        shape: material.shape,
        quantity: material.quantity,
        stockLevel,
        stockPercentage: Math.round(stockPercentage),
        available_length: material.available_length,
        available_area: material.available_area,
        min_length: material.min_length,
        min_area: material.min_area,
      };
    });
  }
}
