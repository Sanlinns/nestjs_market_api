import { IsBooleanString, IsISO8601, IsNumberString, IsOptional, IsString, IsUUID, ValidateIf } from 'class-validator';

export class ClockInDto {
  // Either you pass employeeId explicitly OR use JWT's sub (we'll fallback to userId)
  @IsOptional()
  @IsString()
  employeeId?: string;

  @IsOptional()
  @IsString()
  note?: string;
}

export class ClockOutDto {
  // If not provided, service will resolve from active context or JWT
  @IsOptional()
  @IsString()
  shiftId?: string;

  @IsOptional()
  @IsString()
  employeeId?: string;
}

export class StartBreakDto {
  @IsOptional()
  @IsString()
  shiftId?: string;

  @IsOptional()
  @IsString()
  employeeId?: string;
}

export class EndBreakDto {
  @IsOptional()
  @IsString()
  shiftId?: string;

  @IsOptional()
  @IsString()
  employeeId?: string;
}

export class TodayQuery {
  @IsOptional()
  @IsString()
  employeeId?: string;

  @IsOptional()
  @IsBooleanString()
  showAll?: string; // "true"/"false"
}

export class WeekQuery {
  @IsISO8601()
  start!: string; // YYYY-MM-DD

  @IsISO8601()
  end!: string;   // YYYY-MM-DD

  @IsOptional()
  @IsString()
  employeeId?: string;

  @IsOptional()
  @IsBooleanString()
  showAll?: string;
}
