export function toCSV(rows) {
  const header = ['Date', 'Type', 'Description', 'Party', 'Category', 'Status', 'Amount'];
  const esc = (v) => {
    const s = String(v ?? '');
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const lines = [
    header,
    ...rows.map((t) => [
      t.date,
      t.type,
      t.description,
      t.party,
      t.category,
      t.status,
      Number(t.amount).toFixed(2),
    ]),
  ];
  return '\uFEFF' + lines.map((r) => r.map(esc).join(',')).join('\n');
}

export function downloadFile(name, content, mime = 'text/csv;charset=utf-8') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
