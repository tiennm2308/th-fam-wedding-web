export type RecordKind = 'responses' | 'wishes';
export type ParticipationRecord = {
  id: string; name: string; contact: string; attendance: string;
  guests: number; note: string; createdAt: string;
};
export type WishRecord = {id: string; name: string; message: string; createdAt: string};

export function isRecordKind(value: unknown): value is RecordKind {
  return value === 'responses' || value === 'wishes';
}

export function csvCell(value: unknown): string {
  let text = String(value ?? '');
  // Spreadsheet apps may ignore initial whitespace/control characters before a formula.
  if (/^[\s\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff]*[=+\-@]/u.test(text)) text = "'" + text;
  return '"' + text.replace(/"/g, '""') + '"';
}

export function recordsCsv(kind: RecordKind, records: (ParticipationRecord | WishRecord)[]): string {
  const rows: unknown[][] = kind === 'responses'
    ? [
      ['Mã', 'Họ và tên', 'Liên hệ', 'Tham dự', 'Số người', 'Ghi chú', 'Ngày gửi (UTC)'],
      ...(records as ParticipationRecord[]).map(row => [row.id, row.name, row.contact, row.attendance === 'yes' ? 'Có' : 'Không', row.guests, row.note, row.createdAt]),
    ]
    : [
      ['Mã', 'Người gửi', 'Lời chúc', 'Ngày gửi (UTC)'],
      ...(records as WishRecord[]).map(row => [row.id, row.name, row.message, row.createdAt]),
    ];
  return '\uFEFF' + rows.map(row => row.map(csvCell).join(',')).join('\r\n') + '\r\n';
}
