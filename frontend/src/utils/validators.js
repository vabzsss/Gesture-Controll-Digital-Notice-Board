export const validateEmail = (email) => {
  if (!email || !email.trim()) return 'Email is required';
  const emailRegex = /^\S+@\S+\.\S+$/;
  if (!emailRegex.test(email.trim())) return 'Please enter a valid email address';
  return null;
};

export const validatePassword = (password) => {
  if (!password || !password.trim()) return 'Password is required';
  return null;
};

export const validateNoticeForm = (formData) => {
  const errors = {};

  if (!formData.title || !formData.title.trim()) {
    errors.title = 'Notice title is required';
  } else if (formData.title.trim().length < 3) {
    errors.title = 'Title must be at least 3 characters long';
  } else if (formData.title.trim().length > 200) {
    errors.title = 'Title cannot exceed 200 characters';
  }

  if (!formData.description || !formData.description.trim()) {
    errors.description = 'Notice description is required';
  } else if (formData.description.trim().length < 5) {
    errors.description = 'Description must be at least 5 characters long';
  }

  if (formData.expiryDate) {
    const d = new Date(formData.expiryDate);
    if (isNaN(d.getTime())) {
      errors.expiryDate = 'Please select a valid date';
    }
  }

  return {
    errors,
    isValid: Object.keys(errors).length === 0
  };
};

