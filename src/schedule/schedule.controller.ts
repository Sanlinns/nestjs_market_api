import { Body, Controller, Get, Param, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiCookieAuth, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { ScheduleService } from './schedule.service';
import { RangeQuery, UpsertShiftDto } from './schedule.dto';

@ApiTags('Schedule')
@ApiBearerAuth()
@ApiCookieAuth('access_token')
// @UseGuards(AuthGuard('jwt')) // 👉 auth မလိုချင်ရင် ဒီလိုင်းကို comment ထားနိုင်ပါတယ်
@Controller('schedule')      // => /api/schedule (globalPrefix('api') မှာထားပြီး)
export class ScheduleController {
  constructor(private readonly svc: ScheduleService) {}

  @Get()
  list(@Query() q: RangeQuery) {
    return this.svc.list({ start: q.start, end: q.end, employeeId: q.employeeId });
  }

  // create
  @Post()
  create(@Body() dto: UpsertShiftDto) {
    return this.svc.create(dto);
  }

  // update (frontend က POST /schedule/:id သုံးထားလို့ POST လုပ်ပေးထားတယ်)
  @Post(':id')
  update(@Param('id') id: string, @Body() dto: UpsertShiftDto) {
    return this.svc.update(id, dto);
  }

  // delete (frontend က POST /schedule/:id/delete သုံးထားတယ်)
  @Post(':id/delete')
  delete(@Param('id') id: string) {
    return this.svc.remove(id);
  }
}
