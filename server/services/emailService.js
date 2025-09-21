const nodemailer = require('nodemailer');

class EmailService {
  constructor() {
    // Check if email credentials are configured
    this.isConfigured = process.env.EMAIL_USER && 
                       process.env.EMAIL_PASS && 
                       !process.env.EMAIL_USER.includes('your-gmail') &&
                       !process.env.EMAIL_PASS.includes('your-app-password');
                       
    if (this.isConfigured) {
      this.transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS
        }
      });
    } else {
      console.warn('Email service not configured. Please set EMAIL_USER and EMAIL_PASS in .env file');
    }
  }

  async sendLoginConfirmation(userEmail, userName) {
    if (!this.isConfigured) {
      console.log('\n📧 LOGIN CONFIRMATION EMAIL (DEMO MODE)');
      console.log('=' .repeat(50));
      console.log(`To: ${userEmail}`);
      console.log(`Subject: 🎉 Welcome to San#Loc - Login Successful!`);
      console.log(`Message: Hello ${userName}, you have successfully logged into your San#Loc account.`);
      console.log(`Login Time: ${new Date().toLocaleString()}`);
      console.log('=' .repeat(50));
      return { success: true, message: 'Email service not configured but login successful' };
    }

    const mailOptions = {
      from: process.env.EMAIL_FROM,
      to: userEmail,
      subject: '🎉 Welcome to San#Loc - Login Successful!',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: linear-gradient(135deg, #2563eb, #3b82f6); color: white; border-radius: 20px; overflow: hidden;">
          <div style="padding: 40px; text-align: center;">
            <h1 style="font-size: 2.5rem; font-weight: bold; margin-bottom: 20px; text-shadow: 0 2px 4px rgba(0,0,0,0.3);">San#Loc</h1>
            <p style="font-size: 1.2rem; margin-bottom: 30px; opacity: 0.9;">Secure your journey with smart safety</p>
            
            <div style="background: rgba(255,255,255,0.2); border-radius: 15px; padding: 30px; margin: 20px 0; backdrop-filter: blur(10px);">
              <h2 style="margin-bottom: 15px;">🎊 Login Successful!</h2>
              <p style="font-size: 1.1rem; margin-bottom: 10px;">Hello ${userName},</p>
              <p style="margin-bottom: 20px;">You have successfully logged into your San#Loc account. Welcome back to your digital travel companion!</p>
              
              <div style="background: rgba(255,255,255,0.1); border-radius: 10px; padding: 20px; margin: 20px 0;">
                <p style="margin: 0; font-size: 0.9rem; opacity: 0.8;">
                  🕒 Login Time: ${new Date().toLocaleString()}<br>
                  📧 Account: ${userEmail}
                </p>
              </div>
            </div>
            
            <div style="margin-top: 30px; font-size: 0.9rem; opacity: 0.7;">
              <p>Ready to create your Digital Tourist ID? Complete your profile to get started!</p>
              <p style="margin-top: 20px;">
                If this wasn't you, please contact our support team immediately.
              </p>
            </div>
          </div>
          
          <div style="background: rgba(0,0,0,0.2); padding: 20px; text-align: center; font-size: 0.8rem;">
            <p style="margin: 0; opacity: 0.8;">© 2024 San#Loc. All rights reserved.</p>
          </div>
        </div>
      `
    };

    try {
      await this.transporter.sendMail(mailOptions);
      console.log(`Login confirmation email sent to ${userEmail}`);
      return { success: true, message: 'Email sent successfully' };
    } catch (error) {
      console.error('Error sending login confirmation email:', error.message);
      return { success: false, message: 'Failed to send email', error: error.message };
    }
  }

  async sendWelcomeEmail(userEmail, userName) {
    if (!this.isConfigured) {
      console.log('\n📧 WELCOME EMAIL (DEMO MODE)');
      console.log('=' .repeat(50));
      console.log(`To: ${userEmail}`);
      console.log(`Subject: 🌟 Welcome to San#Loc - Your Journey Begins!`);
      console.log(`Message: Welcome ${userName}! Thank you for joining San#Loc. Your account has been created successfully.`);
      console.log(`Created: ${new Date().toLocaleDateString()}`);
      console.log('=' .repeat(50));
      return { success: true, message: 'Email service not configured but signup successful' };
    }

    const mailOptions = {
      from: process.env.EMAIL_FROM,
      to: userEmail,
      subject: '🌟 Welcome to San#Loc - Your Journey Begins!',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: linear-gradient(135deg, #2563eb, #3b82f6); color: white; border-radius: 20px; overflow: hidden;">
          <div style="padding: 40px; text-align: center;">
            <h1 style="font-size: 2.5rem; font-weight: bold; margin-bottom: 20px; text-shadow: 0 2px 4px rgba(0,0,0,0.3);">San#Loc</h1>
            <p style="font-size: 1.2rem; margin-bottom: 30px; opacity: 0.9;">Secure your journey with smart safety</p>
            
            <div style="background: rgba(255,255,255,0.2); border-radius: 15px; padding: 30px; margin: 20px 0; backdrop-filter: blur(10px);">
              <h2 style="margin-bottom: 15px;">🎉 Account Created Successfully!</h2>
              <p style="font-size: 1.1rem; margin-bottom: 10px;">Welcome ${userName}!</p>
              <p style="margin-bottom: 20px;">Thank you for joining San#Loc. Your account has been created and you're ready to start your digital travel journey!</p>
              
              <div style="background: rgba(255,255,255,0.1); border-radius: 10px; padding: 20px; margin: 20px 0;">
                <h3 style="margin-bottom: 15px;">✨ Next Steps:</h3>
                <ul style="text-align: left; padding-left: 20px; margin: 0;">
                  <li style="margin-bottom: 8px;">Log in to your account</li>
                  <li style="margin-bottom: 8px;">Complete your profile information</li>
                  <li style="margin-bottom: 8px;">Generate your Digital Tourist ID</li>
                  <li>Start your secure travel experience!</li>
                </ul>
              </div>
            </div>
            
            <div style="margin-top: 30px; font-size: 0.9rem; opacity: 0.7;">
              <p>Your account details:</p>
              <p>📧 Email: ${userEmail}</p>
              <p>📅 Created: ${new Date().toLocaleDateString()}</p>
            </div>
          </div>
          
          <div style="background: rgba(0,0,0,0.2); padding: 20px; text-align: center; font-size: 0.8rem;">
            <p style="margin: 0; opacity: 0.8;">© 2024 San#Loc. All rights reserved.</p>
          </div>
        </div>
      `
    };

    try {
      await this.transporter.sendMail(mailOptions);
      console.log(`Welcome email sent to ${userEmail}`);
      return { success: true, message: 'Welcome email sent successfully' };
    } catch (error) {
      console.error('Error sending welcome email:', error.message);
      return { success: false, message: 'Failed to send email', error: error.message };
    }
  }
}

module.exports = new EmailService();