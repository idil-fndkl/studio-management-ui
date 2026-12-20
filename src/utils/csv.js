// Rapor tablolarını Excel'in açabileceği CSV dosyasına çevirir ve indirir.
// Türkçe Excel için ayraç ';' ve ondalık ayırıcı ',' kullanılır; BOM Türkçe karakterleri korur.

const cell = (value) => {
  // Tam sayılar (adet, tam tutar) olduğu gibi, kuruşlu tutarlar iki ondalıkla yazılır.
  const text = typeof value === 'number' ? (Number.isInteger(value) ? String(value) : value.toFixed(2).replace('.', ',')) : String(value ?? '');
  return /[;"\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
};

export function toCsv(rows) {
  return rows.map((row) => row.map(cell).join(';')).join('\r\n');
}

export function downloadCsv(fileName, rows) {
  const blob = new Blob(['\uFEFF' + toCsv(rows)], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
