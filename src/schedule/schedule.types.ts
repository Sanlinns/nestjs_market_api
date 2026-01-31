export interface ScheduleShift {
  id: string;
  employeeId: string;
  date: string;    // YYYY-MM-DD (derived from startAt)
  startAt: string; // ISO
  endAt: string;   // ISO
  note?: string;
}
