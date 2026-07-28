import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5001/api';

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' }
});

// Every call returns response.data ({ success, data | message | errors }) so
// components can work with plain objects, and axios errors (err.response.data)
// carry the server's validation/error messages up to the UI.

// ---------- Animals ----------
export const getAnimals = (params) => api.get('/animals', { params }).then((res) => res.data);
export const getAnimal = (id) => api.get(`/animals/${id}`).then((res) => res.data);
export const createAnimal = (animal) => api.post('/animals', animal).then((res) => res.data);
export const updateAnimal = (id, updates) => api.put(`/animals/${id}`, updates).then((res) => res.data);
export const deleteAnimal = (id) => api.delete(`/animals/${id}`).then((res) => res.data);

// ---------- Adoptions ----------
export const getAdoptions = () => api.get('/adoptions').then((res) => res.data);
export const submitAdoption = (application) => api.post('/adoptions', application).then((res) => res.data);

// ---------- Matches ----------
export const getMatches = () => api.get('/matches').then((res) => res.data);
export const createMatch = (match) => api.post('/matches', match).then((res) => res.data);
export const deleteMatch = (id) => api.delete(`/matches/${id}`).then((res) => res.data);

export default api;
