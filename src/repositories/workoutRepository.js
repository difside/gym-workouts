import { createHttpClient } from '../api/httpClient.js';

export function createWorkoutRepository(http = createHttpClient()) {
  return {
    listExercises: () => http.get('/v1/exercises'),
    getExercise: id => http.get('/v1/exercises/' + encodeURIComponent(id)),
    listWorkoutTemplates: () => http.get('/v1/workout-templates'),
    getWorkoutTemplate: id => http.get('/v1/workout-templates/' + encodeURIComponent(id)),
    startSession: payload => http.post('/v1/sessions', payload),
    updateSession: (id, payload) => http.patch('/v1/sessions/' + encodeURIComponent(id), payload),
    saveSet: (sessionId, payload) => http.post('/v1/sessions/' + encodeURIComponent(sessionId) + '/sets', payload),
    getHistory: () => http.get('/v1/me/history')
  };
}
