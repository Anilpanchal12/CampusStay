export const APP_NAME = import.meta.env.VITE_APP_NAME || 'HostelHub';
export const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';
export const VERSION = import.meta.env.VITE_VERSION || '2.0.0';

export const ROLES = {
  STUDENT: 'student',
  WARDEN: 'warden',
};

export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  FORGOT_PASSWORD: '/forgot-password',
  STUDENT_DASHBOARD: '/student/dashboard',
  STUDENT_ROOM: '/student/room',
  STUDENT_MESS: '/student/mess',
  STUDENT_FEES: '/student/fees',
  STUDENT_LEAVES: '/student/leaves',
  STUDENT_COMPLAINTS: '/student/complaints',
  STUDENT_PROFILE: '/student/profile',
  STUDENT_RECORDS: '/student/records',
  WARDEN_DASHBOARD: '/warden/dashboard',
  WARDEN_STUDENTS: '/warden/students',
  WARDEN_ROOMS: '/warden/rooms',
  WARDEN_MESS: '/warden/mess',
  WARDEN_FEES: '/warden/fees',
  WARDEN_LEAVES: '/warden/leaves',
  WARDEN_COMPLAINTS: '/warden/complaints',
  WARDEN_PROFILE: '/warden/profile',
  WARDEN_RECORDS: '/warden/records',
  WARDEN_PRESENCE: '/warden/presence',
  NOT_FOUND: '*',
};

export const MEAL_TYPES = ['Breakfast', 'Lunch', 'Dinner', 'All'];
export const DAYS_OF_WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
export const COMPLAINT_CATEGORIES = ['Electrical', 'Plumbing', 'Cleanliness', 'Internet', 'Security', 'Other'];
export const ROOM_PREFERENCES = ['Single Room', 'Double Sharing', 'Triple Sharing'];
export const FEE_TYPES = ['Room Rent', 'Mess Fee', 'Penalty'];
export const GENDERS = ['Male', 'Female'];

export const STATUS = {
  PENDING: 'Pending',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
  RESOLVED: 'Resolved',
  OPEN: 'Open',
  PAID: 'Paid',
  PRESENT: 'Present',
  ON_LEAVE: 'On Leave',
  ACTIVE: 'Active',
  DEACTIVATED: 'Deactivated',
  VACANT: 'Vacant',
  OCCUPIED: 'Occupied',
};

export const THEME = {
  LIGHT: 'light',
  DARK: 'dark',
};

export const SORT_MODES = [
  { value: 'name_asc', label: 'Name (A-Z)' },
  { value: 'name_desc', label: 'Name (Z-A)' },
  { value: 'roll_asc', label: 'Roll No (Asc)' },
  { value: 'roll_desc', label: 'Roll No (Desc)' },
];

export const BULK_ACTIONS = [
  { value: 'activate', label: 'Activate Selected' },
  { value: 'deactivate', label: 'Deactivate Selected' },
  { value: 'delete', label: 'Delete Selected' },
];
