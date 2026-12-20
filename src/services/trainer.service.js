// Eğitmen listesini, eğitmen kaydını ve eğitmen ücreti işlemlerini API’ye bağlar.
import { request } from '../api.js';

export function getTrainers(options) {
  return request('/api/trainers/getTrainers', options);
}

export function createTrainer(name, hourlyFee) {
  return request('/api/trainers/createTrainer', {
    method: 'POST',
    body: { name: name.trim(), hourlyFee: Number(hourlyFee) },
  });
}

// Yalnızca ad güncellenir; saatlik ücret updateTrainerFee ile değişir.
export function updateTrainer(trainerId, name) {
  return request(`/api/trainers/updateTrainer/${trainerId}`, { method: 'PUT', body: { name: name.trim() } });
}

export function deleteTrainer(trainerId) {
  return request(`/api/trainers/deleteTrainer/${trainerId}`, { method: 'DELETE' });
}

export function getTrainerFee(trainerId, options) {
  return request(`/api/trainers/getTrainerFee/${trainerId}`, options);
}

export function updateTrainerFee(trainerId, hourlyFee) {
  return request(`/api/trainers/updateTrainerFee/${trainerId}`, {
    method: 'PUT',
    body: { hourlyFee: Number(hourlyFee) },
  });
}
