import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { CourtsService } from './courts.service';

@Controller('courts')
export class CourtsController {
  constructor(private courtsService: CourtsService) {}

  // Ai cũng xem được danh sách sân
  @Get()
  findAll(
    @Query('page') page = 1,
    @Query('limit') limit = 10,
    @Query('name') name?: string,
    @Query('location') location?: string,
  ) {
    return this.courtsService.findAll(+page, +limit, name, location);
  }

  // Xem chi tiết sân
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.courtsService.findOne(id);
  }

  // Chỉ admin mới tạo được sân
  @Post()
  @UseGuards(AuthGuard('jwt'))
  create(@Body() body: any, @Request() req: any) {
    if (req.user.role !== 'admin') {
      return { message: 'Bạn không có quyền thực hiện hành động này' };
    }
    return this.courtsService.create(body);
  }

  // Chỉ admin mới sửa được
  @Patch(':id')
  @UseGuards(AuthGuard('jwt'))
  update(@Param('id') id: string, @Body() body: any, @Request() req: any) {
    if (req.user.role !== 'admin') {
      return { message: 'Bạn không có quyền thực hiện hành động này' };
    }
    return this.courtsService.update(id, body);
  }

  // Chỉ admin mới xóa được
  @Delete(':id')
  @UseGuards(AuthGuard('jwt'))
  remove(@Param('id') id: string, @Request() req: any) {
    if (req.user.role !== 'admin') {
      return { message: 'Bạn không có quyền thực hiện hành động này' };
    }
    return this.courtsService.remove(id);
  }
}