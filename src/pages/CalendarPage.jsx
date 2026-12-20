// Ek özellik: haftalık oturum takvimi. Pazartesi–pazar yedi sütunda o haftanın oturumlarını gösterir.
// Tek istekle (from/to) haftanın tüm oturumları alınır; salon filtresi API'ye iletilir.
import { useCallback, useState } from 'react';
import { addDays, studioDate, weekStart } from '../api.js';
import { getRooms } from '../services/catalog.service.js';
import { getSessions } from '../services/session.service.js';
import useResource from '../hooks/useResource.js';
import { PageHeading, Resource } from '../components/Feedback.jsx';
import Icon from '../components/Icon.jsx';

const dayName = (date) => new Intl.DateTimeFormat('tr-TR', { weekday: 'long', timeZone: 'UTC' }).format(new Date(`${date}T12:00:00Z`));
const shortDate = (date) => new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(`${date}T12:00:00Z`));

export default function CalendarPage() {
  const today = studioDate();
  const [start, setStart] = useState(weekStart(today));
  const [roomId, setRoomId] = useState('');
  const end = addDays(start, 6);
  const days = Array.from({ length: 7 }, (_, i) => addDays(start, i));
  const rooms = useResource(getRooms);
  const loadWeek = useCallback((options) => getSessions({ from: start, to: end, roomId }, options), [start, end, roomId]);
  const sessions = useResource(loadWeek);

  return (
    <>
      <PageHeading title="Haftalık Takvim" description="Haftanın oturumlarını gün gün görün. Oturum eklemek veya düzenlemek için Ders Programı'nı kullanın.">
        <a className="button primary" href="#sessions/new"><Icon name="plus" size={18} />Yeni oturum</a>
      </PageHeading>
      <section className="panel filter-panel calendar-controls">
        <div className="week-nav">
          <button className="button secondary" onClick={() => setStart(addDays(start, -7))} aria-label="Önceki hafta">‹ Önceki</button>
          <strong aria-live="polite">{shortDate(start)} – {shortDate(end)}</strong>
          <button className="button secondary" onClick={() => setStart(addDays(start, 7))} aria-label="Sonraki hafta">Sonraki ›</button>
          <button className="button secondary" onClick={() => setStart(weekStart(today))}>Bu hafta</button>
        </div>
        <Resource resource={rooms}>
          {(items) => (
            <label className="field">
              <span>Salon</span>
              <select value={roomId} onChange={(e) => setRoomId(e.target.value)}>
                <option value="">Tüm salonlar</option>
                {items.map((room) => <option key={room.id} value={room.id}>{room.name}</option>)}
              </select>
            </label>
          )}
        </Resource>
      </section>
      <Resource resource={sessions}>
        {(data) => (
          <>
            {data.length === 0 && <div className="feedback empty" role="status">Bu hafta planlanmış oturum yok.</div>}
            <div className="week-grid">
              {days.map((day) => {
                const list = data.filter((s) => s.date === day);
                return (
                  <section key={day} className={`day-column ${day === today ? 'is-today' : ''}`} aria-label={`${dayName(day)} ${shortDate(day)}`}>
                    <header>
                      <span className="day-name">{dayName(day)}</span>
                      <span className="day-date">{shortDate(day)}{day === today && ' · Bugün'}</span>
                    </header>
                    {list.length ? list.map((s) => (
                      <article key={s.id} className="calendar-session">
                        <span className="time-pill">{s.time}</span>
                        <strong>{s.lesson}</strong>
                        <small>{s.room} · {s.trainer}</small>
                      </article>
                    )) : <p className="day-empty">—</p>}
                  </section>
                );
              })}
            </div>
          </>
        )}
      </Resource>
    </>
  );
}
