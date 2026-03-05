const express = require('express');
const fs = require('fs');
const queryDatabase = require('../middleware/dbConnection').queryDatabase;
const validator = require('../utils/validator');
const { NotFoundError, AppError, UnauthorizedError, BadRequestError } = require('../utils/errorClasses');
const { logger } = require('../middleware/logger');
const router = express.Router();

router.get('/', (req, res, next) => {
  fs.readFile('./public/rsvp.html', 'utf-8', (err, html) =>  {

    if(err) {
      return next(new AppError());
    }

    res.status(200).send(html);
  })
});

router.get('/response', (req, res, next) => {
  const username = req.session.user.username;

  if (!username) {
    throw new UnauthorizedError({message: 'Username not provided', code: 'INVALID_USERNAME'});
  }

  if (!validator.validateUsername(username)) {
    throw new BadRequestError({message: 'Username format invalid', code: 'BAD_FORMAT'});
  }

  queryDatabase(`SELECT users.uid, users.first_name, users.gender, attendance.response FROM users LEFT JOIN attendance ON LOWER(users.uid) = LOWER(attendance.uid) AND users.first_name = attendance.first_name WHERE LOWER(users.uid) = LOWER ($1) ORDER BY gender`, username)
    .then((data) => {
      if (data.length === 0) {
        throw new NotFoundError({message: 'User not found', code: 'USER_NOT_FOUND'});
      }

      const femaleGuests = data.filter((e) => e.gender === "female");

      const maleGuests = data.filter((e) => e.gender === "male");      

      let femaleWelcome = welcomeBuilder("Liebe", femaleGuests);
      let maleWelcome = welcomeBuilder("Lieber", maleGuests);

      if(femaleWelcome !== "" && maleWelcome !== "") {
        maleWelcome = maleWelcome.at(0).toLowerCase() + maleWelcome.slice(1);
      }

      const welcomeString = femaleWelcome + maleWelcome;

      const responseInfo = [];
      
      data.forEach((entry) => {
        responseInfo.push({
          first_name: entry.first_name,
          response: entry.response
        });
      });

      return res.status(200).send({ welcomeString: welcomeString, guestCount: data.length, responseInfo: responseInfo })
    })
    .catch(err => {
      if(err instanceof AppError) {
        return next(err);
      }
      return next(new AppError());
    });
});

router.post('/', async (req, res, next) => {
  const response = req.body;

  const guest = response.guest;
  const attends = response.response;

  if(guest && (attends ===  'yes' || attends ===  'no')) {
    try {
      const result = await queryDatabase(`INSERT INTO public.attendance(uid, first_name, response) SELECT LOWER($1), $2, $3 FROM public.users WHERE LOWER(users.uid) = LOWER($1) AND users.first_name = $2 ON CONFLICT (uid, first_name) DO UPDATE SET uid = LOWER($1), first_name = $2, response = $3 RETURNING uid;`, [req.session.user.username, guest, attends]);
      
      if(result.length === 0) {
        return next(new NotFoundError({
          message: `Guest ${guest} not found`,
          code: 'USER_NOT_FOUND'
        }));
      }
    } catch(err) {
      return next(new AppError());
    };
  } else if(attends !== null) {
    return next(new BadRequestError({message: 'Malformed request sent', code: 'MALFORMED_REQUEST'}));
  }

  res.status(200).send( {guest: guest, response: attends} );

  logger.info({
    statusCode: 200,
    event: 'ATTENDANCE_RESPONSE_SUCCESS',
    user: guest,
    response: attends,
    ip: req.ip
  });
  
});

function welcomeBuilder(greeting, userData) {
  let buffer = "";
  userData.forEach((e, index) => {
    if (buffer === "") {
      buffer += greeting + " ";
    } else if (index === (userData.length - 1)) {
      buffer += " & ";
    } else {
      buffer += ", ";
    }
    buffer += e.first_name;
  });
  if (userData.length > 0) buffer += ", ";
  return buffer;
}

module.exports = router;