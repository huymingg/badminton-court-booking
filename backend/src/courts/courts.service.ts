import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull } from 'typeorm';
import { Court } from './court.entity';

@Injectable()
export class CourtsService {
  constructor(
    @InjectRepository(Court)
    private courtsRepository: Repository<Court>,
  ) {}

  // Lấy danh sách sân - có pagination và filter
  async findAll(page = 1, limit = 10, name?: string, location?: string) {
    const query = this.courtsRepository.createQueryBuilder('court')
      .where('court.deletedAt IS NULL');

    if (name) {
      query.andWhere('court.name ILIKE :name', { name: `%${name}%` });
    }
    if (location) {
      query.andWhere('court.location ILIKE :location', { location: `%${location}%` });
    }

    const total = await query.getCount();
    const courts = await query
      .skip((page - 1) * limit)
      .take(limit)
      .getMany();

    return {
      data: courts,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  // Lấy chi tiết 1 sân
  async findOne(id: string) {
    const court = await this.courtsRepository.findOne({
      where: { id, deletedAt: IsNull() },
    });
    if (!court) throw new NotFoundException('Không tìm thấy sân');
    return court;
  }

  // Tạo sân mới
  async create(data: Partial<Court>) {
    const court = this.courtsRepository.create(data);
    return this.courtsRepository.save(court);
  }

  // Cập nhật sân
  async update(id: string, data: Partial<Court>) {
    const court = await this.findOne(id);
    Object.assign(court, data);
    return this.courtsRepository.save(court);
  }

  // Soft delete
  async remove(id: string) {
    const court = await this.findOne(id);
    court.deletedAt = new Date();
    await this.courtsRepository.save(court);
    return { message: 'Xóa sân thành công' };
  }
}