//////////picturePage implementation for Server-Side Pagination//////////

let currentPage = 1;
let totalPages = 1;

function initializePage() {
  setEventListeners();
  getImages(currentPage);
  renderPagination();
}

function isMobile() {
  const regex = /Mobi|Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i;
  return regex.test(navigator.userAgent);
}

function setEventListeners() {
  document.getElementById('img-form').addEventListener('submit', async function (e) {
    e.preventDefault();

    const form = e.currentTarget;
    const spinner = document.getElementById('loading-spinner');
    const fileInput = document.getElementById('file');
    const files = Array.from(fileInput.files);

    if (files.length === 0) {
      return;
    }

    const uploadInfo = document.querySelector('.upload-info');
    const totalFiles = files.length;
    let uploadedFiles = 0;
    let failedUploads = 0;

    spinner.style.display = 'inline';
    uploadInfo.textContent = `0 / ${totalFiles} files uploaded`;
    
    for (const file of files) {
      const formData = new FormData();
      formData.append('file', file);

      try {
        const res = await fetch(form.action, {
          method: 'POST',
          body: formData
        });

        if (res.ok) {
          uploadedFiles++;
        } else {
          failedUploads++;
          console.error(`Failed to upload file: ${file.name}`);
        }
        uploadInfo.textContent = `${uploadedFiles} / ${totalFiles} files uploaded`;
        if(failedUploads > 0) {
          uploadInfo.textContent += ` (${failedUploads} failed)`;
        }
      } catch (error) {
        console.error(`Error uploading file: ${file.name}`, error);
      }

    }

    spinner.style.display = 'none';
    getImages(currentPage);
    renderPagination();
    fileInput.value = '';
  });
}

function displayUploadInfo() {
  const fileInput = document.getElementById('file');
  const label = document.querySelector('.upload-info');
  const files = fileInput.files;
  if (files.length === 0) {
    label.textContent = '0 file selected';
  } else if (files.length === 1) {
    label.textContent = `1 file selected: ${files[0].name}`;
  } else {
    label.textContent = `${files.length} files selected`;
  }
}

function getImages(page) {
  let imgResolution = 256;
  if(isMobile()) {
     imgResolution = 256;
  } else {
    imgResolution = 512;
  }
  
  fetch(`/pictures/imageData?page=${page}`)
    .then(res => res.json())
    .then(data => {      
      const grid = document.getElementById('img-grid');
      grid.innerHTML = '';
      data.data.forEach(img => {
        if(img.fileType === 'image') {
          const imgElem = document.createElement('img');
          imgElem.src = img.thumbnailUrl + `?${imgResolution}`;
          imgElem.alt = '';
          imgElem.className = img.isMyFile ? 'img-upload my-file' : 'img-upload';
          imgElem.title = img.fileName;
          imgElem.id = img.fileName;
          imgElem.onclick = () => magnifyImage(img.fileName, img.isMyFile, img.fileType);
          grid.appendChild(imgElem)
        } else {
          const videoContainer = document.createElement('div');
          videoContainer.className = 'video-container'
          const videoElem = document.createElement('video');
          videoElem.src = `${img.imgUrl}#t=0.1`;
          videoElem.className = img.isMyFile ? 'video-upload my-file' : 'video-upload';
          videoElem.title = img.fileName;
          videoElem.id = img.fileName;
          videoElem.onclick = () => magnifyImage(img.fileName, img.isMyFile, img.fileType);
          const playButton = document.createElement('i');
          playButton.className = 'fa-solid fa-play'
          playButton.onclick = () => magnifyImage(img.fileName, img.isMyFile, img.fileType);
          videoContainer.appendChild(videoElem);
          videoContainer.appendChild(playButton);
          grid.appendChild(videoContainer);
        }
      });

      currentPage = data.currentPage;
      totalPages = data.totalPages;

      renderPagination(currentPage, totalPages);
    })
    .catch(err => {
      console.log('Error fetching images: ', err);
      grid.innerHTML = '<p>Failed to load images.</p>';
    });
}

function magnifyImage(filename, myFile, fileType) {
  console.log(`magnifyImage: ${filename}`);
  
  const imgSrc = `/media/uploads/${filename}`;

  const overlay = document.createElement('div');
  overlay.id = 'img-overlay'
  overlay.className = 'img-overlay';

  overlay.style.position = 'absolute';
  overlay.style.top = `${scrollY}px`

  let bigImg;
  if(fileType === 'image') {
    bigImg = document.createElement('img');
    bigImg.src = imgSrc;
    bigImg.className = 'img-fullscreen';
  } else if(fileType === 'video') {
    bigImg = document.createElement('video');
    bigImg.src = imgSrc;
    bigImg.className = 'img-fullscreen';
    bigImg.controls = true;
  }


  let deleteBtn;

  if(myFile) {
    deleteBtn = document.createElement('button');
    deleteBtn.className = 'img-delete-btn';
    trashIcon = document.createElement('i');
    trashIcon.className = "fa-solid fa-trash";
    deleteBtn.appendChild(trashIcon);
    deleteBtn.onclick = () => deleteImage(filename);
  }

  const closeBtn = document.createElement('button');
  closeBtn.className = 'img-close-btn';
  closeBtn.textContent = 'x';

  function closeOverlay() {
    document.body.removeChild(overlay);
  }

  closeBtn.onclick = closeOverlay;
  overlay.onclick = function(e) {
    if (e.target === overlay) closeOverlay();
  };

  overlay.appendChild(bigImg);
  if(myFile) {
    overlay.appendChild(deleteBtn);
  }
  overlay.appendChild(closeBtn);
  document.body.appendChild(overlay);
}

function getPagination(currentPage, totalPages, maxVisiblePages) {
  const pages = [];

  if(totalPages <= maxVisiblePages) {
    for(let i = 1; i <= totalPages; i++) {
      pages.push(i);
    }
    return pages;
  }

  const delta = Math.floor((maxVisiblePages - 4 / 2));
  const range = [];
  const result = [1];

  let left = currentPage - delta;
  let right = currentPage + delta;

  if (left < 2) {
    right += (2 - left);
    left = 2;
  }

  if (right > totalPages - 1) {
    left -= right - totalPages + 1;
    right = totalPages - 1;
  }

  left = Math.max(left, 2);
  right = Math.min(right, totalPages - 1);

  for(let i = left; i <= right; i++) {
    range.push(i);
  }

  if (left > 2) result.push('...');
  result.push(...range);
  if (right < totalPages - 1) result.push('...');
  result.push(totalPages);

  return result;
}

function getMaxVisiblePages() {
  const width = window.innerWidth;
  if(width < 500) return 3;
  if(width < 800) return 4;
  return 4;
}

function renderPagination(currentPage, totalPages) {
  const maxPages = getMaxVisiblePages();
  const pages = getPagination(currentPage, totalPages, maxPages);
  const paginationContainer = document.getElementById('pagination-bar');

  paginationContainer.innerHTML = '';

  pages.forEach(page => {
    const btn = document.createElement('a');
    btn.classList.add('pagination-page')
    btn.textContent = page;

    if(page === '...') {
      btn.classList.add('dots');
      btn.style.pointerEvents = 'none';
    } else {
      if(page === currentPage) {
        btn.classList.add('current-page');
        btn.style.pointerEvents = 'none';
      }
      btn.addEventListener('click', () => getImages(page));
    }

    paginationContainer.appendChild(btn);
  });
}

function deleteImage(filename) {
  fetch('/pictures', {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({filename: filename})
  })
  .then(res => {
    console.log(res.status);
    if(res.status === 200) {
      const overlay = document.getElementById('img-overlay');

      if(overlay) {
        document.body.removeChild(overlay);
      }
      getImages(currentPage);
    }
  })
}