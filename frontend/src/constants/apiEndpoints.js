const BASE = '/api/v1'

export const API = {
  AUTH: {
    REGISTER: `${BASE}/auth/register`,
    LOGIN: `${BASE}/auth/login`,
    REFRESH: `${BASE}/auth/refresh`,
    ME: `${BASE}/auth/me`,
    PASSWORD: `${BASE}/auth/password`,
  },
  MEMBERS: {
    LIST: `${BASE}/members`,
    DETAIL: (id) => `${BASE}/members/${id}`,
    STATS: (id) => `${BASE}/members/${id}/stats`,
  },
  MEMBERSHIPS: {
    LIST: `${BASE}/payments/memberships`,
    CREATE: `${BASE}/payments/memberships`,
    USE_SESSION: (id) => `${BASE}/payments/memberships/${id}/use-session`,
  },
  PAYMENTS: {
    LIST: `${BASE}/payments`,
    CREATE: `${BASE}/payments`,
  },
  EXERCISES: {
    LIST: `${BASE}/exercises`,
    DETAIL: (id) => `${BASE}/exercises/${id}`,
  },
  WORKOUTS: {
    LIST: `${BASE}/workouts`,
    DETAIL: (id) => `${BASE}/workouts/${id}`,
    CREATE: `${BASE}/workouts`,
    TEMPLATES: `${BASE}/workouts/templates`,
  },
  RECORDS: {
    LIST: `${BASE}/records`,
    DETAIL: (id) => `${BASE}/records/${id}`,
  },
  SCHEDULES: {
    LIST: `${BASE}/schedules`,
    AVAILABILITY: `${BASE}/schedules/availability`,
    AVAILABLE_SLOTS: `${BASE}/schedules/available-slots`,
    DETAIL: (id) => `${BASE}/schedules/${id}`,
    STATUS: (id) => `${BASE}/schedules/${id}/status`,
  },
  ATTENDANCE: {
    LIST: `${BASE}/attendance`,
    TODAY: `${BASE}/attendance/today`,
    MEMBER_STATS: (id) => `${BASE}/attendance/member/${id}/stats`,
  },
  BODY_RECORDS: {
    LIST: `${BASE}/body-records`,
    LATEST: (id) => `${BASE}/body-records/member/${id}/latest`,
  },
  ASSIGNMENTS: {
    LIST: `${BASE}/assignments`,
    DETAIL: (id) => `${BASE}/assignments/${id}`,
    SUBMIT: (id) => `${BASE}/assignments/${id}/submit`,
    FEEDBACK: (id) => `${BASE}/assignments/${id}/feedback`,
    VIDEOS: `${BASE}/assignments/videos`,
  },
  CHAT: {
    ROOMS: `${BASE}/chat/rooms`,
    MESSAGES: (roomId) => `${BASE}/chat/rooms/${roomId}/messages`,
    SEND: `${BASE}/chat/messages`,
  },
  NOTIFICATIONS: {
    LIST: `${BASE}/notifications`,
    READ: (id) => `${BASE}/notifications/${id}/read`,
    READ_ALL: `${BASE}/notifications/read-all`,
  },
  DASHBOARD: {
    TRAINER: `${BASE}/dashboard/trainer`,
    MEMBER: `${BASE}/dashboard/member`,
  },
  UPLOAD: {
    IMAGE: `${BASE}/upload/image`,
    VIDEO: `${BASE}/upload/video`,
  },
}
