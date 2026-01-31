import { Module } from '@nestjs/common';
import { TimecardController } from './timecard.controller';
import { TimecardService } from './timecard.service';

@Module({
  controllers: [TimecardController],
  providers: [TimecardService],
  exports: [TimecardService],
})
export class TimecardModule {}
