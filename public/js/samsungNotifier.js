function isSamsungBrowser() {
  if(navigator.userAgent.match(/SAMSUNG|Samsung|SGH-[I|N|T]|GT-[I|N]|SM-[A|N|P|T|Z]|SHV-E|SCH-[I|J|R|S]|SPH-L/i)) {
    return true;
  }
  return false;
}

function notifyUser() {
  const dontRemindAgain = localStorage.getItem('dontRemindAgain');

  if(dontRemindAgain) {
    return;
  }

  const overlay = document.createElement('div');
  overlay.id = 'notification-overlay'
  overlay.className = 'notification-overlay';

  overlay.style.top = `${scrollY}px`

  const alert = document.createElement('div');
  alert.id = 'alert';
  alert.className = 'alert';

  const heading = document.createElement('h2');
  heading.innerHTML = "Samsung Internet erkannt!"

  const msg = document.createElement('p');
  msg.className = 'alert-txt';
  msg.innerHTML = "We have detected that you are using Samsung Internet to view this page. This may cause unwanted restrictions in the display of the page in Dark Mode. If you would like to use the page in Dark Mode, we recommend using a different browser such as Chrome or Edge.";

  const dontRemind = document.createElement('button');
  dontRemind.innerHTML = "Don't remind again";
  dontRemind.className = 'alert-btn';

  const accept = document.createElement('button');
  accept.innerHTML = "OK";
  accept.className = 'alert-btn';

  const btnRow = document.createElement('div');
  btnRow.className = 'alert-btn-row';

  function closeOverlay() {
    document.body.removeChild(overlay);
  }

  dontRemind.onclick = () => {
    localStorage.setItem('dontRemindAgain', true);
    closeOverlay();
  }
  accept.onclick = closeOverlay;
  overlay.onclick = (e) => {
    if(e.target === overlay) closeOverlay();
  }

  btnRow.appendChild(dontRemind);
  btnRow.appendChild(accept);

  alert.appendChild(heading);
  alert.appendChild(msg);
  alert.appendChild(btnRow);
  overlay.appendChild(alert);

  document.body.appendChild(overlay);
}