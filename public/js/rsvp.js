function loadUserInfo() {
  fetch(`/rsvp/response`)
    .then(res => res.json())
    .then(data => {
      const contentArea = document.getElementById('content-area');
      const isSingleGuest = data.guestCount === 1;
      const text = `bitte ${isSingleGuest ? 'teile' : 'teilt'} uns hier mit, ob ${isSingleGuest ? 'du' : 'ihr'} kommen ${isSingleGuest ? 'kannst' : 'könnt'}. ${isSingleGuest ? 'Deine' : 'Eure'} Rückmeldung ${isSingleGuest ? 'kannst du' : 'könnt ihr'} jederzeit wieder über diese Seite anpassen.`;
      console.log(data.guests);
      
      contentArea.innerText = data.welcomeString + text;

      const responseGridContent = document.querySelector('#response-grid tbody')
      
      responseInfo = data.responseInfo;

      responseInfo.forEach(guest => {
        const guestRow = document.createElement('tr');
        guestRow.classList.add('user-row');

        const nameCol = document.createElement('td');
        nameCol.classList.add('name-col');
        nameCol.innerText = guest.first_name;

        const yesCol = createAttendanceEntry(guest, "yes")
        const noCol = createAttendanceEntry(guest, "no")

        guestRow.append(nameCol);
        guestRow.append(yesCol);
        guestRow.append(noCol);
        responseGridContent.append(guestRow);
      })
      
    });
}

function createAttendanceEntry(guest, attendanceType) {  
  const attendCol = document.createElement('td');
  const input = document.createElement('input');
  const label = document.createElement('label');
  const icon = document.createElement('i');

  input.type = "radio";
  input.id = `rsvp-${guest.first_name}-${attendanceType}`;
  input.name = `rsvp-checkbox-${guest.first_name}`
  input.value = JSON.stringify({guest: guest.first_name, response: attendanceType});

  label.htmlFor = input.id;
  label.onclick = sendResponse;
  label.value = guest.first_name;
  icon.classList.add("fa-regular");
  icon.classList.add("fa-heart");
  icon.dataset.firstName = guest.first_name;
  icon.dataset.response = attendanceType;
  if(guest.response === attendanceType) {
    input.checked = true;
    icon.classList.add("fa-solid");
  }
  icon.name = input.id;
  label.append(icon);
  attendCol.append(input);
  attendCol.append(label);

  return attendCol;
}

async function sendResponse(event) {
  animateFAHeart(event);

  const userName = event.target.dataset.firstName;
  const attendance = event.target.dataset.response;
  
  const response = {guest: userName, response: attendance};

  fetch('/rsvp', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(response)
  })
  .then(async res =>  {
    const data = await res.json();

    if(res.status !== 200) {
      throw data;
    }
    return data;
  })
  .then(data => {
    const statusDiv = document.getElementById('status-div');
    if(statusDiv) {
      statusDiv.style.display = 'block';
      statusDiv.innerHTML = "Response sent successfully";
      setTimeout(() => {
        statusDiv.style.display = 'none';
        statusDiv.innerHTML = "";
      }, 3000);
    }
  })
  .catch(data => {
    const statusDiv = document.getElementById('status-div');
    if(statusDiv) {
      statusDiv.style.display = 'block';
      statusDiv.innerHTML = `Error sending the response.\nError message: ${data.message}`;
      setTimeout(() => {
        statusDiv.style.display = 'none';
        statusDiv.innerHTML = "";
      }, 10000);
    }
  });


}