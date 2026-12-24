import type { PartyStatus } from '../api/types';

/** The four things a host can do to a party. */
export type PartyAction = 'notify' | 'seat' | 'no-show' | 'cancel';

/**
 * Which actions are legal from a given status (spec 5.2).
 *
 * The host console uses this to decide which buttons exist. It is not the
 * enforcement point: the service rejects an illegal transition with a 409
 * whatever the UI shows.
 */
const LEGAL: Record<PartyStatus, PartyAction[]> = {
  WAITING: ['notify', 'seat', 'cancel'],
  NOTIFIED: ['seat', 'no-show', 'cancel'],
  SEATED: [],
  NO_SHOW: [],
  CANCELLED: [],
};

export function legalActions(status: PartyStatus): PartyAction[] {
  return LEGAL[status];
}

export function isLegal(status: PartyStatus, action: PartyAction): boolean {
  return LEGAL[status].includes(action);
}

export const ACTION_LABELS: Record<PartyAction, string> = {
  notify: 'Notify',
  seat: 'Seat',
  'no-show': 'No-show',
  cancel: 'Cancel',
};

/** The status an action produces, for error messages and optimistic reads. */
export const ACTION_RESULT: Record<PartyAction, PartyStatus> = {
  notify: 'NOTIFIED',
  seat: 'SEATED',
  'no-show': 'NO_SHOW',
  cancel: 'CANCELLED',
};

export const STATUS_LABELS: Record<PartyStatus, string> = {
  WAITING: 'Waiting',
  NOTIFIED: 'Called',
  SEATED: 'Seated',
  NO_SHOW: 'No-show',
  CANCELLED: 'Cancelled',
};
