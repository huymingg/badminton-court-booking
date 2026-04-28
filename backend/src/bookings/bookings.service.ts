import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Booking, BookingStatus } from './booking.entity';
import { CourtsService } from '../courts/courts.service';

@Injectable()
export class BookingsService {
  constructor(
    @InjectRepository(Booking)
    private bookingsRepository: Repository<Booking>,
    private courtsService: CourtsService,
  ) {}

  // Đặt sân
  async create(userId: string, courtId: string, startTime: Date, endTime: Date, notes?: string) {
    // Kiểm tra sân tồn tại
    const court = await this.courtsService.findOne(courtId);

    // Kiểm tra thời gian hợp lệ
    if (startTime >= endTime) {
      throw new BadRequestException('Thời gian bắt đầu phải trước thời gian kết thúc');
    }

    // Kiểm tra trùng lịch
    const overlap = await this.bookingsRepository
      .createQueryBuilder('booking')
      .where('booking.courtId = :courtId', { courtId })
      .andWhere('booking.status != :cancelled', { cancelled: BookingStatus.CANCELLED })
      .andWhere('booking.startTime < :endTime', { endTime })
      .andWhere('booking.endTime > :startTime', { startTime })
      .getOne();

    if (overlap) {
      throw new BadRequestException('Sân đã được đặt trong khoảng thời gian này');
    }

    // Tính tiền
    const hours = (endTime.getTime() - startTime.getTime()) / (1000 * 60 * 60);
    const totalPrice = hours * Number(court.pricePerHour);

    const booking = this.bookingsRepository.create({
      userId,
      courtId,
      startTime,
      endTime,
      totalPrice,
      notes,
      status: BookingStatus.CONFIRMED,
    });

    return this.bookingsRepository.save(booking);
  }

  // Xem booking của user
  async findMyBookings(userId: string) {
    return this.bookingsRepository.find({
      where: { userId },
      relations: ['court'],
      order: { createdAt: 'DESC' },
    });
  }

  // Xem schedule của sân theo ngày
  async getSchedule(courtId: string, date: string) {
    const start = new Date(date);
    start.setHours(0, 0, 0, 0);
    const end = new Date(date);
    end.setHours(23, 59, 59, 999);

    return this.bookingsRepository
      .createQueryBuilder('booking')
      .where('booking.courtId = :courtId', { courtId })
      .andWhere('booking.status != :cancelled', { cancelled: BookingStatus.CANCELLED })
      .andWhere('booking.startTime >= :start', { start })
      .andWhere('booking.startTime <= :end', { end })
      .orderBy('booking.startTime', 'ASC')
      .getMany();
  }

  // Hủy booking
  async cancel(id: string, userId: string) {
    const booking = await this.bookingsRepository.findOne({ where: { id } });
    if (!booking) throw new NotFoundException('Không tìm thấy booking');

    // Chỉ user sở hữu mới được hủy
    if (booking.userId !== userId) {
      throw new ForbiddenException('Bạn không có quyền hủy booking này');
    }

    if (booking.status === BookingStatus.CANCELLED) {
      throw new BadRequestException('Booking này đã bị hủy trước đó');
    }

    booking.status = BookingStatus.CANCELLED;
    return this.bookingsRepository.save(booking);
  }
}