window.onscroll = function() {animateHeader()};
window.addEventListener('DOMContentLoaded', adjustMargin);
window.addEventListener('resize', adjustMargin);

let darkMode = false;

if(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
  darkMode = true;
}

window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => {
  darkMode = e.matches ? true : false;
  animateHeader();
})

function isMobile() {
  const regex = /Mobi|Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i;
  return regex.test(navigator.userAgent);
}

function animateHeader() {
  if(document.body.scrollTop > 20 || document.documentElement.scrollTop > 20) {
    document.getElementById("header").style.backgroundColor = darkMode ? "rgba(0, 0, 0, .6)" : "rgba(117, 132, 111, .6)";
    document.getElementById("header").style.padding = "5px";
    // adjustMargin();
  } else {
    document.getElementById("header").style.backgroundColor = darkMode ? "rgba(0, 0, 0, 1)" : "rgba(117, 132, 111, 1)";
    document.getElementById("header").style.padding = isMobile() ? "20px" : "40px";
    // adjustMargin();
  }
}

function adjustMargin() {
  const header = document.getElementById('header');
  const nextElement = document.getElementById('main-container');
  if(!header || !nextElement) return;

  const headerHeight = header.offsetHeight;
  nextElement.style.marginTop = headerHeight + 20 + 'px';
}