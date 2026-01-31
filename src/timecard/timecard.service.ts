import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { Shift, BreakSpan } from './types/shift.type';

// Utility
const toYmd = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const onBreak = (s: Shift) => s.breaks.some(b => b.end === undefined);

@Injectable()
export class TimecardService {
  // In-memory store
  private shifts: Shift[] = [];

  /** Find the active (not clocked out) shift for an employee */
  private findActiveByEmployee(employeeId: string): Shift | undefined {
    return this.shifts.find(s => s.employeeId === employeeId && !s.clockOut);
  }

  /** Get a shift by id */
  private getShiftById(id: string): Shift | undefined {
    return this.shifts.find(s => s.id === id);
  }

  clockIn(dto: { employeeId?: string; note?: string }, userId?: string): Shift {
    const employeeId = (dto.employeeId || userId || '').trim();
    if (!employeeId) throw new BadRequestException('employeeId is required');

    if (this.findActiveByEmployee(employeeId)) {
      throw new BadRequestException('Already clocked in');
    }

    const now = Date.now();
    const shift: Shift = {
      id: (global as any).crypto?.randomUUID?.() ?? String(now),
      employeeId,
      date: toYmd(new Date(now)),
      clockIn: now,
      breaks: [],
      note: dto.note || undefined,
    };
    this.shifts.unshift(shift);
    return shift;
  }

  clockOut(dto: { shiftId?: string; employeeId?: string }): Shift {
    const target =
      (dto.shiftId && this.getShiftById(dto.shiftId)) ||
      (dto.employeeId && this.findActiveByEmployee(dto.employeeId));

    if (!target) throw new NotFoundException('Active shift not found');

    const end = Date.now();
    target.clockOut = end;
    // Close any open break
    target.breaks = target.breaks.map(b => (b.end ? b : { ...b, end }));
    return target;
  }

  startBreak(dto: { shiftId?: string; employeeId?: string }): Shift {
    const target =
      (dto.shiftId && this.getShiftById(dto.shiftId)) ||
      (dto.employeeId && this.findActiveByEmployee(dto.employeeId));

    if (!target) throw new NotFoundException('Active shift not found');
    if (onBreak(target)) throw new BadRequestException('Break already started');

    target.breaks.push({ start: Date.now() });
    return target;
  }

  endBreak(dto: { shiftId?: string; employeeId?: string }): Shift {
    const target =
      (dto.shiftId && this.getShiftById(dto.shiftId)) ||
      (dto.employeeId && this.findActiveByEmployee(dto.employeeId));

    if (!target) throw new NotFoundException('Active shift not found');
    if (!onBreak(target)) throw new BadRequestException('No active break');

    const i = target.breaks.findIndex(b => !b.end);
    if (i >= 0) target.breaks[i] = { ...target.breaks[i], end: Date.now() };
    return target;
  }

  today(params: { employeeId?: string; showAll?: boolean }): Shift[] {
    const today = toYmd(new Date());
    return this.shifts.filter(s => {
      const isToday = s.date === today;
      const empOk = params.showAll ? true : (!params.employeeId || s.employeeId === params.employeeId);
      return isToday && empOk;
    });
  }

  week(params: { start: string; end: string; employeeId?: string; showAll?: boolean }): Shift[] {
    const start = new Date(params.start + 'T00:00:00');
    const end = new Date(params.end + 'T23:59:59.999');

    return this.shifts.filter(s => {
      const d = new Date(s.date + 'T00:00:00');
      const inRange = d >= start && d <= end;
      const empOk = params.showAll ? true : (!params.employeeId || s.employeeId === params.employeeId);
      return inRange && empOk;
    });
  }
}
