// Oturum listesini tablonun satırlarına dönüştürür; kendi başına API isteği göndermez.
// İşlem butonları yalnızca ilgili fonksiyon (onEdit, onParticipants, onDelete) verildiğinde görünür.
import { dateLabel } from '../api.js';

export default function ScheduleTable({ sessions, showDate = false, onEdit, onParticipants, onDelete, selectedId }) {
  const hasActions = Boolean(onEdit || onParticipants || onDelete);
  return <div className="table-scroll" role="region" aria-label="Ders programı tablosu" tabIndex="0"><table>
    <thead><tr>{showDate && <th>Tarih</th>}<th>Saat</th><th>Ders</th><th>Salon</th><th>Eğitmen</th>{hasActions && <th><span className="sr-only">İşlem</span></th>}</tr></thead>
    <tbody>{sessions.map((session) => <tr key={session.id} className={selectedId === session.id ? 'selected-row' : undefined}>
      {showDate && <td className="nowrap">{dateLabel(session.date)}</td>}
      <td><span className="time-pill">{session.time}</span></td>
      <td className="lesson-name">{session.lesson}</td>
      <td>{session.room}</td>
      <td><span className="trainer-cell"><span className="initial">{session.trainer.slice(0, 1)}</span>{session.trainer}</span></td>
      {hasActions && <td><div className="row-actions">
        {onEdit && <button className="text-button" aria-label={`${session.lesson}, ${session.time} oturumunu düzenle`} onClick={() => onEdit(session)}>Düzenle</button>}
        {onParticipants && <button className="text-button" aria-label={`${session.lesson}, ${session.time} katılımcıları`} onClick={() => onParticipants(session)}>Katılımcılar</button>}
        {onDelete && <button className="text-button danger" aria-label={`${session.lesson}, ${session.time} oturumunu sil`} onClick={() => onDelete(session)}>Sil</button>}
      </div></td>}
    </tr>)}</tbody>
  </table></div>;
}
