const express = require('express');
const router = express.Router();
const fileUpload = require('express-fileupload');
const sharp = require('sharp');
const fs = require('fs');
const { NotFoundError, UnauthorizedError, AppError, BadRequestError } = require('../utils/errorClasses');
const { logger } = require('../middleware/logger');


router.get('/', (req, res, next) => {
  fs.readFile('./public/pictures.html', 'utf-8', (err, html) => {


    if (err) {
      return next(new AppError());
    }

    res.status(200).send(html);
  })
});

router.post('/', async (req, res, next) => {
  if (!req.files || !req.files.file) {
    return next(new BadRequestError({message: 'No files were uploaded', code: 'NO_FILES_UPLOADED'}));
  }

  let files = req.files.file;

  const author = req.session.user.username.toLowerCase();

  if (!Array.isArray(files)) {
    files = [files];
  }

  try {
    await Promise.all(files.map(file => {
      const filename = author + "_" + file.name;

      if(!fs.existsSync(`./public/resources/uploadedImages/${filename}`)) {
        return file.mv(`./public/resources/uploadedImages/${filename}`);
      }
    }));

    res.status(200).send(`${files.length} files uploaded successfully!`)
  } catch (err) {
    return next(new AppError({message: 'Error uploading files', code: 'UPLOAD_ERROR'}));
  }

  logger.info({
    statusCode: 200,
    event: 'FILE_UPLOAD_SUCCESS',
    user: author,
    ip: req.ip
  });
});

router.get('/imageData', (req, res, next) => {
  const page = parseInt(req.query.page) || 1;
  const pageSize = 50;

  const dir = './public/resources/uploadedImages/';
  fs.readdir(dir, { withFileTypes: true }, (err, files) => {
    if(err) {
      console.log("Read dir error: ", err);
      return next(new AppError({message: 'Could not read images directory'}));
    }

    const imageFiles = files.filter(file => {
      return file.isFile() && /\.(jpg|jpeg|png|gif|webp|mp4|mov|avi|wmv|mkv|m4v)$/i.test(file.name);
    });

    const imageDataPromises = imageFiles.map(file => {
      const filePath = dir + file.name;
      const author = file.name.split('_')[0];
      const isMyFile = author === req.session.user.username.toLowerCase();
      const fileType = /\.(jpg|jpeg|png|gif|webp)$/i.test(file.name) ? 'image' : 'video';
      
      return new Promise((resolve, reject) => {
        fs.stat(filePath, (err, stats) => {
          if (err) return reject(err);
          resolve({
            thumbnailUrl: `/pictures/thumbnail/${file.name}`,
            imgUrl: `/media/uploads/${file.name}`,
            uploadTime: stats.birthtime,
            fileName: file.name,
            fileType: fileType,
            author: author,
            isMyFile: isMyFile
          });
        });
      });
    });

    Promise.all(imageDataPromises)
      .then(imageData => {
        imageData.sort((a, b) => b.uploadTime - a.uploadTime);

        const totalItems = imageData.length;
        const totalPages = Math.ceil(totalItems / pageSize);
        const startIndex = (page - 1) * pageSize;
        const paginatedData = imageData.slice(startIndex, startIndex + pageSize);

        res.status(200).json({
          data: paginatedData,
          currentPage: page,
          totalItems,
          totalPages,
          hasNextPage: page < totalPages,
          hasPrevPage: page > 1
        });
      })
      .catch(err => {
        console.log(err);
        return next(new AppError({message: 'Could not get image stats'}));
      });
  });
});

router.get('/thumbnail/:imageName', async (req, res, next) => {
  const imageName = req.params.imageName;
  const resolution = parseInt(req.query.resolution) || 256;
  

  try {
    const thumbnail = await sharp(`./public/resources/uploadedImages/${imageName}`, { failOn: 'truncated'})
      .resize(resolution, resolution, {
        fit: 'inside',
      })
      .rotate()
      .toBuffer();

    res.status(200).send(thumbnail);
  } catch (err) {
    return next(new AppError({message: `Error generating thumbnail.\nError: ${err.message}`}));
  }
});

router.delete('/', (req, res, next) => {
  const filename = req.body.filename;
  const dir = `./public/resources/uploadedImages/${filename}`;

  if(fs.existsSync(dir)) {
    const author = filename.split('_')[0];
    const requester = req.session.user.username;
    if(author.toLowerCase() === requester.toLowerCase()) {
      try {
        fs.rmSync(dir);
      }
      catch(err) {
        return next(new AppError({message: err.message}));
        // return next(new NotFoundError({message: "File doesn't exist", code: 'FILE_NOT_EXISTS'}));
      }
    } else {
      return next(new UnauthorizedError({message: "Missing privileges to delete this image", code: 'MISSING_PRIVILEGES' }));
    }
  } else {
    return next(new NotFoundError({message: "File doesn't exist", code: 'FILE_NOT_EXISTS'}));
  }

  res.status(200).send();

  logger.info({
    statusCode: 200,
    event: 'FILE_DELETION_SUCCESS',
    user: req.session.user.username,
    filePath: dir,
    ip: req.ip
  });
});

module.exports = router;