/* eslint-disable @typescript-eslint/no-explicit-any */
import type { Action } from 'redux-actions';

import { handleActions } from 'redux-actions';

import types from './types';

import type { ErrorBE } from '../../utils/types';
import type { ScheduleInstance } from '../../models/schedule';
import Storage from '../../utils/storage';
import { STORAGE_KEY_SCHEDULE_ASSIGNMENTS } from '../../constants/common';

export interface ScheduleState {
  errors: ErrorBE;
  loading: boolean;
  schedule: ScheduleInstance;
}

const initialState: ScheduleState = {
  loading: false,
  errors: {},
  schedule: {} as ScheduleInstance,
};

const scheduleReducer: any = {
  [types.FETCH_SCHEDULE_SUCCESS]: (
    state: ScheduleState,
    { payload }: Action<typeof state.schedule>
  ): ScheduleState => ({
    ...state,
    loading: false,
    errors: {},
    schedule: payload,
  }),

  [types.FETCH_SCHEDULE_FAILED]: (
    state: ScheduleState,
    { payload }: Action<typeof state.errors>
  ): ScheduleState => ({
    ...state,
    loading: false,
    errors: payload,
  }),

  [types.UPDATE_ASSIGNMENT]: (
    state: ScheduleState,
    { payload }: Action<{ assignmentId: string; shiftStart: string; shiftEnd: string }>
  ): ScheduleState => {
    if (!payload || !state.schedule?.assignments) return state;

    const updatedAssignments = state.schedule.assignments.map((assignment) => {
      if (assignment.id === payload.assignmentId) {
        return {
          ...assignment,
          shiftStart: payload.shiftStart,
          shiftEnd: payload.shiftEnd,
          isUpdated: true,
        };
      }
      return assignment;
    });

    // Persist assignment updates to localStorage
    // Store updates keyed by scheduleId to ensure updates apply to correct schedule
    const scheduleId = state.schedule?.scheduleId;
    if (scheduleId) {
      const persistedUpdates = Storage.get(STORAGE_KEY_SCHEDULE_ASSIGNMENTS) || {};
      if (!persistedUpdates[scheduleId]) {
        persistedUpdates[scheduleId] = {};
      }
      persistedUpdates[scheduleId][payload.assignmentId] = {
        shiftStart: payload.shiftStart,
        shiftEnd: payload.shiftEnd,
        isUpdated: true,
      };
      Storage.set(STORAGE_KEY_SCHEDULE_ASSIGNMENTS, persistedUpdates);
    }

    return {
      ...state,
      schedule: {
        ...state.schedule,
        assignments: updatedAssignments,
      },
    };
  },
};

export default handleActions(scheduleReducer, initialState) as any;
