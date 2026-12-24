// Genel bakış sayılarını ve bugünkü programı ayrı servislerden alır.
import { useState } from 'react';
import useResource from '../hooks/useResource.js';
import { studioDate } from '../api.js';
import { getDashboardSummary } from '../services/dashboard.service.js';
import { getTodaySessions } from '../services/session.service.js';
import { Resource } from '../components/Feedback.jsx';
import StatCard from '../components/StatCard.jsx';
import TodayTimeline from '../components/TodayTimeline.jsx';
import Icon from '../components/Icon.jsx';

// Salon filtresi yüklenmiş listeyi kullanır; yeniden istek göndermez.
function TodaySchedule({ sessions, selectedRoom, onRoomChange }) {
  const rooms = [...new Set(sessions.map((session) => session.room))];
  const room = rooms.includes(selectedRoom) ? selectedRoom : '';
  const visible = room ? sessions.filter((session) => session.room === room) : sessions;

  return <>
    <div className="schedule-controls">
      <label className="field">
        <span>Salona göre filtrele</span>
        <select value={room} onChange={(event) => onRoomChange(event.target.value)}>
          <option value="">Tüm salonlar</option>
          {rooms.map((name) => <option key={name} value={name}>{name}</option>)}
        </select>
      </label>
      <p className="schedule-count" aria-live="polite">
        {room ? `${visible.length} / ${sessions.length} oturum` : `${sessions.length} oturum`}
      </p>
    </div>
    <TodayTimeline sessions={visible} />
  </>;
}

// Bugünün tarihini panodaki büyük gün kutusu için parçalara ayırır (Türkiye saatine göre).
function todayParts() {
  const date = new Date(`${studioDate()}T12:00:00Z`);
  const part = (options) => new Intl.DateTimeFormat('tr-TR', { timeZone: 'UTC', ...options }).format(date);
  return { day: part({ day: 'numeric' }), month: part({ month: 'long' }), weekday: part({ weekday: 'long' }) };
}

export default function HomePage() {
  const [selectedRoom, setSelectedRoom] = useState('');
  const summary = useResource(getDashboardSummary);
  const sessions = useResource(getTodaySessions);
  const today = todayParts();

  return <>
    <section className="rota-board" aria-labelledby="home-title">
      <div className="board-today">
        <div className="board-date" aria-label={`${today.day} ${today.month} ${today.weekday}`}>
          <strong>{today.day}</strong>
          <span>{today.month}<br />{today.weekday}</span>
        </div>
        <div>
          <h1 id="home-title">Genel Bakış</h1>
          <p>Bugünün derslerini görün, yeni oturum planlayın ve üyelerinizi yönetin.</p>
        </div>
        <div className="board-actions">
          <a className="button board-action-main" href="#sessions/new"><Icon name="plus" size={18} /> Yeni oturum</a>
          <a className="button board-action-ghost" href="#members/new"><Icon name="member-add" size={18} /> Yeni üye</a>
        </div>
      </div>

      <div className="board-side" aria-label="Stüdyo özeti">
        <Resource resource={summary}>{(data) => <>
          <StatCard label="Salon" value={data.rooms} icon="rooms" tone="purple" href="#rooms" />
          <StatCard label="Üye" value={data.members} icon="members" tone="blue" href="#members" />
          <StatCard label="Eğitmen" value={data.trainers} icon="trainers" tone="green" href="#trainers" />
        </>}</Resource>
        <nav className="board-shortcuts" aria-label="Kısayollar">
          <span className="board-shortcuts-title">Kısayollar</span>
          <a href="#calendar">Haftalık takvim <Icon name="arrow" size={15} /></a>
          <a href="#reports">Raporlar <Icon name="arrow" size={15} /></a>
          <a href="#dues">Aidatlar <Icon name="arrow" size={15} /></a>
        </nav>
      </div>
    </section>

    <section className="panel schedule-panel" aria-labelledby="today-title">
      <div className="panel-heading">
        <div><span className="eyebrow">BUGÜNÜN AKIŞI</span><h2 id="today-title">Bugünkü oturumlar</h2></div>
        <div className="schedule-actions">
          <button className="icon-button schedule-refresh" type="button" aria-label="Genel bakışı yenile" title="Genel bakışı yenile" onClick={() => { summary.reload(); sessions.reload(); }}><Icon name="refresh" size={19} /></button>
          <a className="button secondary" href="#sessions">Tüm program <Icon name="arrow" size={16} /></a>
        </div>
      </div>
      <Resource resource={sessions} empty="Bugün için planlanmış ders yok. Yeni oturum ekleyebilir veya tüm programı açabilirsiniz.">
        {(data) => <TodaySchedule sessions={data} selectedRoom={selectedRoom} onRoomChange={setSelectedRoom} />}
      </Resource>
      <div className="panel-footnote">Saatler Türkiye saatine göre gösterilir.</div>
    </section>
  </>;
}
