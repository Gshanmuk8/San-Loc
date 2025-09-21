const { body, validationResult } = require('express-validator');

// Test email normalization
const testEmail = 'gshanmukhasriram3@gmail.com';

console.log('Original email:', testEmail);

// Simulate the validation process
const validateLogin = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email')
];

// Create a mock request object
const req = {
  body: {
    email: testEmail,
    password: 'testpassword'
  }
};

console.log('Before validation:', req.body.email);

// Apply the same normalization that happens in the route
const normalizedEmail = testEmail.toLowerCase().trim();
console.log('After normalization:', normalizedEmail);

// Check if they're different
if (testEmail !== normalizedEmail) {
  console.log('⚠️ Email was changed during normalization!');
  console.log('Original:', testEmail);
  console.log('Normalized:', normalizedEmail);
} else {
  console.log('✅ Email normalization did not change the email');
}