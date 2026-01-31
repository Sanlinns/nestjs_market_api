import { Body, Controller, Get, Post, Query, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { TimecardService } from './timecard.service';
import { ClockInDto, ClockOutDto, StartBreakDto, EndBreakDto, TodayQuery, WeekQuery } from './dto/timecard.dto';
import { CurrentUser } from '../common/current-user.decorator';

// @UseGuards(AuthGuard('jwt')) // optional: drop if you don't want auth yet
@Controller('timecard')
export class TimecardController {
  constructor(private readonly svc: TimecardService) {}

  @Post('clock-in')
  clockIn(@Body() dto: ClockInDto, @CurrentUser('sub') userId?: string) {
    return this.svc.clockIn(dto, userId);
  }
  
  @Post('clock-out')
  clockOut(@Body() dto: ClockOutDto) {
    return this.svc.clockOut(dto);
  }

  @Post('break/start')
  startBreak(@Body() dto: StartBreakDto) {
    return this.svc.startBreak(dto);
  }

  @Post('break/end')
  endBreak(@Body() dto: EndBreakDto) {
    return this.svc.endBreak(dto);
  }

  @Get('today')
  today(@Query() q: TodayQuery) {
    return this.svc.today({
      employeeId: q.employeeId,
      showAll: q.showAll === 'true',
    });
  }

  @Get('week')
  week(@Query() q: WeekQuery) {
    return this.svc.week({
      start: q.start,
      end: q.end,
      employeeId: q.employeeId,
      showAll: q.showAll === 'true',
    });
  }
}
