import { Controller, Post, Get, Patch, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { BookingsService } from './bookings.service';

@Controller('bookings')
@UseGuards(AuthGuard('jwt'))
export class BookingsController {
  constructor(private bookingsService: BookingsService) {}

  // Đặt sân
  @Post()
  create(@Body() body: any, @Request() req: any) {
    return this.bookingsService.create(
      req.user.id,
      body.courtId,
      new Date(body.startTime),
      new Date(body.endTime),
      body.notes,
    );
  }

  // Xem booking của mình
  @Get('my')
  getMyBookings(@Request() req: any) {
    return this.bookingsService.findMyBookings(req.user.id);
  }

  // Xem schedule sân theo ngày
  @Get('schedule/:courtId')
  getSchedule(@Param('courtId') courtId: string, @Query('date') date: string) {
    return this.bookingsService.getSchedule(courtId, date);
  }

  // Hủy booking
  @Patch(':id/cancel')
  cancel(@Param('id') id: string, @Request() req: any) {
    return this.bookingsService.cancel(id, req.user.id);
  }
}