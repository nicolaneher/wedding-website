const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const { BadRequestError, NotFoundError, UnsupportedMediaTypeError } = require('../utils/errorClasses');

router.get(/^\/(.+)$/, (req, res) => {
  const requestedPath = req.params[0];

  const normalizedPath = path.posix.normalize(requestedPath);

  if(normalizedPath.startsWith('..') || path.isAbsolute(normalizedPath)) {
    throw new BadRequestError({message: 'Invalid path', code: 'INVALID_PATH'});
  }

  const [type, ...rest] = normalizedPath.split('/');
  const filePath = rest.join('/');

  if(!filePath) {
    throw new NotFoundError({message: 'Path not found', code: 'PATH_NOT_FOUND'});
  }
  
  let internalRedirect;

  if(type === 'resources') {
    internalRedirect = `/internal-resources/${filePath}`;
  } else if(type === 'uploads') {
    internalRedirect = `/internal-uploads/${filePath}`;
  } else {
    throw new UnsupportedMediaTypeError({message: 'Invalid media type', code: 'INVALID_MEDIA_TYPE'});
  }

  res.set('X-Accel-Redirect', internalRedirect);
  res.status(200).end();
});

module.exports = router;