// Bugünkü oturumları saat sırasıyla dikey bir akış olarak gösterir; kendi başına API isteği göndermez.
export default function TodayTimeline({ sessions }) {
  const sorted = [...sessions].sort((a, b) => String(a.time).localeCompare(String(b.time)));
  return <ol className="timeline" aria-label="Bugünkü oturumlar">
    {sorted.map((session) => <li key={session.id} className="timeline-item">
      <time className="timeline-time">{session.time}</time>
      <span className="timeline-dot" aria-hidden="true" />
      <div className="timeline-card">
        <strong>{session.lesson}</strong>
        <span>{session.room} · {session.trainer}</span>
      </div>
    </li>)}
  </ol>;
}
