import { ApiProperty } from '@nestjs/swagger';
import { IsISO8601, IsOptional, IsString, IsUUID } from 'class-validator';

export class UpsertShiftDto {
  @ApiProperty({ example: '1001' })
  @IsString()
  employeeId!: string;

  @ApiProperty({ example: '2025-10-26T09:00:00.000Z' })
  @IsISO8601()
  startAt!: string;

  @ApiProperty({ example: '2025-10-26T17:00:00.000Z' })
  @IsISO8601()
  endAt!: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  note?: string;
}

export class UpdateShiftDto extends UpsertShiftDto {
  @ApiProperty({ example: '6c2f3f9e-9b6b-4a6a-94a0-8d3b1b9aa111' })
  @IsUUID()
  id!: string;
}

export class RangeQuery {
  @ApiProperty({ example: '2025-10-20' })
  @IsString()
  start!: string; // YYYY-MM-DD

  @ApiProperty({ example: '2025-10-26' })
  @IsString()
  end!: string;   // YYYY-MM-DD

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  employeeId?: string;
}
