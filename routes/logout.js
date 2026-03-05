const express = require('express');
const { AppError } = require('../utils/errorClasses');
const { logger } = require('../middleware/logger');
const router = express.Router();

router.post('/', (req, res, next) => {
  if(req.session) {
    const user = req.session.user.username;
    req.session.destroy((err) => {
      if(err) {
        return next(new AppError({message: 'Unable to logout', code: 'LOGOUT_FAILED'}));
      } else {
        res.status(200).send('Logout successful');

        logger.info({
          statusCode: 200,
          event: 'LOGOUT_SUCCESS',
          user: user,
          ip: req.ip
        });
      }
    });
  } else {
    res.status(200).end();
  }
});

module.exports = router;