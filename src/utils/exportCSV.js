export function exportBOMToCSV(projectInfo, bom) {
  if (!bom || bom.length === 0) {
    throw new Error('BOM vazio');
  }

  const headers = [
    'Qtd',
    'Descricao',
    'Fabricante',
    'Modelo',
    'PartNumber',
    'PrecoUnitario',
    'Total'
  ];

  const rows = bom.map((item) => {
    const total = item.price * item.quantity;
    return [
      item.quantity,
      item.name,
      item.manufacturer,
      item.type,
      item.partNumber,
      formatCurrency(item.price),
      formatCurrency(total)
    ];
  });

  const csvContent = [headers, ...rows]
    .map((row) => row.map(escapeCsvValue).join(';'))
    .join('\n');

  const fileName = `${projectInfo.name.replace(/\s+/g, '-')}_BOM_${new Date()
    .toISOString()
    .split('T')[0]}.csv`;
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);

  return fileName;
}

function escapeCsvValue(value) {
  if (value === null || value === undefined) return '';
  const strValue = String(value);
  if (strValue.includes('"') || strValue.includes(';') || strValue.includes('\n')) {
    return `"${strValue.replace(/"/g, '""')}"`;
  }
  return strValue;
}

function formatCurrency(value) {
  return Number(value || 0).toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}
