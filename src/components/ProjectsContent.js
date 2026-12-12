import DataManager from "../core/DataManager.js";

export class ProjectsContent {
    constructor() {
        this.allProjects = [];
        this.topProjects = [];
        this.dom = {
            wrapper: null,
            gridContainer: null,
            detailContainer: null,
            detailContent: null,
            backBtn: null,
            actionsContainer: null,
            viewAllBtn: null,
            allProjectsView: null,
            allGridContainer: null,
            backAllBtn: null
        };
    }

    render() {
        return `
            <div class="pc-component-wrapper" id="pc-wrapper">
                
                <div class="pc-grid-view" id="pc-grid-view">
                    <div class="pc-loading-state">Loading projects…</div>
                </div>
                
                <div class="pc-view-all-wrapper">
                    <button class="pc-view-all-btn" id="pc-view-all-btn">
                        Project Archive <i class="fas fa-arrow-right" aria-hidden="true"></i>
                    </button>
                </div>

                <!-- ALL PROJECTS VIEW -->
                <div class="pc-all-projects-view" id="pc-all-projects-view" inert>
                    <div class="pc-detail-glass-panel">
                        <div class="pc-detail-top-bar">
                            <button class="pc-back-button" id="pc-back-all-btn" aria-label="Back to featured projects">
                                <i class="fas fa-arrow-left" aria-hidden="true"></i>
                            </button>
                            <h2 class="pc-archive-title">Project Archive</h2>
                            <div style="width:40px;"></div>
                        </div>
                        <div class="pc-detail-body-content">
                            <div class="pc-all-grid-container" id="pc-all-grid-container"></div>
                        </div>
                    </div>
                </div>

                <div class="pc-detail-view" id="pc-detail-view" inert>
                    <div class="pc-detail-glass-panel">
                        
                        <div class="pc-detail-top-bar">
                            <button class="pc-back-button" id="pc-back-btn" aria-label="Close project details">
                                <i class="fas fa-arrow-left" aria-hidden="true"></i>
                            </button>
                            
                            <div class="pc-detail-actions" id="pc-detail-actions"></div>
                        </div>

                        <div id="pc-detail-content-area" class="pc-detail-body-content">
                        </div>
                    </div>
                </div>

            </div>
        `;
    }

    async mount() {
        this.dom.wrapper = document.getElementById('pc-wrapper');
        this.dom.gridContainer = document.getElementById('pc-grid-view');
        this.dom.detailContainer = document.getElementById('pc-detail-view');
        this.dom.detailContent = document.getElementById('pc-detail-content-area');
        this.dom.backBtn = document.getElementById('pc-back-btn');
        this.dom.actionsContainer = document.getElementById('pc-detail-actions');
        
        this.dom.viewAllBtn = document.getElementById('pc-view-all-btn');
        this.dom.allProjectsView = document.getElementById('pc-all-projects-view');
        this.dom.allGridContainer = document.getElementById('pc-all-grid-container');
        this.dom.backAllBtn = document.getElementById('pc-back-all-btn');
        document.addEventListener('keydown', event => {
            if (event.key !== 'Escape') return;
            if (!this.dom.detailContainer.inert) this.closeDetail();
            else if (!this.dom.allProjectsView.inert) this.closeAllProjects();
        });

        // 1. Cargar Índice
        const data = await DataManager.loadProjectsIndex();
        if (data && data.projects) {
            this.allProjects = data.projects;
            this.topProjects = data.projects.filter(project => project.featured)
                .sort((a, b) => a.featuredOrder - b.featuredOrder);
            this.renderTopCards();
        }

        // 2. Eventos
        if (this.dom.backBtn) {
            this.dom.backBtn.addEventListener('click', () => this.closeDetail());
        }
        if (this.dom.viewAllBtn) {
            this.dom.viewAllBtn.addEventListener('click', () => this.openAllProjects());
        }
        if (this.dom.backAllBtn) {
            this.dom.backAllBtn.addEventListener('click', () => this.closeAllProjects());
        }
    }

    generateCardHTML(proj, isGrid = false) {
        const visibleSkills = (proj.skills || []).slice(0, 3);
        const remainingCount = (proj.skills || []).length - 3;
        
        const skillsHTML = visibleSkills.map(s => 
            `<span class="pc-mini-tag">${s}</span>`
        ).join('');
        
        const moreTag = remainingCount > 0 
            ? `<span class="pc-mini-tag pc-more">+${remainingCount}</span>` 
            : '';

        const floatDelay = Math.random() * -5;
        const gridClass = isGrid ? 'pc-card-grid-item' : 'pc-card-compact pc-featured-card';

        return `
            <div class="${gridClass}" 
                 data-id="${proj.id}" 
                 data-json="${proj.jsonFile}"
                 style="--delay: ${floatDelay}s">
                
                <div class="pc-card-glass"></div>
                <div class="pc-card-bg-img" style="background-image: url('${proj.coverImage}')"></div>
                
                <div class="pc-card-body">
                    <div class="pc-card-header-row">
                        <span class="pc-date-label">${proj.category || proj.date || ''}</span>
                        <i class="fas fa-arrow-right pc-arrow-icon" aria-hidden="true"></i>
                    </div>
                    
                    <h3 class="pc-card-heading"><button class="pc-card-title" type="button">${proj.title}</button></h3>
                    
                    ${proj.featured ? `
                    <p class="pc-card-summary">${proj.excerpt}</p>
                    <p class="pc-card-evidence">${proj.highlights?.[0] || ''}</p>
                    <div class="pc-card-links">${this.renderLinks(proj)}</div>
                    ` : `
                    <div class="pc-tags-row">
                        ${skillsHTML}
                        ${moreTag}
                    </div>
                    `}
                </div>
            </div>
        `;
    }

    renderTopCards() {
        if (!this.dom.gridContainer) return;
        this.dom.gridContainer.innerHTML = this.topProjects.map((proj) => this.generateCardHTML(proj)).join('');
        this.bindCards(this.dom.gridContainer);
    }

    renderAllCards() {
        if (!this.dom.allGridContainer) return;
        this.dom.allGridContainer.innerHTML = this.allProjects.filter(project => !project.featured)
            .map((proj) => this.generateCardHTML(proj, true)).join('');
        this.bindCards(this.dom.allGridContainer);
    }

    bindCards(container) {
        container.querySelectorAll('[data-id]').forEach(card => {
            card.addEventListener('click', event => {
                if (event.target.closest('a')) return;
                this.openDetail(card.dataset.id, card.dataset.json, card.querySelector('button'));
            });
        });
    }

    openAllProjects() {
        this.renderAllCards();
        this.dom.wrapper.classList.add('view-mode-all');
        this.dom.allProjectsView.inert = false;
        this.dom.viewAllBtn.inert = this.dom.gridContainer.inert = true;
        this.dom.allGridContainer.parentElement.scrollTop = 0;
        this.focusPanel(this.dom.backAllBtn);
    }

    closeAllProjects() {
        this.dom.wrapper.classList.remove('view-mode-all');
        this.dom.allProjectsView.inert = true;
        this.dom.viewAllBtn.inert = this.dom.gridContainer.inert = false;
        this.restoreFocus(this.dom.viewAllBtn);
        setTimeout(() => {
            if (!this.dom.wrapper.classList.contains('view-mode-all')) {
                this.dom.allGridContainer.innerHTML = '';
            }
        }, 600);
    }

    focusPanel(button) {
        button.focus({ preventScroll: true });
        const placePanel = () => {
            if (button.closest('[inert]')) return;
            const top = this.dom.wrapper.getBoundingClientRect().top + window.scrollY - 80;
            window.scrollTo({ top, behavior: 'instant' });
        };
        placePanel();
        requestAnimationFrame(placePanel);
    }

    restoreFocus(button) {
        button?.scrollIntoView({ behavior: 'instant', block: 'nearest' });
        button?.focus({ preventScroll: true });
        if (button && document.activeElement !== button) requestAnimationFrame(() => {
            if (!button.closest('[inert]')) button.focus({ preventScroll: true });
        });
    }

    async openDetail(id, jsonFilename, trigger) {
        this.detailTrigger = trigger;
        const request = this.detailRequest = Symbol();
        this.dom.detailContent.innerHTML = '<div class="pc-loading-detail">Loading project details…</div>';
        this.dom.actionsContainer.innerHTML = ''; 
        
        this.dom.wrapper.classList.add('view-mode-detail');
        this.dom.detailContainer.inert = false;
        this.dom.viewAllBtn.inert = this.dom.gridContainer.inert = this.dom.allProjectsView.inert = true;
        this.dom.detailContent.scrollTop = 0;
        this.focusPanel(this.dom.backBtn);

        const summary = this.allProjects.find(p => p.id === id);
        
        let fullData = null;
        if (jsonFilename) {
            fullData = await DataManager.loadProjectDetail(jsonFilename);
            if (fullData && fullData.fullContent) {
                fullData = fullData.fullContent;
            }
        }

        if (this.detailRequest === request) this.renderDetailContent({ ...summary, ...fullData });
    }

    renderLinks(project) {
        const links = [
            [project.primaryUrl || project.demoUrl, project.primaryLabel || 'Demo', 'primary'],
            [project.secondaryUrl || project.repoUrl, project.secondaryLabel || 'GitHub', 'secondary']
        ];
        return links.filter(([url]) => url).map(([url, label, kind]) =>
            `<a href="${url}" target="_blank" rel="noopener noreferrer" class="pc-action-btn ${kind}">${label}</a>`).join('');
    }

    renderDetailContent(project) {
        this.dom.actionsContainer.innerHTML = this.renderLinks(project);

        let contentHTML = '';
        
        contentHTML += `
            <div class="pc-content-header">
                <h2 class="pc-big-title">${project.title}</h2>
                ${project.role ? `<p class="pc-block-text">${project.role}</p>` : ''}
                ${project.authors?.length ? `<p class="pc-block-text">Credits: ${project.authors.join(', ')}</p>` : ''}
                <div class="pc-meta-tags">
                    ${(project.skills || []).map(s => `<span class="pc-tech-pill">${s}</span>`).join('')}
                </div>
            </div>
        `;

        if (project.content && Array.isArray(project.content)) {
            project.content.forEach(block => {
                switch (block.type) {
                    case 'header':
                        contentHTML += `<h3 class="pc-block-header">${block.content}</h3>`;
                        break;
                    case 'text':
                        contentHTML += `<p class="pc-block-text">${this.formatText(block.content)}</p>`;
                        break;
                    case 'list':
                        contentHTML += `<ul class="pc-block-text pc-block-list">${block.items.map(item => `<li>${this.formatText(item)}</li>`).join('')}</ul>`;
                        break;
                    case 'image':
                        contentHTML += `
                            <div class="pc-block-image">
                                <img src="${block.url}" alt="${block.alt || 'Imagen del proyecto'}">
                                ${block.caption ? `<span class="pc-caption">${block.caption}</span>` : ''}
                            </div>`;
                        break;
                    case 'code':
                        contentHTML += `
                            <div class="pc-block-code">
                                ${block.language ? `<span class="pc-lang-badge">${block.language}</span>` : ''}
                                <pre><code>${this.escapeHtml(block.content)}</code></pre>
                            </div>`;
                        break;
                }
            });
        } else {
            contentHTML += `<p class="pc-block-text">${project.excerpt || 'No technical description available.'}</p>`;
        }

        if (project.resources?.length) {
            contentHTML += `<h3 class="pc-block-header">Resources</h3>
                <ul class="pc-block-text pc-block-list">${project.resources.map(({url, label}) =>
                    `<li><a href="${url}" target="_blank" rel="noopener noreferrer">${label}</a></li>`).join('')}</ul>`;
        }
        this.dom.detailContent.innerHTML = contentHTML;
    }

    closeDetail() {
        this.detailRequest = null;
        this.dom.wrapper.classList.remove('view-mode-detail');
        this.dom.detailContainer.inert = true;
        const archiveOpen = this.dom.wrapper.classList.contains('view-mode-all');
        this.dom.allProjectsView.inert = !archiveOpen;
        this.dom.viewAllBtn.inert = this.dom.gridContainer.inert = archiveOpen;
        this.restoreFocus(this.detailTrigger);
        setTimeout(() => {
            if (!this.dom.wrapper.classList.contains('view-mode-detail')) {
                this.dom.detailContent.innerHTML = '';
            }
        }, 600);
    }

    escapeHtml(text) {
        if (!text) return text;
        return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    }

    formatText(text) {
        if (!text) return "";
        return text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    }
}
