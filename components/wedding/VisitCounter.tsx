'use client';
import {useEffect, useState} from 'react';
import {Eye} from 'lucide-react';
import {apiFetch} from '../../lib/client-api';
import {formatCount, HEARTBEAT_MS, type VisitStats} from '../../lib/visits';
import {useLanguage} from './Language';

const TAB_KEY = 'tien-han-wedding-visit-tab-v1';

function tabId(): string {
  try {
    const saved = sessionStorage.getItem(TAB_KEY);
    if (saved && /^[a-f0-9]{64}$/.test(saved)) return saved;
  } catch {/* storage blocked: fall through to a per-load id */}
  const id = Array.from(crypto.getRandomValues(new Uint8Array(32)), b => b.toString(16).padStart(2, '0')).join('');
  try {sessionStorage.setItem(TAB_KEY, id);} catch {/* ignore */}
  return id;
}

/** Footer counter: total visits (one per browser tab session) and people viewing right now. */
export default function VisitCounter() {
  const {locale, t} = useLanguage();
  const [stats, setStats] = useState<VisitStats | null>(null);
  useEffect(() => {
    let alive = true;
    let counted = false;
    try {counted = sessionStorage.getItem(TAB_KEY + ':counted') === '1';} catch {/* ignore */}
    const sid = tabId();
    const ping = async () => {
      if (document.visibilityState !== 'visible') return;
      try {
        const r = await apiFetch('/api/visits', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({sid, first: !counted})});
        if (!r.ok) return;
        const next = await r.json() as VisitStats;
        if (!counted) {counted = true; try {sessionStorage.setItem(TAB_KEY + ':counted', '1');} catch {/* ignore */}}
        if (alive) setStats(next);
      } catch {/* counter is decorative; never disturb the page */}
    };
    void ping();
    const timer = window.setInterval(ping, HEARTBEAT_MS);
    const onVisible = () => {if (document.visibilityState === 'visible') void ping();};
    document.addEventListener('visibilitychange', onVisible);
    return () => {alive = false; window.clearInterval(timer); document.removeEventListener('visibilitychange', onVisible);};
  }, []);
  if (!stats) return null;
  return (
    <div className="visit-counter" aria-live="off">
      <span><Eye size={14} aria-hidden="true"/> {formatCount(stats.total, locale)} {t('lượt ghé thăm')}</span>
      <span className="visit-online"><i aria-hidden="true"/> {formatCount(stats.online, locale)} {t('người đang xem')}</span>
    </div>
  );
}
