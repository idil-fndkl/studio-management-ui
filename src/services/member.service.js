// Üye, ders kaydı ve aidat isteklerinin adreslerini ve gönderilen veriyi tanımlar.
import { request } from '../api.js';

// Üye listesi bu adresten alınır. Network'te getMembers olarak görünür.
export function getMembers(options) {
  return request('/api/members/getMembers', options);
}

export function getMemberById(memberId, options) {
  return request(`/api/members/getMemberById/${memberId}`, options);
}

// Yeni üyenin adı, POST isteğinin gövdesine yazılır.
export function createMember(name) {
  return request('/api/members/createMember', { method: 'POST', body: { name: name.trim() } });
}

export function updateMember(memberId, name) {
  return request(`/api/members/updateMember/${memberId}`, {
    method: 'PUT',
    body: { name: name.trim() },
  });
}

// Seçilen üye kimliğiyle silinir; başarılı yanıt 204 olduğu için null döner.
export function deleteMember(memberId) {
  return request(`/api/members/deleteMember/${memberId}`, { method: 'DELETE' });
}

export function getMemberLessons(memberId, options) {
  return request(`/api/members/getMemberLessons/${memberId}`, options);
}

export function updateMemberLessons(memberId, lessonTypeIds) {
  return request(`/api/members/updateMemberLessons/${memberId}`, {
    method: 'PUT',
    body: { lessonTypeIds },
  });
}

// Üyenin kayıtlı olduğu oturumlar (tarih + saat).
export function getMemberSessions(memberId, options) {
  return request(`/api/members/getMemberSessions/${memberId}`, options);
}

export function getMemberMonthlyFee(memberId, options) {
  return request(`/api/members/getMemberMonthlyFee/${memberId}`, options);
}

export function updateMemberMonthlyFee(memberId, monthlyFee) {
  return request(`/api/members/updateMemberMonthlyFee/${memberId}`, {
    method: 'PUT',
    body: { monthlyFee: Number(monthlyFee) },
  });
}

// Üyenin kayıtlı tüm dönem aidatları (ödenen ve bekleyen).
export function getMemberDues(memberId, options) {
  return request(`/api/members/getMemberDues/${memberId}`, options);
}

// Hatalı girilen dönem aidatını siler.
export function deleteMemberDue(memberId, period) {
  return request(`/api/members/deleteMemberDue/${memberId}/${period}`, { method: 'DELETE' });
}

export function getMemberDue(memberId, period, options) {
  return request(`/api/members/getMemberDue/${memberId}/${period}`, options);
}

export function updateMemberDue(memberId, period, { amount, isPaid }) {
  return request(`/api/members/updateMemberDue/${memberId}/${period}`, {
    method: 'PUT',
    body: { amount: Number(amount), isPaid },
  });
}
