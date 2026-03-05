const express = require('express');
const queryDatabase = require('../middleware/dbConnection').queryDatabase;
const hashPasswordWithSalt = require('../utils/passwordHashing').hashPasswordWithSalt;
const verifyPassword = require('../utils/passwordHashing').verifyPassword;
const validator = require('../utils/validator');
const { NotFoundError, UnauthorizedError, BadRequestError, AppError } = require('../utils/errorClasses');
const { logger } = require('../middleware/logger');
const router = express.Router();
require('dotenv').config();

router.post('/', (req, res, next) => {

  const username = req.body.username;
  const passphrase = req.body.passphrase;

  if(!username || !passphrase) {
    throw new UnauthorizedError({message: 'Username or password not provided', code: 'INVALID_CREDENTIALS'});
  }

  if(!validator.validateUsername(username)) {
    throw new BadRequestError({message: 'Username format invalid', code: 'BAD_FORMAT'});
  }

  queryDatabase(`SELECT * FROM public.logins WHERE LOWER(uid) = LOWER($1)`, username)
    .then(async data => {
      if (data.length === 0) {
        throw new NotFoundError({message: 'User not found', code: 'USER_NOT_FOUND'});
      }
      
      const hashedPassword = await hashPasswordWithSalt(passphrase, data[0].salt);
      const isPasswordValid = await verifyPassword(passphrase, data[0].password);
      if(!isPasswordValid) {
        throw new UnauthorizedError({message: 'Invalid username or password', code: 'INVALID_CREDENTIALS'});
      }

      req.session.user = {
        username: username,
        privileges: username.toLowerCase() === process.env.adminUsername ? "admin" : "guest",
      };

      res.status(200).send();

      logger.info({
        statusCode: 200,
        event: 'LOGIN_SUCCESS',
        user: username,
        ip: req.ip
      })
    })
    .catch(error => {
      if(error instanceof AppError) {
        return next(error);
      }
      
      return next(new AppError());
    });
});

module.exports = router;