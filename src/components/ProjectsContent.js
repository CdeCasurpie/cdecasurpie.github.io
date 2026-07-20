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
                    <div class="pc-loading-state">Inicializando proyectos...</div>
                </div>
                
                <div class="pc-view-all-wrapper">
                    <button class="pc-view-all-btn" id="pc-view-all-btn">
                        Ver todos los proyectos <i class="fas fa-arrow-right"></i>
                    </button>
                </div>

                <!-- ALL PROJECTS VIEW -->
                <div class="pc-all-projects-view" id="pc-all-projects-view">
                    <div class="pc-detail-glass-panel">
                        <div class="pc-detail-top-bar">
                            <button class="pc-back-button" id="pc-back-all-btn">
                                <i class="fas fa-arrow-left"></i>
                            </button>
                            <h2 style="color:#fff; font-size:1.5rem; margin:0; text-transform:uppercase; letter-spacing:2px;">Catálogo de Proyectos</h2>
                            <div style="width:40px;"></div>
                        </div>
                        <div class="pc-detail-body-content">
                            <div class="pc-all-grid-container" id="pc-all-grid-container"></div>
                        </div>
                    </div>
                </div>

                <div class="pc-detail-view" id="pc-detail-view">
                    <div class="pc-detail-glass-panel">
                        
                        <div class="pc-detail-top-bar">
                            <button class="pc-back-button" id="pc-back-btn">
                                <i class="fas fa-arrow-left"></i>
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

        // 1. Cargar Índice
        const data = await DataManager.loadProjectsIndex();
        if (data && data.projects) {
            this.allProjects = data.projects;
            this.topProjects = data.projects.slice(0, 3);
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
        const visibleSkills = proj.skills.slice(0, 3);
        const remainingCount = proj.skills.length - 3;
        
        const skillsHTML = visibleSkills.map(s => 
            `<span class="pc-mini-tag">${s}</span>`
        ).join('');
        
        const moreTag = remainingCount > 0 
            ? `<span class="pc-mini-tag pc-more">+${remainingCount}</span>` 
            : '';

        const floatDelay = Math.random() * -5;
        const gridClass = isGrid ? 'pc-card-grid-item' : 'pc-card-compact';

        return `
            <div class="${gridClass}" 
                 data-id="${proj.id}" 
                 data-json="${proj.jsonFile}"
                 style="--delay: ${floatDelay}s">
                
                <div class="pc-card-glass"></div>
                <div class="pc-card-bg-img" style="background-image: url('${proj.coverImage}')"></div>
                
                <div class="pc-card-body">
                    <div class="pc-card-header-row">
                        <span class="pc-date-label">${proj.date}</span>
                        <i class="fas fa-arrow-right pc-arrow-icon"></i>
                    </div>
                    
                    <h4 class="pc-card-heading">${proj.title}</h4>
                    
                    <div class="pc-tags-row">
                        ${skillsHTML}
                        ${moreTag}
                    </div>
                </div>
            </div>
        `;
    }

    renderTopCards() {
        if (!this.dom.gridContainer) return;
        this.dom.gridContainer.innerHTML = this.topProjects.map((proj) => this.generateCardHTML(proj)).join('');
        this.dom.gridContainer.querySelectorAll('.pc-card-compact').forEach(card => {
            card.addEventListener('click', () => this.openDetail(card.dataset.id, card.dataset.json));
        });
    }

    renderAllCards() {
        if (!this.dom.allGridContainer) return;
        this.dom.allGridContainer.innerHTML = this.allProjects.map((proj) => this.generateCardHTML(proj, true)).join('');
        this.dom.allGridContainer.querySelectorAll('.pc-card-grid-item').forEach(card => {
            card.addEventListener('click', () => this.openDetail(card.dataset.id, card.dataset.json));
        });
    }

    openAllProjects() {
        this.renderAllCards();
        this.dom.wrapper.classList.add('view-mode-all');
    }

    closeAllProjects() {
        this.dom.wrapper.classList.remove('view-mode-all');
        setTimeout(() => {
            if (!this.dom.wrapper.classList.contains('view-mode-all')) {
                this.dom.allGridContainer.innerHTML = '';
            }
        }, 600);
    }

    async openDetail(id, jsonFilename) {
        this.dom.detailContent.innerHTML = '<div class="pc-loading-detail">Obteniendo datos...</div>';
        this.dom.actionsContainer.innerHTML = ''; 
        
        this.dom.wrapper.classList.add('view-mode-detail');

        const summary = this.allProjects.find(p => p.id === id);
        
        let fullData = null;
        if (jsonFilename) {
            fullData = await DataManager.loadProjectDetail(jsonFilename);
            if (fullData && fullData.fullContent) {
                fullData = fullData.fullContent;
            }
        }

        const project = { ...summary, ...fullData };
        this.renderDetailContent(project);
    }

    renderDetailContent(project) {
        let buttonsHTML = '';
        if (project.repoUrl) {
            buttonsHTML += `
                <a href="${project.repoUrl}" target="_blank" class="pc-action-btn secondary">
                    <i class="fab fa-github"></i> <span>GitHub</span>
                </a>`;
        }
        if (project.demoUrl) {
            buttonsHTML += `
                <a href="${project.demoUrl}" target="_blank" class="pc-action-btn primary">
                    <i class="fas fa-external-link-alt"></i> <span>Demo</span>
                </a>`;
        }
        this.dom.actionsContainer.innerHTML = buttonsHTML;

        let contentHTML = '';
        
        contentHTML += `
            <div class="pc-content-header">
                <h1 class="pc-big-title">${project.title}</h1>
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
                                <span class="pc-lang-badge">${block.language}</span>
                                <pre><code>${this.escapeHtml(block.content)}</code></pre>
                            </div>`;
                        break;
                }
            });
        } else {
            contentHTML += `<p class="pc-block-text">${project.excerpt || 'Sin descripción detallada.'}</p>`;
        }

        this.dom.detailContent.innerHTML = contentHTML;
    }

    closeDetail() {
        this.dom.wrapper.classList.remove('view-mode-detail');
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
