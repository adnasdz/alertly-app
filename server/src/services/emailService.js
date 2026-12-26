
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

async function sendWelcomeEmail(user) {
  const apiKey = process.env.RESEND_API_KEY
  if (!apiKey) {
    throw new Error('RESEND_API_KEY is missing from .env')
  }

  const resend = new Resend(apiKey)

  const firstName = user.first_name || user.firstName || 'there'

  const { data, error } = await resend.emails.send({
    from: process.env.RESEND_FROM_EMAIL || 'onboarding@resend.dev',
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
        
        <p>Because feeling safe shuld never be a privilage.</p>
        <p>Stay safe! ❤️</p>

        <p><strong>The Alertly Team</strong></p>
      </div>
    `,
    text: `Welcome to Alertly, ${firstName}!

Thank you for joining Alertly and becoming part of our community.

Alertly helps you stay informed and aware of your surroundings.

Because feeling safe shuld never be a privilage.

Stay informed. Stay aware. Stay safe.

Stay safe! ❤️

The Alertly Team`
  })

  if (error) {
    throw new Error(error.message || 'Failed to send welcome email')
  }

  return data
}

module.exports = { sendWelcomeEmail }
