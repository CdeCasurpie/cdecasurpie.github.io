import DataManager from "../core/DataManager.js";

export class AboutContent {
    constructor() {
        this.skills = DataManager.getSkills();
        this.education = DataManager.getEducation();
        this.about = DataManager.getAbout();
    }

    render() {
        const edu = this.education[0];

        return `
            <div class="about-grid">
                <div class="info-card academic-card">
                    <h3 class="card-title">// ACADEMIC_LOG</h3>
                    ${edu ? `
                    <div class="edu-info">
                        <div class="edu-header">
                            <span class="university">${edu.institucion}</span>
                            <span class="years">${edu.periodo}</span>
                        </div>
                        <p class="degree">${edu.grado}</p>
                        <p class="skill-item">${edu.status}</p>
                        <ul class="achievements-list">
                            ${(edu.academicHighlights || []).map(item => `<li><strong>${item.course}: ${item.grade}</strong></li>`).join('')}
                            ${edu.gpa ? `<li>Cumulative GPA: ${edu.gpa}</li>` : ''}
                        </ul>
                    </div>
                    ` : ''}
                </div>

                <div class="info-card tech-card">
                    <div class="tech-category">
                        <h3 class="card-title">// RESEARCH_INTERESTS</h3>
                        <ul class="achievements-list">
                            ${(this.about.researchInterests || []).map(item => `<li>${item.title}</li>`).join('')}
                        </ul>
                    </div>
                    <div class="tags-container" aria-label="Selected technologies">
                        ${(this.skills.featured || []).map(item => `<span class="skill-tag">${item}</span>`).join('')}
                    </div>
                </div>

            </div>
        `;
    }

    mount() {
        console.log('[AboutContent] Renderizado');
    }
}
