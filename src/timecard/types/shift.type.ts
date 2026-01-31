export type BreakSpan = { start: number; end?: number };

export type Shift = {
  id: string;
  employeeId: string;
  date: string;         // YYYY-MM-DD
  clockIn: number;      // epoch ms
  clockOut?: number;
  breaks: BreakSpan[];
  note?: string;
};
