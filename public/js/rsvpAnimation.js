function animateFAHeart(event) {  
  const icon = event.target;

  if(icon) {
    icon.classList.add('fa-solid');
    icon.classList.add('shake-anim');
    setTimeout(() => {
      icon.classList.remove('shake-anim');
    }, 220);
  }

  const inputId = icon.parentElement.getAttribute("for");

  const input = document.getElementById(inputId);
  const inputs = document.getElementsByName(input.getAttribute('name'));
  
  const hearts = []
  
  inputs.forEach((input) => {
    hearts.push(input.parentElement.getElementsByClassName('fa-heart')[0]);
  });

  hearts.forEach(heart => {
    if(heart !== icon) {
      heart.classList.remove('fa-solid')
    }
  })
}