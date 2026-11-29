import { summaryRepository } from '../repositories/summary.repository';

// Rounds to 2 decimal places (avoids values like 10.300000000000001)
const round = (value: number) => Math.round(value * 100) / 100;

export const summaryService = {
  monthly(userId: number, month: string) {
    const byCategory = summaryRepository.totalsByCategory(userId, month);
    const total = byCategory.reduce((sum, item) => sum + item.total, 0);
    const count = byCategory.reduce((sum, item) => sum + item.count, 0);

    return { month, total: round(total), count, byCategory };
  },

  yearly(userId: number, year: number) {
    const rows = summaryRepository.totalsByMonth(userId, year);

    // Always return 12 months, using 0 for months without expenses (easier for charts)
    const byMonth = Array.from({ length: 12 }, (_, index) => {
      const month = `${year}-${String(index + 1).padStart(2, '0')}`;
      const row = rows.find((item) => item.month === month);
      return { month, total: row ? round(row.total) : 0 };
    });

    const total = byMonth.reduce((sum, item) => sum + item.total, 0);
    return { year, total: round(total), byMonth };
  },
};
