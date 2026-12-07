const data = new URLSearchParams(window.location.search);
const options = {
    month: "long",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true 
}
const timeStamp = data.get('current-time-stamp');
const dateObject = new Date(timeStamp);

document.querySelector('#form-information').innerHTML = `
    <p>Name: ${data.get('full-name')}</p>
    <p>Email: ${data.get('email')}</p>
    <p>Date of Arrival: ${data.get('arrival')}</p>
    <p>Number of Travelers: ${data.get('num-of-travelers')}</p>
`;