export const REGISTRATION_STATUS = {
  PENDING: 'PENDING',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED',
};

export const ATTENDANCE_STATUS = {
  PRESENT: 'PRESENT',
  ABSENT: 'ABSENT',
  LATE: 'LATE',
  WAITING: 'WAITING',
};

export const REGISTRATION_STATUS_LABELS = {
  [REGISTRATION_STATUS.PENDING]: { text: 'Chờ duyệt', color: 'orange' },
  [REGISTRATION_STATUS.APPROVED]: { text: 'Đã duyệt', color: 'green' },
  [REGISTRATION_STATUS.REJECTED]: { text: 'Từ chối', color: 'red' },
};
