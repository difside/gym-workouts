import { createHttpClient } from '../api/httpClient.js';

export function createTrainerRepository(http = createHttpClient()) {
  return {
    inviteTrainee: payload => http.post('/v1/trainer/invites', payload),
    listTrainees: () => http.get('/v1/trainer/trainees'),
    getTraineeProgress: traineeId => http.get('/v1/trainer/trainees/' + encodeURIComponent(traineeId) + '/progress'),
    createPrivateComment: payload => http.post('/v1/trainer/comments', payload)
  };
}
