import * as XLSX from 'xlsx';
import { WaterRecord } from './types';

export function exportToExcel(records: WaterRecord[]) {
  // Create a worksheet
  const ws = XLSX.utils.json_to_sheet(records);

  // Create a workbook
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "WaterConsumption");

  // Generate filename with date
  const date = new Date().toISOString().split('T')[0];
  const filename = `WaterLog_${date}.xlsx`;

  // Save file
  XLSX.writeFile(wb, filename);
}
