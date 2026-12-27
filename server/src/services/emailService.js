const { Resend } = require('resend')
const { renderWelcome, renderPasswordReset } = require('./emailTemplates')

function isEmailConfigured() {
  return Boolean(process.env.RESEND_API_KEY)
}

async function sendEmail(message) {
  const resend = new Resend(process.env.RESEND_API_KEY)
  const { data, error } = await resend.emails.send({
    from: process.env.RESEND_FROM_EMAIL || 'onboarding@resend.dev',
    ...message
  })

  if (error) throw new Error(error.message || 'Failed to send email')
  return data
}

async function sendPasswordResetEmail(user, code) {
  return sendEmail({
    to: user.email,
    subject: 'Your Alertly reset code',
    html: renderPasswordReset({ name: user.name, code, minutes: 15 })
  })
}

async function sendWelcomeEmail(user) {
  // Email is optional. Without a key, registration works and no email is sent.
  if (!isEmailConfigured()) return null

  return sendEmail({
    to: user.email,
    subject: 'Welcome to Alertly!',
    html: renderWelcome({ name: user.name })
  })
}

module.exports = { isEmailConfigured, sendWelcomeEmail, sendPasswordResetEmail }
