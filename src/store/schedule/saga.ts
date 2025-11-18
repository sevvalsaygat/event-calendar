/* eslint-disable @typescript-eslint/no-unused-expressions */
import type { Action } from 'redux-actions';

import { put, takeEvery } from 'redux-saga/effects';

import types from './types';
import Logger from '../../utils/logger';
import * as actions from './actions';
import { updateProgress } from '../ui/actions';

import type { Callbacks } from '../../utils/types';
import { scheduleReponse } from '../../constants/api';
import Storage from '../../utils/storage';
import { STORAGE_KEY_SCHEDULE_ASSIGNMENTS } from '../../constants/common';
import type { ScheduleInstance } from '../../models/schedule';

function* asyncFetchSchedule({
  payload: { onSuccess, onError } = {},
}: Action<
  Callbacks
>) {
  yield put(updateProgress());
  try {
    const response = scheduleReponse;
    let scheduleData: ScheduleInstance = response.data;

    // Load persisted assignment updates from localStorage
    // Updates are stored by scheduleId to ensure they apply to the correct schedule
    const allPersistedUpdates = Storage.get(STORAGE_KEY_SCHEDULE_ASSIGNMENTS) || {};
    const scheduleId = scheduleData.scheduleId;
    const persistedUpdates = scheduleId ? (allPersistedUpdates[scheduleId] || {}) : {};
    
    // Merge persisted updates with fetched schedule data
    if (scheduleData.assignments && Object.keys(persistedUpdates).length > 0) {
      scheduleData = {
        ...scheduleData,
        assignments: scheduleData.assignments.map((assignment) => {
          const persistedUpdate = persistedUpdates[assignment.id];
          if (persistedUpdate) {
            return {
              ...assignment,
              shiftStart: persistedUpdate.shiftStart,
              shiftEnd: persistedUpdate.shiftEnd,
              isUpdated: persistedUpdate.isUpdated || false,
            };
          }
          return assignment;
        }),
      };
    }

    yield put(actions.fetchScheduleSuccess(scheduleData));

    onSuccess && onSuccess(response);
  } catch (err) {
    Logger.error(err);
    onError && onError(err);

    yield put(actions.fetchScheduleFailed());
  } finally {
    yield put(updateProgress(false));
  }
}

const scheduleSagas = [
  takeEvery(types.FETCH_SCHEDULE, asyncFetchSchedule),
];

export default scheduleSagas;
