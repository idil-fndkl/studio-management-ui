// Salon, eğitmen ve ders türlerini ortak bir liste yapısıyla gösterir; ekleme, düzenleme ve silme sağlar.
import { useCallback, useState } from 'react';
import { money } from '../api.js';
import {
  createLessonType, createRoom, deleteLessonType, deleteRoom, getLessonTypes, getRooms, updateLessonType, updateRoom,
} from '../services/catalog.service.js';
import {
  createTrainer, deleteTrainer, getTrainerFee, getTrainers, updateTrainer, updateTrainerFee,
} from '../services/trainer.service.js';
import useResource from '../hooks/useResource.js';
import { PageHeading, Resource } from '../components/Feedback.jsx';
import EditForm, { amountField } from '../components/EditForm.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import Icon from '../components/Icon.jsx';

// Sayfa türüne göre başlık, alan adı ve kullanılacak servis fonksiyonları seçilir.
const catalogs = {
  rooms: {
    title: 'Salonlar',
    singular: 'salon',
    load: getRooms,
    create: (values) => createRoom(values.name),
    update: (id, values) => updateRoom(id, values.name),
    remove: deleteRoom,
    nameLabel: 'Salon adı',
    description: 'Stüdyonuzdaki ders alanları. Oturumu olan salon silinemez.',
    icon: 'rooms',
  },
  trainers: {
    title: 'Eğitmenler',
    singular: 'eğitmen',
    load: getTrainers,
    create: (values) => createTrainer(values.name, values.hourlyFee),
    update: (id, values) => updateTrainer(id, values.name),
    remove: deleteTrainer,
    nameLabel: 'Eğitmen adı',
    description: 'Eğitmen kadrosu ve saatlik ücret bilgileri. Oturumu olan eğitmen silinemez.',
    icon: 'trainers',
  },
  lessons: {
    title: 'Ders Türleri',
    singular: 'ders türü',
    load: getLessonTypes,
    create: (values) => createLessonType(values.name),
    update: (id, values) => updateLessonType(id, values.name),
    remove: deleteLessonType,
    nameLabel: 'Ders türü adı',
    description: 'Program ve üye kayıtlarında kullanılan dersler. Kullanımdaki ders türü silinemez.',
    icon: 'lessons',
  },
};

function TrainerFee({ trainer }) {
  const loadFee = useCallback((options) => getTrainerFee(trainer.id, options), [trainer.id]);
  const fee = useResource(loadFee);
  const [notice, setNotice] = useState('');
  return (
    <section className="panel form-panel">
      <h2>{trainer.name} · Eğitmen ücreti</h2>
      <p className="muted">Saatlik çalışma ücreti. Üye aidatından bağımsızdır.</p>
      {notice && (
        <p className="success" role="status">
          {notice}
        </p>
      )}
      <Resource resource={fee}>
        {(data) => (
          <>
            <p className="amount-display">
              {money(data.hourlyFee)} <small>/ saat</small>
            </p>
            <EditForm
              initial={{ hourlyFee: data.hourlyFee }}
              fields={[amountField('hourlyFee', 'Saatlik ücret (₺)')]}
              onSave={async (values) => {
                await updateTrainerFee(trainer.id, values.hourlyFee);
                setNotice('Eğitmenin saatlik ücreti güncellendi.');
                fee.reload();
              }}
            />
          </>
        )}
      </Resource>
    </section>
  );
}

// Yeni kayıt veya mevcut kaydın adını düzenleme formu. Yeni eğitmende saatlik ücret de sorulur.
function CatalogEditor({ kind, config, item, onSaved, onCancel }) {
  const isNew = !item?.id;
  const fields = [{ name: 'name', label: config.nameLabel, required: true, minLength: 2, maxLength: 100, autoComplete: 'off' }];
  if (kind === 'trainers' && isNew) fields.push(amountField('hourlyFee', 'Saatlik ücret (₺)'));
  return (
    <section className="panel form-panel">
      <h2>{isNew ? `Yeni ${config.singular}` : `${item.name} · Düzenle`}</h2>
      <EditForm
        initial={kind === 'trainers' && isNew ? { name: '', hourlyFee: '' } : { name: item?.name || '' }}
        fields={fields}
        label={isNew ? 'Ekle' : 'Güncelle'}
        onCancel={onCancel}
        onSave={async (values) => {
          const saved = await (isNew ? config.create(values) : config.update(item.id, values));
          onSaved(saved, isNew);
        }}
      />
    </section>
  );
}

export default function CatalogPage({ kind }) {
  const config = catalogs[kind];
  const items = useResource(config.load);
  const [selected, setSelected] = useState(null);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [notice, setNotice] = useState('');
  return (
    <>
      <PageHeading title={config.title} description={config.description}>
        <button className="button secondary" onClick={items.reload}>
          <Icon name="refresh" size={17} />
          Yenile
        </button>
        <button className="button primary" onClick={() => { setEditing({}); setNotice(''); }}>
          <Icon name="plus" size={18} />
          Yeni {config.singular}
        </button>
      </PageHeading>
      {notice && <p className="success" role="status">{notice}</p>}
      {editing && (
        <CatalogEditor
          key={editing.id || 'new'}
          kind={kind}
          config={config}
          item={editing}
          onCancel={() => setEditing(null)}
          onSaved={(saved, isNew) => {
            setEditing(null);
            setNotice(`${saved.name} ${isNew ? 'eklendi' : 'güncellendi'}.`);
            items.reload();
          }}
        />
      )}
      {deleting && (
        <ConfirmDialog
          title={`${config.title}: sil`}
          message={`"${deleting.name}" silinecek. Bu ${config.singular} bir oturumda kullanılıyorsa API silmeye izin vermez.`}
          onClose={() => setDeleting(null)}
          onConfirm={async () => {
            await config.remove(deleting.id);
            if (selected?.id === deleting.id) setSelected(null);
            if (editing?.id === deleting.id) setEditing(null);
            setNotice(`${deleting.name} silindi.`);
            items.reload();
          }}
        />
      )}
      <Resource resource={items} empty={`Henüz ${config.singular} yok. "Yeni ${config.singular}" ile ekleyebilirsiniz.`}>
        {(data) => (
          <div className="catalog-grid">
            {data.map((item) => (
              <article key={item.id} className="catalog-card">
                <span className="catalog-icon">
                  <Icon name={config.icon} size={25} />
                </span>
                <h2>{item.name}</h2>
                {kind === 'trainers' && (
                  <button
                    className="button secondary"
                    onClick={() => setSelected(item)}
                    aria-pressed={selected?.id === item.id}
                  >
                    {selected?.id === item.id ? 'Ücret bilgisi açık' : 'Saatlik ücreti yönet'}
                  </button>
                )}
                <div className="row-actions">
                  <button className="text-button" onClick={() => { setEditing(item); setNotice(''); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                    aria-label={`${item.name} kaydını düzenle`}>Düzenle</button>
                  <button className="text-button danger" onClick={() => { setDeleting(item); setNotice(''); }}
                    aria-label={`${item.name} kaydını sil`}>Sil</button>
                </div>
              </article>
            ))}
          </div>
        )}
      </Resource>
      {kind === 'trainers' && selected && <TrainerFee key={selected.id} trainer={selected} />}
    </>
  );
}
