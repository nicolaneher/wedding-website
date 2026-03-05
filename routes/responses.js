const express = require('express');
const queryDatabase = require('../middleware/dbConnection').queryDatabase;
const validator = require('../utils/validator');
const { NotFoundError, AppError } = require('../utils/errorClasses');
const router = express.Router();

router.get('/', (req, res) => {
  res.sendFile('responses.html', { root: 'public' });
});

router.get('/info', (req, res, next) => {
  queryDatabase(`SELECT users.uid, users.first_name, users.last_name, attendance.response FROM users LEFT JOIN attendance ON LOWER(users.uid) = LOWER(attendance.uid) AND users.first_name = attendance.first_name ORDER BY uid, gender`)
    .then((data) => {
      if (data.length === 0) {
        throw new NotFoundError({message: 'No entries found in database', code: 'ENTRIES_NOT_FOUND' });
      }

      const responseInfo = [];
      
      data.forEach((entry) => {
        responseInfo.push({
          first_name: entry.first_name,
          last_name: entry.last_name,
          response: entry.response
        });
      });

      res.status(200).send({ guestCount: data.length, responseInfo: responseInfo })
    })
    .catch(err => {
      if(err instanceof AppError) {
        return next(err);
      }
      return next(new AppError());
    })
});

module.exports = router;