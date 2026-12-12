export class UXEnhancer {
    static init() {
        // Ejecutar los efectos complejos solo en desktop (para no afectar performance/ux móvil)
        if (matchMedia('(min-width: 1025px) and (pointer: fine)').matches) {
            this.initCustomCursor();
            this.initMagneticButtons();
        }
        
        // Animaciones de scroll se aplican en todos lados
        // Damos un pequeño retraso para asegurar que todo el DOM esté montado
        setTimeout(() => {
            this.initScrollReveal();
        }, 500);
    }

    static initCustomCursor() {
        const dot = document.createElement('div');
        dot.className = 'custom-cursor-dot';
        const outline = document.createElement('div');
        outline.className = 'custom-cursor-outline';
        
        document.body.appendChild(dot);
        document.body.appendChild(outline);
        document.body.classList.add('has-custom-cursor');

        let mouseX = window.innerWidth / 2;
        let mouseY = window.innerHeight / 2;
        let outlineX = mouseX;
        let outlineY = mouseY;

        // Actualización inmediata para el punto central
        window.addEventListener('mousemove', (e) => {
            mouseX = e.clientX;
            mouseY = e.clientY;
            dot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%)`;
        });

        // Loop de animación suave para el círculo exterior (Interpolación Lineal - LERP)
        const animate = () => {
            let distX = mouseX - outlineX;
            let distY = mouseY - outlineY;
            
            outlineX = outlineX + (distX * 0.15); // Factor de inercia
            outlineY = outlineY + (distY * 0.15);
            
            outline.style.transform = `translate3d(${outlineX}px, ${outlineY}px, 0) translate(-50%, -50%)`;
            requestAnimationFrame(animate);
        };
        animate();

        // Efecto Hover en elementos interactivos
        const applyHoverEffect = () => {
            const interactables = document.querySelectorAll('a, button, .magnetic, .pc-card-compact, .exp-card, input, textarea');
            interactables.forEach(el => {
                // Prevenir múltiples listeners si se llama de nuevo
                if(el.dataset.cursorObserved) return;
                el.dataset.cursorObserved = "true";
                
                el.addEventListener('mouseenter', () => outline.classList.add('hovering'));
                el.addEventListener('mouseleave', () => outline.classList.remove('hovering'));
            });
        };
        
        applyHoverEffect();
        
        // Si hay componentes dinámicos (como la vista de todos los proyectos), re-aplicar
        const observer = new MutationObserver(() => applyHoverEffect());
        observer.observe(document.body, { childList: true, subtree: true });
        
        // Ocultar al salir de la pantalla
        document.documentElement.addEventListener('mouseleave', () => {
            dot.style.opacity = 0;
            outline.style.opacity = 0;
        });
        document.documentElement.addEventListener('mouseenter', () => {
            dot.style.opacity = 1;
            outline.style.opacity = 1;
        });
    }

    static initMagneticButtons() {
        const applyMagnetic = () => {
            // Seleccionamos clases clave de tus componentes
            const magnetics = document.querySelectorAll('.btn, .pc-action-btn, .pc-view-all-btn, .cm-submit-btn, .social-icon, .nav-item');
            
            magnetics.forEach(btn => {
                if(btn.dataset.magneticObserved) return;
                btn.dataset.magneticObserved = "true";
                const maxPull = btn.matches('.pc-action-btn, .pc-view-all-btn') ? 8 : Infinity;

                // Agregar transición constante suave para que no teletransporte
                btn.style.transition = 'transform 0.15s ease-out';

                btn.addEventListener('mousemove', (e) => {
                    const rect = btn.getBoundingClientRect();
                    const h = rect.width / 2;
                    const v = rect.height / 2;
                    
                    const x = e.clientX - rect.left - h;
                    const y = e.clientY - rect.top - v;
                    
                    const pullX = Math.max(-maxPull, Math.min(maxPull, x * 0.3));
                    const pullY = Math.max(-maxPull, Math.min(maxPull, y * 0.3));
                    
                    btn.style.transform = `translate3d(${pullX}px, ${pullY}px, 0)`;
                });
                
                btn.addEventListener('mouseleave', () => {
                    btn.style.transition = 'transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
                    btn.style.transform = `translate3d(0px, 0px, 0)`;
                    
                    // Restaurar la transición rápida después de que termine la elástica
                    setTimeout(() => {
                        btn.style.transition = 'transform 0.15s ease-out';
                    }, 400);
                });
            });
        }
        
        applyMagnetic();
        const observer = new MutationObserver(() => applyMagnetic());
        observer.observe(document.body, { childList: true, subtree: true });
    }

    static initScrollReveal() {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                } else {
                    // Si el usuario sube, se vuelven a ocultar para volver a animar al bajar
                    entry.target.classList.remove('is-visible');
                }
            });
        }, { 
            threshold: 0.1, // Se activa cuando al menos 10% del elemento es visible
            rootMargin: "0px 0px -50px 0px" // Dispara un poco antes de que toque el fondo exacto
        });

        // Buscar elementos a revelar
        const targets = document.querySelectorAll('.exp-card, .cm-info-card, .cm-form');
        targets.forEach(t => {
            t.classList.add('reveal-on-scroll');
            observer.observe(t);
        });
    }
}
