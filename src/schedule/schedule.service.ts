import { Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { ScheduleShift } from './schedule.types';
import { UpsertShiftDto } from './schedule.dto';

function toYmd(iso: string): string {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

@Injectable()
export class ScheduleService {
  // ❗ demo data store (memory). Replace with DB (Prisma/TypeORM) later.
  private shifts: ScheduleShift[] = [];

  async list(opts: { start: string; end: string; employeeId?: string }) {
    const { start, end, employeeId } = opts;
    return this.shifts.filter((s) => {
      const d = s.date;
      const inRange = d >= start && d <= end;
      const byEmp = employeeId ? s.employeeId === employeeId : true;
      return inRange && byEmp;
    });
  }

  async create(dto: UpsertShiftDto) {
    const id = randomUUID();
    const shift: ScheduleShift = {
      id,
      employeeId: dto.employeeId,
      date: toYmd(dto.startAt),
      startAt: dto.startAt,
      endAt: dto.endAt,
      note: dto.note,
    };
    this.shifts.push(shift);
    return shift;
  }

  async update(id: string, dto: UpsertShiftDto) {
    const idx = this.shifts.findIndex((s) => s.id === id);
    if (idx < 0) throw new NotFoundException('Shift not found');
    const updated: ScheduleShift = {
      ...this.shifts[idx],
      employeeId: dto.employeeId,
      date: toYmd(dto.startAt),
      startAt: dto.startAt,
      endAt: dto.endAt,
      note: dto.note,
    };
    this.shifts[idx] = updated;
    return updated;
  }

  async remove(id: string) {
    const idx = this.shifts.findIndex((s) => s.id === id);
    if (idx < 0) throw new NotFoundException('Shift not found');
    this.shifts.splice(idx, 1);
    return { ok: true };
  }
}
