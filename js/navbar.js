
const header = document.querySelector(".header-nav");
let lastScrollY = window.scrollY;

window.addEventListener("scroll", () => {
    const currentScrollY = Math.max(window.scrollY, 0);
    if (Math.abs(currentScrollY - lastScrollY) < 5) return;

    const scrollingDown = currentScrollY > lastScrollY;
    header.classList.toggle("nav-hidden", scrollingDown && currentScrollY > 80);

    lastScrollY = currentScrollY;
});