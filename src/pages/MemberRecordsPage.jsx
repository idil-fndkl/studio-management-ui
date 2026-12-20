// Seçilen üyenin ders kayıtlarını, aylık ücretini ve dönem aidatını yönetir.
import { useCallback, useState } from 'react';
import { dateLabel, dateTimeLabel, money, periodLabel, studioDate } from '../api.js';
import { getLessonTypes } from '../services/catalog.service.js';
import {
  deleteMemberDue,
  getMemberDue,
  getMemberDues,
  getMemberLessons,
  getMemberMonthlyFee,
  getMembers,
  getMemberSessions,
  updateMemberDue,
  updateMemberLessons,
  updateMemberMonthlyFee,
} from '../services/member.service.js';
import useResource from '../hooks/useResource.js';
import { ErrorMessage, PageHeading, Resource } from '../components/Feedback.jsx';
import EditForm, { amountField } from '../components/EditForm.jsx';
import Icon from '../components/Icon.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import { removeSessionMember } from '../services/session.service.js';

// Üyenin kayıtlı olduğu somut oturumlar; yanlış kayıt buradan da kaldırılabilir.
function MemberSessions({ memberId }) {
  const loadSessions = useCallback((options) => getMemberSessions(memberId, options), [memberId]);
  const sessions = useResource(loadSessions);
  const [removing, setRemoving] = useState(null);
  const [notice, setNotice] = useState('');
  return (
    <section className="panel form-panel">
      <h2>Kayıtlı olduğu oturumlar</h2>
      <p className="muted">Belirli tarih ve saatteki derslere katılım kayıtları. Yeni kayıt Ders Programı → Katılımcılar ekranından eklenir.</p>
      {notice && <p className="success" role="status">{notice}</p>}
      {removing && (
        <ConfirmDialog
          title="Oturum kaydını kaldır"
          confirmLabel="Kaydı kaldır"
          message={`${removing.lesson}, ${dateLabel(removing.date)} ${removing.time} kaydı kaldırılacak. Üye ve oturum silinmez.`}
          onClose={() => setRemoving(null)}
          onConfirm={async () => {
            await removeSessionMember(removing.id, memberId);
            setNotice('Oturum kaydı kaldırıldı.');
            sessions.reload();
          }}
        />
      )}
      <Resource resource={sessions} empty="Bu üyenin kayıtlı olduğu oturum yok.">
        {(data) => (
          <ul className="participant-list">
            {data.map((session) => (
              <li key={session.id}>
                <span><strong>{session.lesson}</strong> · {dateLabel(session.date)} {session.time} · {session.room}</span>
                <button className="text-button danger" onClick={() => { setRemoving(session); setNotice(''); }}
                  aria-label={`${session.lesson} ${session.time} kaydını kaldır`}>Kaydı kaldır</button>
              </li>
            ))}
          </ul>
        )}
      </Resource>
    </section>
  );
}

function Lessons({ memberId }) {
  const options = useResource(getLessonTypes);
  const loadLessons = useCallback((options) => getMemberLessons(memberId, options), [memberId]);
  const lessons = useResource(loadLessons);
  const [notice, setNotice] = useState('');
  return (
    <section className="panel form-panel">
      <h2>Kayıtlı ders türleri</h2>
      <p className="muted">
        Üyenin ders türü kayıtlarıdır; tek bir oturuma katılım listesi değildir.
      </p>
      {notice && (
        <p className="success" role="status">
          {notice}
        </p>
      )}
      <Resource resource={options}>
        {(items) => (
          <Resource resource={lessons}>
            {(data) => (
              <>
                <p className="selection-summary">
                  {data.lessons.length
                    ? data.lessons.map((lesson) => lesson.name).join(' · ')
                    : 'Bu üyenin henüz ders kaydı yok.'}
                </p>
                <EditForm
                  initial={{ lessonTypeIds: data.lessons.map((lesson) => lesson.id) }}
                  fields={[
                    {
                      name: 'lessonTypeIds',
                      label: 'Ders seçimi',
                      type: 'checks',
                      options: items,
                      help: 'Tüm seçimleri kaldırıp kaydetmek, üyenin tüm ders kayıtlarını kaldırır.',
                    },
                  ]}
                  onSave={async (values) => {
                    await updateMemberLessons(memberId, values.lessonTypeIds);
                    setNotice('Ders kayıtları güncellendi.');
                    lessons.reload();
                  }}
                />
              </>
            )}
          </Resource>
        )}
      </Resource>
    </section>
  );
}
// Ayın aidatı üye numarası ve dönem bilgisiyle bulunur.
function PeriodDue({ memberId, period, onSaved }) {
  const loadDue = useCallback(
    (options) => getMemberDue(memberId, period, options),
    [memberId, period],
  );
  const due = useResource(loadDue);
  const [notice, setNotice] = useState('');
  return (
    <Resource resource={due}>
      {(data) => (
        <>
          <div className="due-state">
            <span
              className={`badge ${data.isRecorded ? (data.isPaid ? 'paid' : 'unpaid') : 'unrecorded'}`}
            >
              {!data.isRecorded ? 'Henüz kaydedilmedi' : data.isPaid ? 'Ödendi' : 'Ödenmedi'}
            </span>
            <strong>{money(data.amount)}</strong>
          </div>
          <p className="muted">
            {data.isRecorded
              ? 'Bu dönemin tutarı ve ödeme durumu kayıtlı.'
              : 'Gösterilen tutar aylık aidat önerisidir. Henüz dönem veya ödeme kaydı oluşmadı.'}
          </p>
          {notice && (
            <p className="success" role="status">
              {notice}
            </p>
          )}
          <EditForm
            initial={{ amount: data.amount, isPaid: data.isPaid }}
            fields={[
              amountField('amount', 'Dönem tutarı (₺)'),
              { name: 'isPaid', label: 'Bu dönem ödendi', type: 'checkbox' },
            ]}
            label="Dönem kaydını kaydet"
            onSave={async (values) => {
              await updateMemberDue(memberId, period, values);
              setNotice('Dönem tutarı ve ödeme durumu kaydedildi.');
              onSaved?.();
            }}
          />
        </>
      )}
    </Resource>
  );
}
// Üyenin tüm dönem aidatları: durum takibi, hızlı ödendi/bekliyor değişimi ve hatalı kaydı silme.
function DueHistory({ memberId, onChanged }) {
  const loadDues = useCallback((options) => getMemberDues(memberId, options), [memberId]);
  const dues = useResource(loadDues);
  const [deleting, setDeleting] = useState(null);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState(null);
  const [busyPeriod, setBusyPeriod] = useState('');

  async function toggle(due) {
    setError(null); setNotice(''); setBusyPeriod(due.period);
    try {
      await updateMemberDue(memberId, due.period, { amount: due.amount, isPaid: !due.isPaid });
      setNotice(`${periodLabel(due.period)} aidatı ${due.isPaid ? 'bekliyor' : 'ödendi'} olarak işaretlendi.`);
      dues.reload();
      onChanged();
    } catch (failure) { setError(failure); }
    finally { setBusyPeriod(''); }
  }

  return (
    <section className="panel">
      <div className="panel-heading">
        <div>
          <h2>Aidat geçmişi</h2>
          <p className="muted">Kayıtlı dönemler. Ödendi/bekliyor durumunu buradan değiştirebilir, hatalı kaydı silebilirsiniz.</p>
        </div>
      </div>
      {notice && <p className="success panel-message" role="status">{notice}</p>}
      {error && <div className="panel-message"><ErrorMessage error={error} /></div>}
      {deleting && (
        <ConfirmDialog
          title="Aidat kaydını sil"
          message={`${periodLabel(deleting.period)} dönemine ait ${money(deleting.amount)} tutarlı kayıt silinecek. Üyenin diğer dönemleri etkilenmez.`}
          onClose={() => setDeleting(null)}
          onConfirm={async () => {
            await deleteMemberDue(memberId, deleting.period);
            setNotice(`${periodLabel(deleting.period)} aidat kaydı silindi.`);
            dues.reload();
            onChanged();
          }}
        />
      )}
      <Resource resource={dues} empty="Bu üyenin kayıtlı aidatı yok. Sağdaki Dönem ödemesi formuyla ekleyebilirsiniz.">
        {(data) => (
          <div className="table-scroll" role="region" aria-label="Aidat geçmişi" tabIndex="0">
            <table>
              <thead><tr><th>Dönem</th><th>Tutar</th><th>Durum</th><th>Ödeme tarihi</th><th><span className="sr-only">İşlem</span></th></tr></thead>
              <tbody>
                {data.map((due) => (
                  <tr key={due.period}>
                    <td className="lesson-name">{periodLabel(due.period)}</td>
                    <td>{money(due.amount)}</td>
                    <td><span className={`badge ${due.isPaid ? 'paid' : 'unpaid'}`}>{due.isPaid ? 'Ödendi' : 'Bekliyor'}</span></td>
                    <td>{due.paidAt ? dateTimeLabel(due.paidAt) : '—'}</td>
                    <td>
                      <div className="row-actions">
                        <button className="text-button" disabled={busyPeriod === due.period} onClick={() => toggle(due)}>
                          {due.isPaid ? 'Bekliyor yap' : 'Ödendi işaretle'}
                        </button>
                        <button className="text-button danger" onClick={() => { setDeleting(due); setNotice(''); }}
                          aria-label={`${periodLabel(due.period)} aidat kaydını sil`}>Sil</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Resource>
    </section>
  );
}

function Dues({ memberId }) {
  const loadMonthlyFee = useCallback(
    (options) => getMemberMonthlyFee(memberId, options),
    [memberId],
  );
  const monthly = useResource(loadMonthlyFee);
  const [period, setPeriod] = useState(studioDate().slice(0, 7));
  const [notice, setNotice] = useState('');
  const [dueRevision, setDueRevision] = useState(0);
  // Dönem formu veya geçmiş tablosunda değişiklik olunca iki taraf da yeniden yüklenir.
  const refreshDues = () => setDueRevision((v) => v + 1);
  const [historyRevision, setHistoryRevision] = useState(0);
  return (
    <>
    <div className="dues-grid">
      <section className="panel form-panel">
        <h2>Aylık aidat tanımı</h2>
        <p className="muted">
          Yeni dönemlere önerilecek tutar. Kaydetmek ödeme kaydı oluşturmaz; kayıtlı dönemleri
          değiştirmez.
        </p>
        {notice && (
          <p className="success" role="status">
            {notice}
          </p>
        )}
        <Resource resource={monthly}>
          {(data) => (
            <>
              <p className="amount-display">
                {money(data.monthlyFee)} <small>/ ay</small>
              </p>
              <EditForm
                initial={{ monthlyFee: data.monthlyFee }}
                fields={[amountField('monthlyFee', 'Aylık aidat (₺)')]}
                onSave={async (values) => {
                  await updateMemberMonthlyFee(memberId, values.monthlyFee);
                  setNotice('Aylık aidat tanımı güncellendi.');
                  monthly.reload();
                  setDueRevision((v) => v + 1);
                }}
              />
            </>
          )}
        </Resource>
      </section>
      <section className="panel form-panel">
        <h2>Dönem ödemesi</h2>
        <label className="field period-field">
          <span>Aidat dönemi</span>
          <input
            type="month"
            min="0001-01"
            max="9999-12"
            required
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
          />
        </label>
        {/^\d{4}-(0[1-9]|1[0-2])$/.test(period) && Number(period.slice(0, 4)) > 0 ? (
          <PeriodDue key={`${period}:${dueRevision}`} memberId={memberId} period={period} onSaved={() => { refreshDues(); setHistoryRevision((v) => v + 1); }} />
        ) : (
          <div className="feedback empty">Ödeme bilgisi için geçerli bir dönem seçin.</div>
        )}
      </section>
    </div>
    <DueHistory key={historyRevision} memberId={memberId} onChanged={refreshDues} />
    </>
  );
}
export default function MemberRecordsPage({ kind, memberId }) {
  const members = useResource(getMembers);
  const [revision, setRevision] = useState(0);
  const isDues = kind === 'dues';
  return (
    <>
      <PageHeading
        title={isDues ? 'Aidatlar' : 'Ders Kayıtları'}
        description={
          isDues
            ? 'Üye aidatlarını ve aylık ödeme durumlarını takip edin.'
            : 'Üyelerin ders türü seçimlerini ve oturum kayıtlarını yönetin.'
        }
      >
        <button
          className="button secondary"
          onClick={() => {
            members.reload();
            setRevision((v) => v + 1);
          }}
        >
          <Icon name="refresh" size={17} />
          Yenile
        </button>
      </PageHeading>
      <Resource resource={members} empty="İşlem yapmak için önce Üyeler ekranından üye ekleyin.">
        {(items) => {
          const selected = memberId
            ? items.find((member) => member.id === Number(memberId))
            : items[0];
          return (
            <>
              <section className="panel filter-panel">
                <label className="field member-picker">
                  <span>İşlem yapılacak üye</span>
                  <select
                    value={selected?.id || ''}
                    onChange={(e) => {
                      window.location.hash = `${kind}/${e.target.value}`;
                    }}
                  >
                    <option value="" disabled>
                      Üye seçin
                    </option>
                    {items.map((member) => (
                      <option key={member.id} value={member.id}>
                        {member.name} · #{member.id}
                      </option>
                    ))}
                  </select>
                </label>
              </section>
              {selected ? (
                <div key={`${selected.id}:${revision}`}>
                  {isDues ? <Dues memberId={selected.id} /> : <><Lessons memberId={selected.id} /><MemberSessions memberId={selected.id} /></>}
                </div>
              ) : (
                <div className="feedback empty">
                  İstenen üye bulunamadı. Listeden bir üye seçin.
                </div>
              )}
            </>
          );
        }}
      </Resource>
    </>
  );
}
