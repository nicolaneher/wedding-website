const path = require('path');

function authMiddleware(req, res, next) {
  const session = req.session;

  if(!session || !session.user) {
    return sendPromptPage(res);
  }
  
  next();
}

function sendPromptPage(res) {
  res.setHeader('Content-Type', 'text/html');
  res.status(200).sendFile(path.join(__dirname, '../public/authPrompt.html'));
}

module.exports = authMiddleware;