const { Resend } = require('resend')

function escapeHtml(value = '') {
  return String(value).replace(/[&<>"']/g, (character) => {
    const entities = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }

    return entities[character]
  })
}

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
    text: `Hi ${user.name},

Your password reset code is ${code}. It works for 15 minutes.

If you did not ask for it, you can ignore this email. Your password stays the same.

The Alertly Team`
  })
}

async function sendWelcomeEmail(user) {
  // Email is optional. Without a key, registration works and no email is sent.
  if (!isEmailConfigured()) return null

  const firstName = user.name?.split(' ')[0] || 'there'

  return sendEmail({
    to: user.email,
    subject: 'Welcome to Alertly!',
    html: `
      <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
        <h2>Welcome to Alertly, ${escapeHtml(firstName)}!</h2>

        <p>
          Thank you for joining Alertly and becoming part of our community.
        </p>

        <p>
          Alertly helps you stay informed and aware of your surroundings.
          Together, we can build a safer and more informed community.
        </p>

        <h3>Stay informed. Stay aware. Stay safe.</h3>
        
        <p>Because feeling safe should never be a privilege.</p>
        <p>Stay safe! ❤️</p>

        <p><strong>The Alertly Team</strong></p>
      </div>
    `,
    text: `Welcome to Alertly, ${firstName}!

Thank you for joining Alertly and becoming part of our community.

Alertly helps you stay informed and aware of your surroundings.

Because feeling safe should never be a privilege.

Stay informed. Stay aware. Stay safe.

Stay safe! ❤️

The Alertly Team`
  })
}

module.exports = { isEmailConfigured, sendWelcomeEmail, sendPasswordResetEmail }
