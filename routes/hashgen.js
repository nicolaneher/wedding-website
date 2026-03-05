const express = require('express');
const router = express.Router();

router.get('/', (req, res) => {
  const hashPassword = require('../utils/passwordHashing').hashPassword;

  // specify password you want to hash here
  hashPassword('').then((ret) => {
    res.json(ret)
  })
});

module.exports = router;