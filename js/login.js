// Login functionality
document.addEventListener('DOMContentLoaded', function() {
  const loginForm = document.getElementById('loginForm');
  const emailInput = document.getElementById('email');
  const passwordInput = document.getElementById('password');
  const loginBtn = document.getElementById('loginBtn');
  const forgotPasswordLink = document.getElementById('forgotPasswordLink');
  const forgotPasswordModal = document.getElementById('forgotPasswordModal');
  const resetPasswordForm = document.getElementById('resetPasswordForm');
  const cancelResetBtn = document.getElementById('cancelResetBtn');
  const resetEmailInput = document.getElementById('resetEmail');

  // Check if user is already logged in
  if (isAuthenticated()) {
    window.location.href = '/home';
    return;
  }

  loginForm.addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const email = emailInput.value.trim();
    const password = passwordInput.value;

    // Basic validation
    if (!email || !password) {
      showMessage('statusMessage', 'Please fill in all fields', 'error');
      return;
    }

    try {
      setLoading('loginBtn', true);
      hideMessage('statusMessage');

      const response = await login(email, password);
      
      if (response.success) {
        // Store token and user data
        setToken(response.token);
        setUser(response.user);
        
        showMessage('statusMessage', 'Login successful! Redirecting...', 'success');
        
        // Redirect based on profile completion
        setTimeout(() => {
          if (response.user.digitalIdCreated) {
            window.location.href = '/home';
          } else {
            window.location.href = '/profile';
          }
        }, 1500);
      }
    } catch (error) {
      showMessage('statusMessage', error.message, 'error');
    } finally {
      loginBtn.disabled = false;
      loginBtn.textContent = 'Login';
    }
  });

  // Forgot password functionality
  forgotPasswordLink.addEventListener('click', function(e) {
    e.preventDefault();
    // Pre-fill email if already entered
    resetEmailInput.value = emailInput.value;
    forgotPasswordModal.classList.remove('hidden');
  });

  // Cancel reset password
  cancelResetBtn.addEventListener('click', function() {
    forgotPasswordModal.classList.add('hidden');
  });

  // Handle reset password form submission
  resetPasswordForm.addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const email = resetEmailInput.value.trim();
    
    if (!email) {
      alert('Please enter your email address');
      return;
    }
    
    try {
      const sendResetBtn = document.getElementById('sendResetBtn');
      sendResetBtn.disabled = true;
      sendResetBtn.textContent = 'Sending...';
      
      // In a real application, this would send a reset link to the email
      // For now, we'll simulate a password reset by allowing the user to set a new password
      const response = await fetch(`${API_BASE_URL}/auth/reset-password-request`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email })
      });
      
      const result = await response.json();
      
      if (result.success) {
        // For demo purposes, we'll show a simple password reset form
        const newPassword = prompt('Enter your new password:');
        if (newPassword && newPassword.length >= 6) {
          const resetResponse = await fetch(`${API_BASE_URL}/auth/reset-password`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, newPassword })
          });
          
          const resetResult = await resetResponse.json();
          
          if (resetResult.success) {
            alert('Password reset successfully! You can now log in with your new password.');
            forgotPasswordModal.classList.add('hidden');
          } else {
            alert('Error resetting password: ' + (resetResult.message || 'Unknown error'));
          }
        } else if (newPassword) {
          alert('Password must be at least 6 characters long');
        }
      } else {
        alert('Error: ' + (result.message || 'Unknown error'));
      }
    } catch (error) {
      console.error('Reset password error:', error);
      alert('An error occurred while resetting your password');
    } finally {
      const sendResetBtn = document.getElementById('sendResetBtn');
      sendResetBtn.disabled = false;
      sendResetBtn.textContent = 'Send Reset Link';
    }
  });

  // Add enter key support
  [emailInput, passwordInput].forEach(input => {
    input.addEventListener('keypress', function(e) {
      if (e.key === 'Enter') {
        loginForm.dispatchEvent(new Event('submit'));
      }
    });
  });
});