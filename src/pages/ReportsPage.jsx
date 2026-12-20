// Haftalık ve aylık tahsilatı bekleyen aidatlardan ayrı gösterir; raporu Excel (CSV) olarak indirir.
import { useCallback, useState } from 'react';
import { dateLabel, money, periodLabel, studioDate } from '../api.js';
import { getCollectionSummary, getMonthlyCollections, getPendingDues } from '../services/report.service.js';
import useResource from '../hooks/useResource.js';
import { PageHeading, Resource } from '../components/Feedback.jsx';
import Icon from '../components/Icon.jsx';
import { downloadCsv } from '../utils/csv.js';

function ReportCard({ label, value, caption, tone }) {
  return (
    <div className={`stat-card report-card ${tone}`}>
      <div>
        <span className="stat-label">{label}</span>
        <strong className="stat-value">{value}</strong>
        <span className="stat-caption">{caption}</span>
      </div>
    </div>
  );
}

export default function ReportsPage() {
  const [date, setDate] = useState(studioDate());
  const [months, setMonths] = useState(6);
  const loadSummary = useCallback((options) => getCollectionSummary(date, options), [date]);
  const loadMonthly = useCallback((options) => getMonthlyCollections({ date, months }, options), [date, months]);
  const summary = useResource(loadSummary);
  const monthly = useResource(loadMonthly);
  const pending = useResource(getPendingDues);
  const reloadAll = () => { summary.reload(); monthly.reload(); pending.reload(); };

  // Ekranda yüklenmiş rapor verisi CSV'ye yazılır; yeni bir API isteği gönderilmez.
  function exportCsv() {
    const rows = [['Studio Management · Tahsilat raporu'], ['Rapor günü', date], []];
    if (summary.data) {
      const s = summary.data;
      rows.push(['Özet', 'Başlangıç', 'Bitiş', 'Tutar (TRY)', 'Kayıt sayısı']);
      rows.push(['Haftalık tahsilat', s.week.start, s.week.end, s.week.collected, s.week.paidCount]);
      rows.push(['Aylık tahsilat', s.month.start, s.month.end, s.month.collected, s.month.paidCount]);
      rows.push([`Bekleyen (${s.month.period})`, '', '', s.month.pending, s.month.pendingCount]);
      rows.push(['Toplam bekleyen', '', '', s.totalPending, s.totalPendingCount], []);
    }
    if (monthly.data) {
      rows.push(['Ay', 'Tahsilat (TRY)', 'Ödenen kayıt', 'Bekleyen (TRY)', 'Bekleyen kayıt']);
      monthly.data.forEach((m) => rows.push([m.period, m.collected, m.paidCount, m.pending, m.pendingCount]));
      rows.push([]);
    }
    if (pending.data) {
      rows.push(['Bekleyen aidatlar'], ['Üye no', 'Üye', 'Dönem', 'Tutar (TRY)']);
      pending.data.forEach((d) => rows.push([d.memberId, d.memberName, d.period, d.amount]));
    }
    downloadCsv(`tahsilat-raporu-${date}.csv`, rows);
  }

  const ready = summary.data && monthly.data && pending.data;
  return (
    <>
      <PageHeading title="Raporlar" description="Tahsilat (ödenmiş aidatlar) ile bekleyen aidatlar ayrı hesaplanır. Tutarlar API'de gerçek kayıtlardan bulunur.">
        <button className="button secondary" onClick={reloadAll}>
          <Icon name="refresh" size={17} />
          Yenile
        </button>
        <button className="button primary" onClick={exportCsv} disabled={!ready}>
          <Icon name="download" size={18} />
          Excel'e aktar (CSV)
        </button>
      </PageHeading>
      <section className="panel filter-panel">
        <label className="field">
          <span>Rapor günü</span>
          <input type="date" value={date} required onChange={(e) => e.target.value && setDate(e.target.value)} />
        </label>
        <label className="field">
          <span>Aylık tablo</span>
          <select value={months} onChange={(e) => setMonths(Number(e.target.value))}>
            {[3, 6, 12].map((n) => <option key={n} value={n}>Son {n} ay</option>)}
          </select>
        </label>
        <button className="button secondary" onClick={() => setDate(studioDate())}>Bugün</button>
      </section>
      <Resource resource={summary}>
        {(s) => (
          <div className="stats-grid report-grid">
            <ReportCard tone="green" label="Bu hafta tahsilat" value={money(s.week.collected)}
              caption={`${dateLabel(s.week.start)} – ${dateLabel(s.week.end)} · ${s.week.paidCount} ödeme`} />
            <ReportCard tone="purple" label="Bu ay tahsilat" value={money(s.month.collected)}
              caption={`${periodLabel(s.month.period)} · ${s.month.paidCount} ödeme`} />
            <ReportCard tone="orange" label="Bu ay bekleyen" value={money(s.month.pending)}
              caption={`${periodLabel(s.month.period)} dönemi · ${s.month.pendingCount} aidat`} />
            <ReportCard tone="blue" label="Toplam bekleyen" value={money(s.totalPending)}
              caption={`Tüm dönemler · ${s.totalPendingCount} aidat`} />
          </div>
        )}
      </Resource>
      <section className="panel">
        <div className="panel-heading">
          <div>
            <h2>Aylara göre tahsilat</h2>
            <p className="muted">Tahsilat ödeme tarihine, bekleyen tutar aidat dönemine göre gruplanır.</p>
          </div>
        </div>
        <Resource resource={monthly}>
          {(rows) => {
            const max = Math.max(1, ...rows.map((r) => Math.max(r.collected, r.pending)));
            return (
              <div className="table-scroll" role="region" aria-label="Aylık tahsilat" tabIndex="0">
                <table>
                  <thead><tr><th>Ay</th><th>Tahsilat</th><th>Bekleyen</th><th className="bar-col">Dağılım</th></tr></thead>
                  <tbody>
                    {rows.map((r) => (
                      <tr key={r.period}>
                        <td className="lesson-name">{periodLabel(r.period)}</td>
                        <td>{money(r.collected)} <small>({r.paidCount})</small></td>
                        <td>{money(r.pending)} <small>({r.pendingCount})</small></td>
                        <td className="bar-col">
                          <div className="bar-track" aria-hidden="true">
                            <span className="bar paid-bar" style={{ width: `${(r.collected / max) * 100}%` }} />
                            <span className="bar pending-bar" style={{ width: `${(r.pending / max) * 100}%` }} />
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          }}
        </Resource>
      </section>
      <section className="panel">
        <div className="panel-heading">
          <div>
            <h2>Bekleyen aidatlar</h2>
            <p className="muted">Ödenmemiş kayıtlar, en eski dönem önce. Ödeme alındığında Aidatlar ekranından işaretleyin.</p>
          </div>
        </div>
        <Resource resource={pending} empty="Bekleyen aidat yok. Tüm kayıtlı aidatlar ödenmiş.">
          {(rows) => (
            <div className="table-scroll" role="region" aria-label="Bekleyen aidatlar" tabIndex="0">
              <table>
                <thead><tr><th>Üye</th><th>Dönem</th><th>Tutar</th><th><span className="sr-only">İşlem</span></th></tr></thead>
                <tbody>
                  {rows.map((d) => (
                    <tr key={`${d.memberId}-${d.period}`}>
                      <td className="lesson-name">{d.memberName} <small>#{d.memberId}</small></td>
                      <td>{periodLabel(d.period)}</td>
                      <td>{money(d.amount)}</td>
                      <td><a className="text-button" href={`#dues/${d.memberId}`}>Aidatlara git</a></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Resource>
      </section>
    </>
  );
}
