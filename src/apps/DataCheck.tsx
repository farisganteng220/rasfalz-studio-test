/**
 * Halaman diagnosa /cek.
 * Menampilkan nilai env yang tertanam saat build dan hasil baca tiap tabel
 * Supabase, supaya penyebab "data bot tidak muncul" terlihat jelas.
 */
import React, { useEffect, useState } from 'react';

const RAW_URL = ((import.meta.env.VITE_SUPABASE_URL as string | undefined) || '').trim();
const RAW_KEY = ((import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined) || '').trim();
const API_BASE = (
  (import.meta.env.VITE_CONTENT_API as string | undefined) ||
  (import.meta.env.VITE_NOTIFICATIONS_API as string | undefined) ||
  ''
).trim();

const URL_BASE = RAW_URL.replace(/\/+$/, '');

const TABLES = ['articles', 'products', 'projects', 'music', 'notifications'];

interface TableResult {
  table: string;
  status: number | string;
  count: number | null;
  error: string;
  sample: string;
}

const keyShape = () => {
  if (!RAW_KEY) return 'kosong';
  const prefix = RAW_KEY.slice(0, 10);
  const kind = RAW_KEY.startsWith('sb_publishable')
    ? 'publishable/anon (benar)'
    : RAW_KEY.startsWith('sb_secret')
      ? 'SECRET (salah, jangan dipakai di website)'
      : RAW_KEY.startsWith('eyJ')
        ? 'JWT (boleh, pastikan role anon)'
        : 'tidak dikenal';
  return `${prefix}... (panjang ${RAW_KEY.length}) — ${kind}`;
};

const boxStyle: React.CSSProperties = {
  border: '1px solid #d4d4d8',
  borderRadius: 8,
  padding: '10px 12px',
  marginBottom: 10,
  background: '#fff',
  fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
  fontSize: 13,
  whiteSpace: 'pre-wrap',
  wordBreak: 'break-all',
};

export const DataCheck: React.FC = () => {
  const [results, setResults] = useState<TableResult[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const run = async () => {
      if (!URL_BASE || !RAW_KEY) {
        setResults([]);
        setLoading(false);
        return;
      }

      const headers = { apikey: RAW_KEY, Authorization: `Bearer ${RAW_KEY}` };
      const next: TableResult[] = [];

      for (const table of TABLES) {
        try {
          const response = await fetch(
            `${URL_BASE}/rest/v1/${table}?select=*&order=created_at.desc`,
            { headers, cache: 'no-store' }
          );
          const text = await response.text();
          let rows: unknown = null;
          try {
            rows = JSON.parse(text);
          } catch {
            rows = null;
          }
          const list = Array.isArray(rows) ? rows : [];
          next.push({
            table,
            status: response.status,
            count: Array.isArray(rows) ? list.length : null,
            error: response.ok ? '' : text.slice(0, 300),
            sample:
              list[0] && typeof list[0] === 'object'
                ? Object.keys(list[0] as Record<string, unknown>).join(', ')
                : '',
          });
        } catch (error) {
          next.push({
            table,
            status: 'JARINGAN GAGAL',
            count: null,
            error: error instanceof Error ? error.message : String(error),
            sample: '',
          });
        }
      }

      setResults(next);
      setLoading(false);
    };

    void run();
  }, []);

  let host = '(tidak bisa dibaca)';
  try {
    host = URL_BASE ? new URL(URL_BASE).host : '(kosong)';
  } catch {
    host = `(URL tidak valid: ${URL_BASE})`;
  }

  return (
    <div style={{ minHeight: '100vh', background: '#f4f4f6', padding: 16, color: '#121312' }}>
      <h1 style={{ fontSize: 18, marginBottom: 4 }}>Cek Data Supabase</h1>
      <p style={{ fontSize: 13, marginBottom: 14, color: '#52525b' }}>
        Halaman ini membaca langsung dari Supabase memakai kunci yang tertanam saat build.
      </p>

      <div style={boxStyle}>
        <strong>VITE_SUPABASE_URL</strong>
        {'\n'}tertanam: {URL_BASE ? 'ya' : 'TIDAK'}
        {'\n'}host: {host}
        {'\n'}
        {'\n'}
        <strong>VITE_SUPABASE_ANON_KEY</strong>
        {'\n'}tertanam: {RAW_KEY ? 'ya' : 'TIDAK'}
        {'\n'}isi: {keyShape()}
        {'\n'}
        {'\n'}
        <strong>VITE_CONTENT_API</strong>
        {'\n'}isi: {API_BASE || '(kosong, jadi data hanya dari Supabase)'}
      </div>

      {loading && <div style={boxStyle}>Membaca tabel...</div>}

      {!loading && !URL_BASE && (
        <div style={{ ...boxStyle, borderColor: '#dc2626', background: '#fef2f2' }}>
          Env Supabase kosong di build website. Isi VITE_SUPABASE_URL dan
          VITE_SUPABASE_ANON_KEY di Vercel (Environment: Production), lalu Redeploy.
        </div>
      )}

      {!loading &&
        results.map((item) => {
          const ok = item.status === 200;
          return (
            <div
              key={item.table}
              style={{
                ...boxStyle,
                borderColor: ok ? '#16a34a' : '#dc2626',
                background: ok ? '#f0fdf4' : '#fef2f2',
              }}
            >
              <strong>{item.table}</strong> — status {item.status}
              {item.count !== null && ` — ${item.count} baris`}
              {ok && item.count === 0 && '\nTabel bisa dibaca, tapi masih kosong.'}
              {item.sample && `\nkolom: ${item.sample}`}
              {item.error && `\nerror: ${item.error}`}
            </div>
          );
        })}

      <p style={{ fontSize: 12, color: '#52525b' }}>
        Arti status: 200 = bisa dibaca. 401 = kunci salah. 403 = izin/kunci salah. 404 =
        tabel belum ada. JARINGAN GAGAL = URL salah atau diblokir.
      </p>
    </div>
  );
};

export default DataCheck;
