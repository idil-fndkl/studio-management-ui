// Ders programını filtreler; oturum ekleme, düzenleme, silme ve katılımcı (üye–oturum kaydı) işlemlerini yönetir.
import { useCallback, useEffect, useRef, useState } from 'react';
import { dateLabel, studioDate } from '../api.js';
import { getLessonTypes, getRooms } from '../services/catalog.service.js';
import {
  addSessionMember,
  createSession,
  deleteSession,
  getSessionById,
  getSessionMembers,
  getSessions,
  removeSessionMember,
  updateSession,
} from '../services/session.service.js';
import { getMembers } from '../services/member.service.js';
import { getTrainers } from '../services/trainer.service.js';
import useResource from '../hooks/useResource.js';
import { PageHeading, Resource } from '../components/Feedback.jsx';
import EditForm from '../components/EditForm.jsx';
import ScheduleTable from '../components/ScheduleTable.jsx';
import Icon from '../components/Icon.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import { ErrorMessage } from '../components/Feedback.jsx';

// Seçilen oturumun katılımcıları: üye ekleme ve yanlış kaydı kaldırma.
// Kayıt kaldırılınca yalnızca üye–oturum eşleşmesi silinir; üye ve oturum korunur.
function SessionParticipants({ session, onClose }) {
  const loadParticipants = useCallback((options) => getSessionMembers(session.id, options), [session.id]);
  const participants = useResource(loadParticipants);
  const members = useResource(getMembers);
  const [memberId, setMemberId] = useState('');
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [removing, setRemoving] = useState(null);
  const panelRef = useRef(null);
  // Panel açılınca ekranda görünür olsun diye kaydırılır.
  useEffect(() => { panelRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'start' }); }, []);

  async function add(event) {
    event.preventDefault();
    setError(null); setNotice('');
    if (!memberId) { setError({ status: 400, message: 'Eklemek için bir üye seçin.' }); return; }
    setBusy(true);
    try {
      await addSessionMember(session.id, memberId);
      setMemberId('');
      setNotice('Üye oturuma eklendi.');
      participants.reload();
    } catch (failure) { setError(failure); }
    finally { setBusy(false); }
  }

  return (
    <section className="panel form-panel" ref={panelRef}>
      <div className="due-state">
        <h2>Katılımcılar · {session.lesson}, {dateLabel(session.date)} {session.time}</h2>
        <button className="button secondary" onClick={onClose}>Kapat</button>
      </div>
      <p className="muted">{session.room} · {session.trainer}</p>
      {notice && <p className="success" role="status">{notice}</p>}
      {removing && (
        <ConfirmDialog
          title="Kaydı kaldır"
          confirmLabel="Kaydı kaldır"
          message={`${removing.name} bu oturumdan çıkarılacak. Üye ve oturum silinmez; yalnızca bu kayıt kaldırılır.`}
          onClose={() => setRemoving(null)}
          onConfirm={async () => {
            await removeSessionMember(session.id, removing.id);
            setError(null);
            setNotice(`${removing.name} oturumdan çıkarıldı.`);
            participants.reload();
          }}
        />
      )}
      <Resource resource={participants}>
        {(data) => data.members.length ? (
          <ul className="participant-list">
            {data.members.map((member) => (
              <li key={member.id}>
                <span>{member.name} <small>#{member.id}</small></span>
                <button className="text-button danger" onClick={() => { setRemoving(member); setNotice(''); setError(null); }}
                  aria-label={`${member.name} kaydını kaldır`}>Kaydı kaldır</button>
              </li>
            ))}
          </ul>
        ) : <div className="feedback empty">Bu oturuma henüz kayıtlı üye yok.</div>}
      </Resource>
      <Resource resource={members} empty="Kayıt eklemek için önce üye ekleyin.">
        {(items) => (
          <form className="inline-form" onSubmit={add} noValidate>
            <label className="field">
              <span>Oturuma üye ekle</span>
              <select value={memberId} onChange={(e) => { setMemberId(e.target.value); setError(null); }} disabled={busy}>
                <option value="">Üye seçin</option>
                {items.map((member) => <option key={member.id} value={member.id}>{member.name} · #{member.id}</option>)}
              </select>
            </label>
            <button className="button primary" type="submit" disabled={busy}>{busy ? 'Ekleniyor…' : 'Ekle'}</button>
          </form>
        )}
      </Resource>
      <ErrorMessage error={error} />
    </section>
  );
}

function SessionForm({ session, rooms, onSaved, onCancel }) {
  const lessons = useResource(getLessonTypes);
  const trainers = useResource(getTrainers);
  const initial = {
    date: session.date || studioDate(),
    time: session.time?.replace('.', ':') || '19:00',
    lessonTypeId: session.lessonTypeId || '',
    roomId: session.roomId || '',
    trainerId: session.trainerId || '',
  };
  return (
    <section className="panel form-panel">
      <h2>{session.id ? 'Oturumu düzenle' : 'Yeni oturum'}</h2>
      <Resource resource={lessons} empty="Oturum eklemek için kayıtlı bir ders türü gerekiyor.">
        {(lessonOptions) => (
          <Resource resource={trainers} empty="Oturum eklemek için kayıtlı bir eğitmen gerekiyor.">
            {(trainerOptions) => (
              <EditForm
                initial={initial}
                fields={[
                  {
                    name: 'date',
                    label: 'Tarih',
                    type: 'date',
                    required: true,
                    min: '0001-01-02',
                    max: '9999-12-31',
                  },
                  { name: 'time', label: 'Saat', type: 'time', required: true, step: 60 },
                  {
                    name: 'lessonTypeId',
                    label: 'Ders türü',
                    type: 'select',
                    required: true,
                    options: lessonOptions,
                  },
                  {
                    name: 'roomId',
                    label: 'Salon',
                    type: 'select',
                    required: true,
                    options: rooms,
                  },
                  {
                    name: 'trainerId',
                    label: 'Eğitmen',
                    type: 'select',
                    required: true,
                    options: trainerOptions,
                  },
                ]}
                label={session.id ? 'Oturumu güncelle' : 'Oturumu ekle'}
                onCancel={onCancel}
                onSave={async (values) => {
                  const saved = await (session.id
                    ? updateSession(session.id, values)
                    : createSession(values));
                  onSaved(saved);
                }}
              />
            )}
          </Resource>
        )}
      </Resource>
    </section>
  );
}
// Düzenlemeden önce seçilen oturumun ayrıntıları alınır.
function ExistingSession({ id, ...props }) {
  const loadSession = useCallback((options) => getSessionById(id, options), [id]);
  const detail = useResource(loadSession);
  return (
    <Resource resource={detail}>{(data) => <SessionForm session={data} {...props} />}</Resource>
  );
}
export default function SessionsPage({ startCreating = false }) {
  const [date, setDate] = useState(studioDate());
  const [roomId, setRoomId] = useState('');
  const [editing, setEditing] = useState(startCreating ? {} : null);
  const [notice, setNotice] = useState('');
  const [deleting, setDeleting] = useState(null);
  const [participantsOf, setParticipantsOf] = useState(null);
  const rooms = useResource(getRooms);
  const loadSessions = useCallback(
    (options) => getSessions({ date, roomId }, options),
    [date, roomId],
  );
  const sessions = useResource(loadSessions);
  function onSaved(saved) {
    setDate(saved.date);
    setRoomId('');
    setEditing(null);
    setNotice('Oturum kaydedildi. Kaydın tarihindeki program gösteriliyor.');
    sessions.reload();
  }
  return (
    <>
      <PageHeading
        title="Ders Programı"
        description="Oturumları planlayın, tarih ve salona göre görüntüleyin."
      >
        <button className="button secondary" onClick={sessions.reload}>
          <Icon name="refresh" size={17} />
          Yenile
        </button>
        <button
          className="button primary"
          onClick={() => {
            setEditing({});
            setNotice('');
          }}
        >
          <Icon name="plus" size={18} />
          Yeni oturum
        </button>
      </PageHeading>
      {notice && (
        <p className="success" role="status">
          {notice}
        </p>
      )}
      {deleting && (
        <ConfirmDialog
          title="Oturumu sil"
          message={`${deleting.lesson}, ${dateLabel(deleting.date)} ${deleting.time} (${deleting.room}) silinecek. Kayıtlı üyesi olan oturum silinemez.`}
          onClose={() => setDeleting(null)}
          onConfirm={async () => {
            await deleteSession(deleting.id);
            if (editing?.id === deleting.id) setEditing(null);
            if (participantsOf?.id === deleting.id) setParticipantsOf(null);
            setNotice('Oturum silindi.');
            sessions.reload();
          }}
        />
      )}
      <Resource
        resource={rooms}
        empty="Henüz salon bulunmuyor. Oturum oluşturmak için salon gerekiyor."
      >
        {(roomOptions) => (
          <>
            <section className="panel filter-panel">
              <label className="field">
                <span>Tarih filtresi</span>
                <input
                  type="date"
                  value={date}
                  min="0001-01-02"
                  max="9999-12-31"
                  onChange={(e) => setDate(e.target.value)}
                />
              </label>
              <label className="field">
                <span>Salon filtresi</span>
                <select value={roomId} onChange={(e) => setRoomId(e.target.value)}>
                  <option value="">Tüm salonlar</option>
                  {roomOptions.map((room) => (
                    <option key={room.id} value={room.id}>
                      {room.name}
                    </option>
                  ))}
                </select>
              </label>
              <button
                className="button secondary"
                onClick={() => {
                  setDate('');
                  setRoomId('');
                }}
              >
                Filtreleri temizle
              </button>
            </section>
            {editing &&
              (editing.id ? (
                <ExistingSession
                  key={editing.id}
                  id={editing.id}
                  rooms={roomOptions}
                  onSaved={onSaved}
                  onCancel={() => setEditing(null)}
                />
              ) : (
                <SessionForm
                  key="new"
                  session={{ date }}
                  rooms={roomOptions}
                  onSaved={onSaved}
                  onCancel={() => setEditing(null)}
                />
              ))}
          </>
        )}
      </Resource>
      <section className="panel">
        <div className="panel-heading">
          <h2>Planlanan dersler</h2>
        </div>
        <Resource
          resource={sessions}
          empty="Seçilen filtrelere uygun ders bulunmuyor. Farklı bir tarih seçebilir veya filtreleri temizleyebilirsiniz."
        >
          {(data) => (
            <ScheduleTable
              sessions={data}
              showDate
              selectedId={participantsOf?.id}
              onEdit={(session) => {
                setEditing(session);
                setNotice('');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onParticipants={(session) => { setParticipantsOf(session); setNotice(''); }}
              onDelete={(session) => { setDeleting(session); setNotice(''); }}
            />
          )}
        </Resource>
      </section>
      {participantsOf && (
        <SessionParticipants key={participantsOf.id} session={participantsOf} onClose={() => setParticipantsOf(null)} />
      )}
    </>
  );
}
