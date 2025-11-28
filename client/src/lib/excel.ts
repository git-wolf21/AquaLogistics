import * as XLSX from 'xlsx';
import { WaterRecord } from './types';

export function exportToExcel(records: WaterRecord[]) {
  // Create a worksheet with Spanish headers
  const dataForExport = records.map(record => ({
    "ID de Medidor": record.userId,
    "Nombre de Usuario": record.userName,
    "Consumo (m³)": record.amount,
    "Fecha y Hora": record.timestamp
  }));

  const ws = XLSX.utils.json_to_sheet(dataForExport);

  // Create a workbook
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "ConsumoAgua");

  // Generate filename with date
  const date = new Date().toISOString().split('T')[0];
  const filename = `RegistroAgua_${date}.xlsx`;

  // Save file
  XLSX.writeFile(wb, filename);
}
