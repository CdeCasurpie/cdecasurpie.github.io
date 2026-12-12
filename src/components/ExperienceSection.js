import DataManager from "../core/DataManager.js";

export class ExperienceSection {
    constructor() {
        this.expData = DataManager.getExperience();
    }

    render() {
        const teaching = this.expData.docencia || [];
        const jobs = this.expData.trabajos || [];
        const featuredJob = jobs.find(job => job.featured);
        const otherJobs = jobs.filter(job => job !== featuredJob);

        return `
            <section class="ui-layer exp-section-container" id="experience">
                <div class="exp-main-wrapper">
                    
                    <div class="exp-col-left">
                        <div class="exp-vertical-label-container">
                            <h2 class="exp-vertical-title">${this.expData.docenciaTitulo || 'Academic Experience'}</h2>
                        </div>
                        
                        <div class="exp-teaching-stack">
                            ${teaching.map(entry => this.renderLargeCard(entry, false)).join('')}
                        </div>
                    </div>

                    <div class="exp-col-right">
                        <h2 class="exp-horizontal-title">${this.expData.trabajosTitulo || 'Professional Experience'}</h2>
                        
                        <div class="exp-jobs-layout">
                            ${featuredJob ? this.renderLargeCard(featuredJob, true) : ''}

                            <div class="exp-mini-grid">
                                ${otherJobs.map(job => `
                                    <div class="exp-card exp-card-mini">
                                        <div class="exp-mini-header">
                                            <h4 class="exp-mini-title">${job.empresa}</h4>
                                            ${job.logo ? `<img src="${job.logo}" class="exp-logo-mini" alt="">` : ''}
                                        </div>
                                        <span class="exp-mini-role">${job.cargo}</span>
                                        ${job.periodo ? `<span class="exp-period small">${job.periodo}</span>` : ''}
                                        
                                        <p class="exp-mini-desc">${job.descripcion}</p>
                                        
                                        <div class="exp-tags-container mini">
                                            ${this.renderStack(job.stack, 2)} </div>
                                    </div>
                                `).join('')}
                            </div>

                        </div>
                    </div>

                </div>
            </section>
        `;
    }

    renderLargeCard(entry, featured) {
        return `<div class="exp-card ${featured ? 'exp-card-feature' : 'exp-card-caps'}">
            <div class="exp-card-header-row">
                <div class="exp-header-text">
                    <h3>${entry.url ? `<a href="${entry.url}">${entry.empresa}</a>` : entry.empresa}</h3>
                    ${entry.cargo ? `<span class="exp-role">${entry.cargo}</span>` : ''}
                    ${entry.periodo ? `<span class="exp-period">${entry.periodo}</span>` : ''}
                </div>
                ${entry.logo ? `<img src="${entry.logo}" class="exp-logo-corner" alt="">` : ''}
            </div>
            <p class="${featured ? 'exp-desc-large' : 'exp-desc'}">${entry.descripcion || ''}</p>
            ${this.renderHitos(entry.hitos)}
            <div class="exp-tags-container">${this.renderStack(entry.stack)}</div>
        </div>`;
    }

    // Helper para renderizar tags
    renderStack(stack, limit = 10) {
        if (!stack || !Array.isArray(stack)) return '';
        return stack.slice(0, limit).map(t => `<span class="exp-tag">${t}</span>`).join('');
    }

    // Helper para renderizar hitos (lista)
    renderHitos(hitos) {
        if (!hitos || !Array.isArray(hitos) || hitos.length === 0) return '';
        return `
            <ul class="exp-hitos-list">
                ${hitos.map(h => `<li>${h}</li>`).join('')}
            </ul>
        `;
    }

    mount() {
        console.log('[ExperienceSection] Renderizado Completo');
    }
}
