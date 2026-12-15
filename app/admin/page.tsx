'use client';
import {apiFetch,sitePath} from '../../lib/client-api';

import {useEffect, useRef, useState, type FormEvent} from 'react';
import {BookHeart, Download, FileText, Gift, Heart, LockKeyhole, LogOut, RefreshCw, Search, Trash2, Users} from 'lucide-react';
import Raffle from '../../components/wedding/Raffle';
import type {ParticipationRecord, RecordKind, WishRecord} from '../../lib/admin-records';
import './admin.css';

type Section = RecordKind | 'raffle';
type Deletion = {kind: RecordKind; id: string; name: string};
const filenames = {responses: 'tham-gia.csv', wishes: 'loi-chuc.csv'};
const dateFormat = new Intl.DateTimeFormat('vi-VN', {dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Ho_Chi_Minh'});
function dateLabel(value: string) {const date = new Date(value); return Number.isNaN(date.getTime()) ? value : dateFormat.format(date);}
function errorMessage(error: unknown) {return error instanceof Error ? error.message : 'Kết nối gián đoạn. Bạn thử lại nhé.';}
async function responseError(response: Response) {
  const body = await response.json().catch(() => null) as {error?: string} | null;
  return new Error(body?.error || 'Chưa thực hiện được. Bạn thử lại nhé.');
}

export default function Admin() {
  const [draftToken, setDraftToken] = useState(''), [token, setToken] = useState('');
  const [rows, setRows] = useState<ParticipationRecord[]>([]), [wishes, setWishes] = useState<WishRecord[]>([]);
  const [section, setSection] = useState<Section>('responses'), [search, setSearch] = useState('');
  const [busy, setBusy] = useState<'load' | 'download' | 'delete' | ''>(''), [status, setStatus] = useState('');
  const [deletion, setDeletion] = useState<Deletion | null>(null), [deleteError, setDeleteError] = useState('');
  const dialogRef = useRef<HTMLDialogElement>(null), cancelRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<HTMLButtonElement | null>(null);
  const isConfirming = deletion !== null;

  useEffect(() => {
    if (!isConfirming || !dialogRef.current) return;
    const dialog = dialogRef.current;
    dialog.showModal();
    cancelRef.current?.focus();
    return () => {if (dialog.open) dialog.close(); if (openerRef.current?.isConnected) openerRef.current.focus();};
  }, [isConfirming]);

  function clearSession() {setToken(''); setDraftToken(''); setRows([]); setWishes([]); setSearch(''); setSection('responses');}
  async function load(secret: string, signingIn = false) {
    if (busy) return;
    setBusy('load'); setStatus('Đang mở những trang lưu giữ…');
    try {
      const headers = {Authorization: 'Bearer ' + secret};
      const [r, w] = await Promise.all([
        apiFetch('/api/admin?kind=responses', {headers, cache: 'no-store'}),
        apiFetch('/api/admin?kind=wishes', {headers, cache: 'no-store'}),
      ]);
      if (r.status === 401 || w.status === 401) clearSession();
      if (!r.ok) throw await responseError(r);
      if (!w.ok) throw await responseError(w);
      const [nextRows, nextWishes] = await Promise.all([r.json(), w.json()]);
      setRows(nextRows as ParticipationRecord[]); setWishes(nextWishes as WishRecord[]);
      setToken(secret); setDraftToken('');
      setStatus(signingIn ? 'Đã mở sổ tay. Những phản hồi đã gửi đều được lưu tại đây.' : 'Đã cập nhật danh sách mới nhất.');
    } catch (error) {setStatus(errorMessage(error));} finally {setBusy('');}
  }
  function login(event: FormEvent<HTMLFormElement>) {event.preventDefault(); void load(draftToken, true);}
  async function download(kind: RecordKind) {
    if (busy) return;
    setBusy('download'); setStatus('Đang chuẩn bị ' + filenames[kind] + '…');
    try {
      const response = await apiFetch(`/api/admin?kind=${kind}&format=csv`, {headers: {Authorization: 'Bearer ' + token}, cache: 'no-store'});
      if (!response.ok) {if (response.status === 401) clearSession(); throw await responseError(response);}
      const url = URL.createObjectURL(await response.blob());
      const link = document.createElement('a'); link.href = url; link.download = filenames[kind];
      document.body.appendChild(link); link.click(); link.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
      setStatus('Đã tạo ' + filenames[kind] + ' để tải xuống, gồm toàn bộ dữ liệu hiện tại.');
    } catch (error) {setStatus(errorMessage(error));} finally {setBusy('');}
  }
  function askDelete(item: Deletion, button: HTMLButtonElement) {openerRef.current = button; setDeleteError(''); setDeletion(item);}
  async function remove() {
    if (!deletion || busy) return;
    setBusy('delete'); setDeleteError('');
    try {
      const response = await apiFetch('/api/admin', {method: 'DELETE', headers: {Authorization: 'Bearer ' + token, 'Content-Type': 'application/json'}, body: JSON.stringify({kind: deletion.kind, id: deletion.id})});
      if (!response.ok) throw await responseError(response);
      if (deletion.kind === 'responses') setRows(current => current.filter(row => row.id !== deletion.id));
      else setWishes(current => current.filter(wish => wish.id !== deletion.id));
      setStatus(`Đã xóa ${deletion.kind === 'responses' ? 'phản hồi tham gia' : 'lời chúc'} của ${deletion.name}.`);
      setDeletion(null);
    } catch (error) {setDeleteError(errorMessage(error));} finally {setBusy('');}
  }
  const query = search.trim().toLocaleLowerCase('vi');
  const matchingRows = rows.filter(row => [row.name, row.contact, row.note].some(value => value.toLocaleLowerCase('vi').includes(query)));
  const matchingWishes = wishes.filter(wish => [wish.name, wish.message].some(value => value.toLocaleLowerCase('vi').includes(query)));
  const guests = rows.filter(row => row.attendance === 'yes').reduce((total, row) => total + row.guests, 0);

  return <main className="records-admin">
    <div className="records-topline"><a href={sitePath('/')} className="brand">Lời Hẹn</a><span><LockKeyhole size={14} aria-hidden="true"/> Góc riêng của hai bạn</span></div>
    <div className="records-intro"><span className="eyebrow">NHỮNG ĐIỀU MUỐN GIỮ LẠI</span><h1>Sổ tay của Tiến <em>&</em> Hân</h1><p>Lưu từng lời hẹn, giữ từng lời thương.</p></div>
    {!token ? <form onSubmit={login} className="paper-form records-login">
      <span className="records-login-icon" aria-hidden="true"><BookHeart size={30} strokeWidth={1.3}/></span><h2>Mở sổ tay riêng</h2><p>Danh sách tham gia và toàn bộ lời chúc ở một nơi, để hai bạn xem lại bất cứ lúc nào.</p>
      <label>Mã quản trị<input type="password" value={draftToken} onChange={event => setDraftToken(event.target.value)} required autoComplete="current-password" disabled={!!busy}/></label>
      <button className="button" disabled={!!busy}>{busy === 'load' ? 'Đang mở…' : 'Mở sổ tay'}</button>
    </form> : <>
      <div className="records-session"><p><span className="records-saved-mark" aria-hidden="true">♡</span> Dữ liệu được lưu tự động khi khách gửi biểu mẫu.</p><div><button className="records-secondary" onClick={() => void load(token)} disabled={!!busy}><RefreshCw size={16} aria-hidden="true"/> Làm mới</button><button className="records-secondary" onClick={() => {clearSession(); setStatus('Đã đóng sổ tay.');}} disabled={!!busy}><LogOut size={16} aria-hidden="true"/> Đăng xuất</button></div></div>
      <div className="records-stats"><div><Users size={22} strokeWidth={1.4} aria-hidden="true"/><strong>{rows.length}</strong><span>phản hồi tham gia</span></div><div><Heart size={22} strokeWidth={1.4} aria-hidden="true"/><strong>{guests}</strong><span>khách sẽ đến</span></div><div><BookHeart size={22} strokeWidth={1.4} aria-hidden="true"/><strong>{wishes.length}</strong><span>lời chúc được lưu</span></div></div>
      <div className="records-sections" aria-label="Chọn sổ lưu giữ">{([['responses', 'Tham gia', Users], ['wishes', 'Lời chúc', Heart], ['raffle', 'Bốc thăm', Gift]] as const).map(([key, label, Icon]) => <button key={key} aria-pressed={section === key} disabled={!!busy} onClick={() => {setSection(key); setSearch(''); setStatus('');}}><Icon size={17} aria-hidden="true"/>{label}</button>)}</div>
      {section === 'raffle' ? <Raffle token={token} attendees={rows.filter(row => row.attendance === 'yes').map(row => row.name)}/> : <section className="records-panel" aria-label={section === 'responses' ? 'Sổ tham gia' : 'Sổ lời chúc'}>
        <div className="records-filebar"><div className="records-file-title"><span className="records-file-icon" aria-hidden="true"><FileText size={25} strokeWidth={1.4}/></span><div><h2>{section === 'responses' ? 'Sổ tham gia' : 'Sổ lời chúc'}</h2><span>{filenames[section]}</span></div></div><button className="button" onClick={() => void download(section)} disabled={!!busy}><Download size={17} aria-hidden="true"/>{busy === 'download' ? 'Đang tạo file…' : 'Tải ' + filenames[section]}</button></div>
        <p className="records-file-note">File tải về là bản lưu tại thời điểm tải, mở được bằng Excel hoặc Google Sheets. Sửa hay xóa nội dung trong file trên máy không thay đổi dữ liệu website.</p>
        <div className="records-toolbar"><label className="records-search"><Search size={17} aria-hidden="true"/><input type="search" value={search} onChange={event => setSearch(event.target.value)} aria-label={section === 'responses' ? 'Tìm trong danh sách tham gia' : 'Tìm trong lời chúc'} placeholder={section === 'responses' ? 'Tìm tên, liên hệ hoặc ghi chú…' : 'Tìm tên hoặc nội dung lời chúc…'}/></label><span>{section === 'responses' ? matchingRows.length : matchingWishes.length} / {section === 'responses' ? rows.length : wishes.length} mục</span></div>
        <p className="records-timezone">Thời gian hiển thị theo giờ Việt Nam (UTC+7). File CSV ghi thời gian UTC.</p>
        {section === 'responses' ? matchingRows.length ? <div className="records-table-scroll" tabIndex={0} role="region" aria-label="Danh sách tham gia, có thể cuộn ngang"><table className="records-table"><thead><tr>{['Khách mời', 'Liên hệ', 'Tham dự', 'Số người', 'Ghi chú', 'Ngày gửi', 'Quản lý'].map(label => <th scope="col" key={label}>{label}</th>)}</tr></thead><tbody>{matchingRows.map(row => <tr key={row.id}><th scope="row">{row.name}</th><td>{row.contact}</td><td><span className={'records-attendance ' + (row.attendance === 'yes' ? 'is-yes' : 'is-no')}>{row.attendance === 'yes' ? 'Sẽ đến' : 'Vắng mặt'}</span></td><td>{row.guests}</td><td className="records-note">{row.note || '—'}</td><td className="records-date"><time dateTime={row.createdAt}>{dateLabel(row.createdAt)}</time></td><td><button className="records-delete" disabled={!!busy} aria-label={'Xóa phản hồi của ' + row.name} onClick={event => askDelete({kind: 'responses', id: row.id, name: row.name}, event.currentTarget)}><Trash2 size={15} aria-hidden="true"/> Xóa</button></td></tr>)}</tbody></table></div> : <div className="records-empty"><Users size={30} strokeWidth={1.2} aria-hidden="true"/><h3>{query ? 'Chưa tìm thấy khách phù hợp' : 'Chờ những lời hẹn đầu tiên'}</h3><p>{query ? 'Thử một tên hoặc từ khóa khác nhé.' : 'Khách gửi xác nhận tham dự sẽ được lưu và xuất hiện ở đây.'}</p></div> : matchingWishes.length ? <div className="records-wishes">{matchingWishes.map(wish => <article key={wish.id} className="records-wish"><div className="records-wish-top"><span className="records-wish-heart" aria-hidden="true">♡</span><div><h3>Từ {wish.name}</h3><time dateTime={wish.createdAt}>{dateLabel(wish.createdAt)}</time></div></div><p>{wish.message}</p><a className="records-delete" href={sitePath('/#wishes')}>Sửa / xóa bằng Google</a></article>)}</div> : <div className="records-empty"><Heart size={30} strokeWidth={1.2} aria-hidden="true"/><h3>{query ? 'Chưa tìm thấy lời chúc phù hợp' : 'Trang thư còn để ngỏ'}</h3><p>{query ? 'Thử một tên hoặc từ khóa khác nhé.' : 'Mỗi lời chúc khách gửi sẽ được lưu ở đây để hai bạn xem lại.'}</p></div>}
      </section>}
    </>}
    <p className="records-status" role="status" aria-live="polite">{status}</p>
    <dialog className="records-confirm" ref={dialogRef} aria-labelledby="records-delete-title" aria-describedby="records-delete-description" onCancel={event => {event.preventDefault(); if (busy !== 'delete') setDeletion(null);}}>
      {deletion && <><span className="records-confirm-icon" aria-hidden="true"><Trash2 size={28} strokeWidth={1.3}/></span><h2 id="records-delete-title">Xóa {deletion.kind === 'responses' ? 'phản hồi tham gia' : 'lời chúc'}?</h2><p id="records-delete-description">Bạn đang xóa mục của <strong>{deletion.name}</strong> khỏi website. Thao tác này không thể hoàn tác. File đã tải về trước đó vẫn giữ bản sao.</p><div className="records-confirm-actions"><button ref={cancelRef} className="records-secondary" disabled={!!busy} onClick={() => setDeletion(null)}>Giữ lại</button><button className="button records-danger" disabled={!!busy} onClick={() => void remove()}>{busy === 'delete' ? 'Đang xóa…' : 'Xóa vĩnh viễn'}</button></div>{deleteError && <p className="records-confirm-error" role="alert">{deleteError}</p>}</>}
    </dialog>
  </main>;
}
