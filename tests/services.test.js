// Gerçek sunucuya bağlanmadan servislerin doğru adres, yöntem ve veriyle istek gönderdiğini sınar.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import { API_URL, ApiError } from '../src/api.js';
import { getDashboardSummary } from '../src/services/dashboard.service.js';
import {
  createLessonType, createRoom, deleteLessonType, deleteRoom, getLessonTypes, getRooms, updateLessonType, updateRoom,
} from '../src/services/catalog.service.js';
import {
  addSessionMember, createSession, deleteSession, getSessionById, getSessionMembers, getSessions, getTodaySessions,
  removeSessionMember, updateSession,
} from '../src/services/session.service.js';
import {
  createTrainer, deleteTrainer, getTrainerFee, getTrainers, updateTrainer, updateTrainerFee,
} from '../src/services/trainer.service.js';
import {
  createMember, getMemberById, getMemberDue, getMemberLessons, getMemberMonthlyFee, getMembers,
  updateMember, updateMemberDue, updateMemberLessons, updateMemberMonthlyFee, deleteMember, getMemberSessions, getMemberDues, deleteMemberDue,
} from '../src/services/member.service.js';

const sessionValues = { date: '2026-12-17', time: '19:30', lessonTypeId: '2', roomId: '3', trainerId: '4' };
const sessionBody = { date: '2026-12-17', time: '19.30', lessonTypeId: 2, roomId: 3, trainerId: 4 };

const cases = [
  ['dashboard summary', () => getDashboardSummary(), '/api/dashboard/getDashboardSummary'],
  ['rooms', () => getRooms(), '/api/rooms/getRooms'],
  ['lesson types', () => getLessonTypes(), '/api/lesson-types/getLessonTypes'],
  ['trainers', () => getTrainers(), '/api/trainers/getTrainers'],
  ['trainer fee', () => getTrainerFee(2), '/api/trainers/getTrainerFee/2'],
  ['trainer fee update', () => updateTrainerFee(2, '400.25'), '/api/trainers/updateTrainerFee/2', 'PUT', { hourlyFee: 400.25 }],
  ['today’s sessions', () => getTodaySessions(), '/api/sessions/getTodaySessions'],
  ['all sessions', () => getSessions({ date: '', roomId: '' }), '/api/sessions/getSessions'],
  ['filtered sessions', () => getSessions({ date: '2026-12-17', roomId: 3 }), '/api/sessions/getSessions?date=2026-12-17&roomId=3'],
  ['week sessions', () => getSessions({ from: '2026-12-14', to: '2026-12-20', roomId: 2 }), '/api/sessions/getSessions?roomId=2&from=2026-12-14&to=2026-12-20'],
  ['session detail', () => getSessionById(3), '/api/sessions/getSessionById/3'],
  ['session creation', () => createSession(sessionValues), '/api/sessions/createSession', 'POST', sessionBody],
  ['session update', () => updateSession(3, sessionValues), '/api/sessions/updateSession/3', 'PUT', sessionBody],
  ['members', () => getMembers(), '/api/members/getMembers'],
  ['member detail', () => getMemberById(1), '/api/members/getMemberById/1'],
  ['member creation', () => createMember('  Ada Yılmaz  '), '/api/members/createMember', 'POST', { name: 'Ada Yılmaz' }],
  ['member update', () => updateMember(1, '  Ada Yılmaz  '), '/api/members/updateMember/1', 'PUT', { name: 'Ada Yılmaz' }],
  ['member lessons', () => getMemberLessons(1), '/api/members/getMemberLessons/1'],
  ['empty member lessons update', () => updateMemberLessons(1, []), '/api/members/updateMemberLessons/1', 'PUT', { lessonTypeIds: [] }],
  ['member monthly fee', () => getMemberMonthlyFee(1), '/api/members/getMemberMonthlyFee/1'],
  ['member monthly fee update', () => updateMemberMonthlyFee(1, '1200.5'), '/api/members/updateMemberMonthlyFee/1', 'PUT', { monthlyFee: 1200.5 }],
  ['member period due', () => getMemberDue(1, '2026-12'), '/api/members/getMemberDue/1/2026-12'],
  ['unpaid member period due update', () => updateMemberDue(1, '2026-12', { amount: '1200.5', isPaid: false }), '/api/members/updateMemberDue/1/2026-12', 'PUT', { amount: 1200.5, isPaid: false }],
  ['room creation', () => createRoom(' Salon 4 '), '/api/rooms/createRoom', 'POST', { name: 'Salon 4' }],
  ['room update', () => updateRoom(4, 'Stüdyo A'), '/api/rooms/updateRoom/4', 'PUT', { name: 'Stüdyo A' }],
  ['lesson type creation', () => createLessonType('Barre'), '/api/lesson-types/createLessonType', 'POST', { name: 'Barre' }],
  ['lesson type update', () => updateLessonType(4, 'Barre'), '/api/lesson-types/updateLessonType/4', 'PUT', { name: 'Barre' }],
  ['trainer creation', () => createTrainer('Zeynep', '700'), '/api/trainers/createTrainer', 'POST', { name: 'Zeynep', hourlyFee: 700 }],
  ['session members', () => getSessionMembers(1), '/api/sessions/getSessionMembers/1'],
  ['add session member', () => addSessionMember(1, '5'), '/api/sessions/addSessionMember/1', 'POST', { memberId: 5 }],
  ['remove session member', () => removeSessionMember(1, 2), '/api/sessions/removeSessionMember/1/2', 'DELETE'],
  ['member dues', () => getMemberDues(3), '/api/members/getMemberDues/3'],
  ['member sessions', () => getMemberSessions(1), '/api/members/getMemberSessions/1'],
  ['trainer update', () => updateTrainer(5, 'Zeynep Ak'), '/api/trainers/updateTrainer/5', 'PUT', { name: 'Zeynep Ak' }],
];

for (const [name, call, path, method = 'GET', body] of cases) {
  test(name, async ({ mock }) => {
    const transport = mock.method(globalThis, 'fetch', async () => Response.json({ id: 42 }));
    assert.deepEqual(await call(), { id: 42 });
    assert.equal(transport.mock.callCount(), 1);
    const [url, options] = transport.mock.calls[0].arguments;
    assert.equal(url, API_URL + path);
    assert.equal(options.method, method);
    assert.deepEqual(options.body === undefined ? undefined : JSON.parse(options.body), body);
  });
}

test('read signals are forwarded to the shared transport', async ({ mock }) => {
  let signal;
  mock.method(globalThis, 'fetch', async (_url, options) => {
    signal = options.signal;
    return Response.json([]);
  });
  const controller = new AbortController();
  await getMembers({ signal: controller.signal });
  assert.equal(signal.aborted, false);
  controller.abort();
  assert.equal(signal.aborted, true);
});

test('service errors preserve transport messages and validation details', async ({ mock }) => {
  mock.method(globalThis, 'fetch', async () =>
    Response.json({ title: 'Geçersiz istek', errors: { name: ['Ad zorunludur.'] } }, { status: 400 }),
  );
  await assert.rejects(createMember(''), (error) =>
    error instanceof ApiError && error.status === 400 && error.details[0] === 'Ad zorunludur.',
  );
});

test('page and hook files do not own API endpoints or make requests directly', () => {
  for (const directory of ['pages', 'hooks']) {
    const url = new URL(`../src/${directory}/`, import.meta.url);
    for (const name of readdirSync(url)) {
      const source = readFileSync(new URL(name, url), 'utf8');
      assert.doesNotMatch(source, /\/api\/|\brequest\s*\(|\bfetch\s*\(/, name);
    }
  }
});

test('204 No Content yanıtı hata vermeden null döner', async ({ mock }) => {
  mock.method(globalThis, 'fetch', async () => new Response(null, { status: 204 }));
  const { request } = await import('../src/api.js');
  assert.equal(await request('/api/x', { method: 'DELETE' }), null);
});

test('409 Conflict yanıtında API mesajı kullanıcıya taşınır', async ({ mock }) => {
  mock.method(globalThis, 'fetch', async () =>
    Response.json({ title: 'Çakışma', detail: 'Salona bağlı oturumlar var.' }, { status: 409 }),
  );
  const { request } = await import('../src/api.js');
  await assert.rejects(request('/api/x', { method: 'DELETE' }), (error) =>
    error instanceof ApiError && error.status === 409 && error.message === 'Salona bağlı oturumlar var.',
  );
});

test('üye silme seçilen kimlikle DELETE isteği gönderir', async ({ mock }) => {
  const transport = mock.method(globalThis, 'fetch', async () => new Response(null, { status: 204 }));
  assert.equal(await deleteMember(14), null);
  const [url, options] = transport.mock.calls[0].arguments;
  assert.equal(url, API_URL + '/api/members/deleteMember/14');
  assert.equal(options.method, 'DELETE');
});

for (const [name, call, path] of [
  ['room delete', () => deleteRoom(4), '/api/rooms/deleteRoom/4'],
  ['trainer delete', () => deleteTrainer(5), '/api/trainers/deleteTrainer/5'],
  ['lesson type delete', () => deleteLessonType(4), '/api/lesson-types/deleteLessonType/4'],
  ['session delete', () => deleteSession(4), '/api/sessions/deleteSession/4'],
  ['member due delete', () => deleteMemberDue(2, '2026-12'), '/api/members/deleteMemberDue/2/2026-12'],
]) {
  test(name, async ({ mock }) => {
    const transport = mock.method(globalThis, 'fetch', async () => new Response(null, { status: 204 }));
    assert.equal(await call(), null);
    const [url, options] = transport.mock.calls[0].arguments;
    assert.equal(url, API_URL + path);
    assert.equal(options.method, 'DELETE');
  });
}

test('rapor servisleri doğru adresleri çağırır', async ({ mock }) => {
  const { getCollectionSummary, getMonthlyCollections, getPendingDues } = await import('../src/services/report.service.js');
  const transport = mock.method(globalThis, 'fetch', async () => Response.json({}));
  await getCollectionSummary('2026-12-20');
  await getMonthlyCollections({ date: '2026-12-20', months: 3 });
  await getPendingDues();
  const urls = transport.mock.calls.map((c) => c.arguments[0]);
  assert.deepEqual(urls, [
    API_URL + '/api/reports/getCollectionSummary?date=2026-12-20',
    API_URL + '/api/reports/getMonthlyCollections?months=3&date=2026-12-20',
    API_URL + '/api/reports/getPendingDues',
  ]);
});

test('CSV: Türkçe Excel için ; ayraç ve virgüllü ondalık', async () => {
  const { toCsv } = await import('../src/utils/csv.js');
  assert.equal(toCsv([['Üye', 'Tutar'], ['Ayşe; Kaya', 1800.5]]), 'Üye;Tutar\r\n"Ayşe; Kaya";1800,50');
});

test('takvim yardımcıları: hafta pazartesi başlar', async () => {
  const { addDays, weekStart } = await import('../src/api.js');
  assert.equal(weekStart('2026-12-20'), '2026-12-14');
  assert.equal(weekStart('2026-12-14'), '2026-12-14');
  assert.equal(addDays('2026-12-28', 7), '2027-01-04');
});

test('form doğrulaması alan bazında nedeni söyler', async () => {
  const { validateField } = await import('../src/utils/validation.js');
  const name = { name: 'name', label: 'Salon adı', required: true, minLength: 2, maxLength: 100 };
  const fee = { name: 'fee', label: 'Saatlik ücret (₺)', type: 'number', min: 0, max: 1000000, step: '0.01', required: true };
  const room = { name: 'roomId', label: 'Salon', type: 'select', required: true };
  assert.equal(validateField(name, ''), 'Salon adı boş bırakılamaz.');
  assert.equal(validateField(name, '   '), 'Salon adı boş bırakılamaz.');
  assert.equal(validateField(name, ' a '), 'Salon adı en az 2 karakter olmalıdır (boşluklar sayılmaz).');
  assert.equal(validateField(name, 'Salon 4'), null);
  assert.equal(validateField(fee, '-5'), 'Saatlik ücret 0 veya daha büyük olmalıdır.');
  assert.equal(validateField(fee, '10.555'), 'Saatlik ücret en fazla iki ondalık basamak içerebilir.');
  assert.equal(validateField(fee, '650.50'), null);
  assert.equal(validateField(fee, '0.29'), null);
  assert.equal(validateField(fee, 1800), null);
  assert.equal(validateField(room, ''), 'Salon seçilmelidir.');
});
