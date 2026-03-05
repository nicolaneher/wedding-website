const express = require('express');
const router = express.Router();

const fs = require('fs');
const { AppError } = require('../utils/errorClasses');


router.get('/', (req, res, next) => {  
  fs.readFile('./public/placeholder.html', 'utf-8', (err, html) =>  {

    if(err) {
      return next(new AppError());
    }

    res.status(200).send(html);

  })
});

module.exports = router;