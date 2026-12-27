const fs = require('fs');
const path = require('path');
const Handlebars = require('handlebars');

const templatesDirectory = path.join(__dirname, '../templates');

function compile(name) {
  const source = fs.readFileSync(path.join(templatesDirectory, `${name}.hbs`), 'utf8');
  return Handlebars.compile(source, { strict: true });
}

Handlebars.registerPartial('layout', compile('layout'));

// {{name}} escapes HTML, so a user's name cannot add markup to an email
module.exports = {
  renderWelcome: compile('welcome'),
  renderPasswordReset: compile('password-reset')
};
