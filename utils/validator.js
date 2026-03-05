const express = require('express');

function validateUsername(username) {
  const validUsername = /^[a-zA-Z]+\d{2}$/g;
  const isValid = validUsername.test(username);
  return isValid;
}

module.exports = {validateUsername};