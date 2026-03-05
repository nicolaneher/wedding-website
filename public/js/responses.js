function loadUserInfo() {
  fetch(`/responses/info`)
    .then(res => res.json())
    .then(data => {
      const responseGridContent = document.querySelector('#response-grid tbody')
      
      responseInfo = data.responseInfo;

      responseInfo.forEach(guest => {
        const guestRow = document.createElement('tr');
        guestRow.classList.add('user-row');

        const nameCol = document.createElement('td');
        nameCol.classList.add('name-col');
        nameCol.innerText = guest.first_name + " " + guest.last_name;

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
  input.name = `rsvp-checkbox-${guest.first_name}`

  label.htmlFor = input.id;
  icon.classList.add("fa-regular");
  icon.classList.add("fa-heart");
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