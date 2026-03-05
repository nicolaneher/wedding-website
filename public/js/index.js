function logoutUser() {
  fetch('/logout', {
    method: 'POST'
  })
  .then(res => {
    if(res.status !== 400) {
      console.log(window.location);
      
      window.location.reload();
    }
  })
}

function initPage() {
  if(isSamsungBrowser()) {
    notifyUser();
  }
  startCountdown();
}


