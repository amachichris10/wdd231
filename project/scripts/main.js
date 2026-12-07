const navButton = document.querySelector('#ham-btn');
const navBar = document.querySelector('#nav-bar')
const year = document.querySelector('#current-year');
const today = new Date();
const lastModified = document.querySelector('#last-modified')

navButton.addEventListener('click', () => {
    navButton.classList.toggle('show');
    navBar.classList.toggle('show');
});

year.innerHTML = `&copy; ${today.getFullYear()}`;
lastModified.innerHTML = `Last Modified: ${document.lastModified}`
