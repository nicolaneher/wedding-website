const express = require('express');
const router = express.Router();

const fs = require('fs');
const { UnauthorizedError } = require('../utils/errorClasses');

router.get('/', (req, res, next) => {
  const session = req.session;
  
  if(!session) {
    return next(new UnauthorizedError());
  }

  if(session.user.privileges === "admin") {
    res.sendFile('adminPanel.html', { root: 'public' });
  } else {
    res.sendFile('index.html', { root: 'public' });
  }
  
});

module.exports = router;