export function validateEmail(email) {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email) ? null : 'Please enter a valid email address';
}

export function validatePhone(phone) {
  const re = /^[+]?[\d\s\-().]{7,15}$/;
  return re.test(phone) ? null : 'Please enter a valid phone number';
}

export function validateRequired(value, fieldName = 'This field') {
  if (!value || !String(value).trim()) return `${fieldName} is required`;
  return null;
}

export function validateMinLength(value, min, fieldName = 'This field') {
  if (!value || value.length < min) return `${fieldName} must be at least ${min} characters`;
  return null;
}

export function validatePasswordMatch(password, confirm) {
  if (password !== confirm) return 'Passwords do not match';
  return null;
}

export function getPasswordStrength(password) {
  if (!password) return { score: 0, label: '', color: '' };
  let score = 0;
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  if (password.length >= 12) score++;
  const levels = [
    { label: 'Very Weak', color: '#ef4444' },
    { label: 'Weak', color: '#f97316' },
    { label: 'Fair', color: '#eab308' },
    { label: 'Strong', color: '#22c55e' },
    { label: 'Very Strong', color: '#10b981' },
  ];
  return { score, label: levels[Math.min(score, 4)].label, color: levels[Math.min(score, 4)].color };
}

export function validateRegistrationForm(data) {
  const errors = {};
  const reqErr = validateRequired(data.student_id_num, 'Roll number');
  if (reqErr) errors.student_id_num = reqErr;
  const nameErr = validateRequired(data.name, 'Full name');
  if (nameErr) errors.name = nameErr;
  const emailErr = validateEmail(data.email);
  if (emailErr) errors.email = emailErr;
  const phoneErr = validatePhone(data.phone);
  if (phoneErr) errors.phone = phoneErr;
  const passErr = validateMinLength(data.password, 8, 'Password');
  if (passErr) errors.password = passErr;
  if (data.password !== data.confirmPassword) errors.confirmPassword = 'Passwords do not match';
  return errors;
}

export function validateLoginForm(data) {
  const errors = {};
  const emailErr = validateEmail(data.email);
  if (emailErr) errors.email = emailErr;
  const passErr = validateRequired(data.password, 'Password');
  if (passErr) errors.password = passErr;
  return errors;
}
