import DataManager from "../core/DataManager.js";

export class Navbar {
    render() {
        const config = DataManager.getNavbarConfig();
        
        const links = config.links || [];
        const logoText = config.logoText || "CP";
        
        const linksHTML = links.map(link => `
            <a class="nav-item" href="${link.path}">
                ${link.text.toUpperCase()}
            </a>
        `).join('');

        return `
            <nav aria-label="Main navigation">
                <div class="logo">${logoText}</div>
                
                <button type="button" class="hamburger" aria-label="Menu" aria-expanded="false" aria-controls="nav-links">
                    <span class="bar"></span>
                    <span class="bar"></span>
                    <span class="bar"></span>
                </button>

                <div class="nav-links" id="nav-links">
                    ${linksHTML}
                </div>
            </nav>
        `;
    }

    mount() {
        const hamburger = document.querySelector('.hamburger');
        const navLinks = document.querySelector('.nav-links');
        const setOpen = open => {
            hamburger.classList.toggle('active', open);
            navLinks.classList.toggle('active', open);
            hamburger.setAttribute('aria-expanded', String(open));
        };
        hamburger.addEventListener('click', () => setOpen(!navLinks.classList.contains('active')));
        navLinks.addEventListener('click', event => {
            if (event.target.closest('a')) setOpen(false);
        });
        hamburger.closest('nav').addEventListener('keydown', event => {
            if (event.key === 'Escape' && navLinks.classList.contains('active')) {
                event.stopPropagation();
                setOpen(false);
                hamburger.focus();
            }
        });
        console.log('[Navbar] Montado');
    }
}
