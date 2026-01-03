// Global state
let currentTab = 'editor';
let currentSection = 'personal';
let experienceCount = 1;
let projectCount = 1;
let educationCount = 1;
let certificationCount = 1;
let languageCount = 1;
let volunteeringCount = 1;
let skillsArray = [];
let interestsArray = [];
let resumeData = {};

// Section metadata
const sectionMetadata = {
    personal: { title: 'Personal', urdu: 'ذاتی معلومات' },
    summary: { title: 'Summary', urdu: 'خلاصہ' },
    skills: { title: 'Skills', urdu: 'مہارتیں' },
    experience: { title: 'Experience', urdu: 'تجربہ' },
    projects: { title: 'Projects', urdu: 'منصوبی' },
    education: { title: 'Education', urdu: 'تعليم' },
    certifications: { title: 'Certifications', urdu: 'استاد' },
    languages: { title: 'Languages', urdu: 'زبانیں' },
    volunteering: { title: 'Volunteering', urdu: 'اضافی حصہ' },
    interests: { title: 'Interests', urdu: 'مشاغل' }
};

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    initializeTabs();
    initializeSections();
    initializeSkills();
    initializeInterests();
    initializePhotoUpload();
    initializeTemplateSelection();
    initializeButtons();
    loadResumeData();
    setupAutoSave();
    updateProfileScore();
});

// Load resume data from backend
async function loadResumeData() {
    try {
        const response = await fetch('/api/load');
        const result = await response.json();
        if (result.success && result.resumeData) {
            resumeData = result.resumeData;
            populateForm(resumeData);
            updateProfileScore();
        }
    } catch (error) {
        console.error('Error loading resume:', error);
    }
}

// Populate form with resume data
function populateForm(data) {
    // Personal info
    if (data.personal) {
        setValue('input[name="personal[fullName]"]', data.personal.fullName);
        setValue('input[name="personal[jobTitle]"]', data.personal.jobTitle);
        setValue('input[name="personal[email]"]', data.personal.email);
        setValue('input[name="personal[phone]"]', data.personal.phone);
        setValue('input[name="personal[address]"]', data.personal.address);
        if (data.personal.profilePhoto) {
            document.getElementById('photoPreview').innerHTML = `<img src="${data.personal.profilePhoto}" alt="Profile Photo">`;
        }
    }
    
    // Summary
    setValue('textarea[name="summary"]', data.summary);
    
    // Skills
    if (data.skills && Array.isArray(data.skills)) {
        skillsArray = [...data.skills];
        const container = document.getElementById('skills-container');
        container.innerHTML = '';
        skillsArray.forEach(skill => {
            const tag = document.createElement('span');
            tag.className = 'skill-tag';
            tag.innerHTML = `${skill} <span class="remove" onclick="removeSkill('${skill}')">×</span>`;
            container.appendChild(tag);
        });
    }
    
    // Interests
    if (data.interests && Array.isArray(data.interests)) {
        interestsArray = [...data.interests];
        const container = document.getElementById('interests-container');
        if (container) {
            container.innerHTML = '';
            interestsArray.forEach(interest => {
                const tag = document.createElement('span');
                tag.className = 'skill-tag';
                tag.innerHTML = `${interest} <span class="remove" onclick="removeInterest('${interest}')">×</span>`;
                container.appendChild(tag);
            });
        }
    }
    
    // Template
    if (data.selectedTemplate) {
        selectTemplate(data.selectedTemplate);
    }
    
    // Layout settings
    if (data.layoutSettings) {
        setValue('input[name="layoutSettings[pageMargins]"]', data.layoutSettings.pageMargins);
        setValue('input[name="layoutSettings[fontScale]"]', data.layoutSettings.fontScale);
        setValue('input[name="layoutSettings[lineHeight]"]', data.layoutSettings.lineHeight);
        updateSliderValues();
    }
}

function setValue(selector, value) {
    const element = document.querySelector(selector);
    if (element && value) {
        element.value = value;
    }
}

// Initialize all buttons
function initializeButtons() {
    // Auto-fill button
    const autoFillBtn = document.querySelector('.btn-auto-fill');
    if (autoFillBtn) {
        autoFillBtn.addEventListener('click', handleAutoFill);
    }
    
    // Upload button
    const uploadBtn = document.querySelector('.icon-btn[title="Upload"]');
    if (uploadBtn) {
        uploadBtn.addEventListener('click', handleUpload);
    }
    
    // Download button
    const downloadBtn = document.querySelector('.icon-btn[title="Download"]');
    if (downloadBtn) {
        downloadBtn.addEventListener('click', handleDownload);
    }
    
    // ATS Analyze button
    const analyzeBtn = document.querySelector('.btn-analyze');
    if (analyzeBtn) {
        analyzeBtn.addEventListener('click', handleATSAnalyze);
    }
    
    // Layout sliders (both sidebar and regular)
    const sliders = document.querySelectorAll('.slider, .slider-sidebar');
    sliders.forEach(slider => {
        slider.addEventListener('input', function() {
            updateSliderValue(this);
            saveResumeData();
            updatePreviewIfVisible();
        });
    });
    
    // Template selection
    const templateCards = document.querySelectorAll('.template-card');
    templateCards.forEach(card => {
        card.addEventListener('click', function() {
            const templateId = this.dataset.template;
            selectTemplate(templateId);
            saveResumeData();
        });
    });
}

// Auto-fill demo data
async function handleAutoFill() {
    try {
        const response = await fetch('/api/autofill');
        const result = await response.json();
        if (result.success) {
            resumeData = result.resumeData;
            populateForm(resumeData);
            updateProfileScore();
            showNotification('Demo data loaded successfully!');
        }
    } catch (error) {
        console.error('Error loading demo data:', error);
        showNotification('Error loading demo data', 'error');
    }
}

// Upload/Import resume
function handleUpload() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = async function(e) {
        const file = e.target.files[0];
        if (file) {
            const formData = new FormData();
            formData.append('resumeFile', file);
            
            try {
                const response = await fetch('/api/import', {
                    method: 'POST',
                    body: formData
                });
                const result = await response.json();
                if (result.success) {
                    resumeData = result.resumeData;
                    populateForm(resumeData);
                    updateProfileScore();
                    showNotification('Resume imported successfully!');
                } else {
                    showNotification(result.message || 'Import failed', 'error');
                }
            } catch (error) {
                console.error('Error importing:', error);
                showNotification('Error importing resume', 'error');
            }
        }
    };
    input.click();
}

// Download/Export resume
async function handleDownload() {
    try {
        const response = await fetch('/api/export');
        if (response.ok) {
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'resume-data.json';
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
            showNotification('Resume exported successfully!');
        } else {
            showNotification('No resume data to export', 'error');
        }
    } catch (error) {
        console.error('Error exporting:', error);
        showNotification('Error exporting resume', 'error');
    }
}

// ATS Analysis
async function handleATSAnalyze() {
    const textarea = document.querySelector('.ats-textarea');
    const jobDescription = textarea?.value.trim();
    
    if (!jobDescription) {
        showNotification('Please paste a job description first', 'error');
        return;
    }
    
    // Get current resume data
    const currentData = getResumeDataFromForm();
    
    // Show loading
    const scoreCard = document.querySelector('.ats-card:not(.warning)');
    if (scoreCard) {
        const statusElement = scoreCard.querySelector('.ats-status');
        if (statusElement) statusElement.textContent = 'Analyzing...';
    }
    
    try {
        const response = await fetch('/api/ats/analyze', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                jobDescription: jobDescription,
                resumeData: currentData
            })
        });
        
        const result = await response.json();
        if (result.success) {
            // Update ATS score card
            if (scoreCard) {
                const scoreElement = scoreCard.querySelector('.ats-score');
                const statusElement = scoreCard.querySelector('.ats-status');
                if (scoreElement) {
                    scoreElement.textContent = result.matchScore + '%';
                    scoreElement.style.color = result.matchScore >= 70 ? '#22c55e' : result.matchScore >= 50 ? '#f59e0b' : '#ef4444';
                }
                if (statusElement) {
                    statusElement.textContent = result.analysis || 'Analysis complete';
                }
            }
            
            // Update missing keywords card
            const warningCard = document.querySelector('.ats-card.warning');
            if (warningCard) {
                const statusElement = warningCard.querySelector('.ats-status');
                if (statusElement) {
                    if (result.missingKeywords && result.missingKeywords.length > 0) {
                        statusElement.textContent = 'Missing keywords: ' + result.missingKeywords.slice(0, 5).join(', ');
                    } else {
                        statusElement.textContent = 'No major gaps detected. Great match!';
                    }
                }
            }
            
            showNotification('Analysis complete!');
        } else {
            showNotification(result.message || 'Analysis failed', 'error');
        }
    } catch (error) {
        console.error('Error analyzing:', error);
        showNotification('Error analyzing resume', 'error');
        if (scoreCard) {
            const statusElement = scoreCard.querySelector('.ats-status');
            if (statusElement) statusElement.textContent = 'Error analyzing. Please try again.';
        }
    }
}

// Get resume data from form
function getResumeDataFromForm() {
    const data = {
        personal: {
            fullName: document.querySelector('input[name="personal[fullName]"]')?.value || '',
            jobTitle: document.querySelector('input[name="personal[jobTitle]"]')?.value || '',
            email: document.querySelector('input[name="personal[email]"]')?.value || '',
            phone: document.querySelector('input[name="personal[phone]"]')?.value || '',
            address: document.querySelector('input[name="personal[address]"]')?.value || '',
            profilePhoto: resumeData.personal?.profilePhoto || ''
        },
        summary: document.querySelector('textarea[name="summary"]')?.value || '',
        skills: [...skillsArray],
        interests: [...interestsArray],
        selectedTemplate: document.querySelector('.template-card.selected')?.dataset.template || 'engineering',
        layoutSettings: {
            pageMargins: parseFloat(document.querySelector('input[name="layoutSettings[pageMargins]"]')?.value || 15),
            fontScale: parseFloat(document.querySelector('input[name="layoutSettings[fontScale]"]')?.value || 1.0),
            lineHeight: parseFloat(document.querySelector('input[name="layoutSettings[lineHeight]"]')?.value || 1.5)
        },
        experiences: [],
        projects: [],
        educations: [],
        certifications: [],
        languages: [],
        volunteering: []
    };

    // Collect experiences
    document.querySelectorAll('.experience-item').forEach((item, idx) => {
        const exp = {
            jobTitle: item.querySelector('input[name*="[jobTitle]"]')?.value || '',
            company: item.querySelector('input[name*="[company]"]')?.value || '',
            location: item.querySelector('input[name*="[location]"]')?.value || '',
            startDate: item.querySelector('input[name*="[startDate]"]')?.value || '',
            endDate: item.querySelector('input[name*="[endDate]"]')?.value || '',
            description: item.querySelector('textarea[name*="[description]"]')?.value || ''
        };
        if (exp.jobTitle || exp.company) {
            data.experiences.push(exp);
        }
    });

    // Collect projects
    document.querySelectorAll('.project-item').forEach((item, idx) => {
        const proj = {
            name: item.querySelector('input[name*="[name]"]')?.value || '',
            description: item.querySelector('textarea[name*="[description]"]')?.value || '',
            technologies: item.querySelector('input[name*="[technologies]"]')?.value || '',
            url: item.querySelector('input[name*="[url]"]')?.value || ''
        };
        if (proj.name || proj.description) {
            data.projects.push(proj);
        }
    });

    // Collect educations
    document.querySelectorAll('.education-item').forEach((item, idx) => {
        const edu = {
            degree: item.querySelector('input[name*="[degree]"]')?.value || '',
            institution: item.querySelector('input[name*="[institution]"]')?.value || '',
            location: item.querySelector('input[name*="[location]"]')?.value || '',
            graduationDate: item.querySelector('input[name*="[graduationDate]"]')?.value || '',
            gpa: item.querySelector('input[name*="[gpa]"]')?.value || ''
        };
        if (edu.degree || edu.institution) {
            data.educations.push(edu);
        }
    });

    // Collect certifications
    document.querySelectorAll('.certification-item').forEach((item, idx) => {
        const cert = {
            name: item.querySelector('input[name*="[name]"]')?.value || '',
            issuer: item.querySelector('input[name*="[issuer]"]')?.value || '',
            date: item.querySelector('input[name*="[date]"]')?.value || '',
            url: item.querySelector('input[name*="[url]"]')?.value || ''
        };
        if (cert.name || cert.issuer) {
            data.certifications.push(cert);
        }
    });

    // Collect languages
    document.querySelectorAll('.language-item').forEach((item, idx) => {
        const lang = {
            language: item.querySelector('input[name*="[language]"]')?.value || '',
            proficiency: item.querySelector('select[name*="[proficiency]"]')?.value || ''
        };
        if (lang.language) {
            data.languages.push(lang);
        }
    });

    // Collect volunteering
    document.querySelectorAll('.volunteering-item').forEach((item, idx) => {
        const vol = {
            organization: item.querySelector('input[name*="[organization]"]')?.value || '',
            role: item.querySelector('input[name*="[role]"]')?.value || '',
            startDate: item.querySelector('input[name*="[startDate]"]')?.value || '',
            endDate: item.querySelector('input[name*="[endDate]"]')?.value || '',
            description: item.querySelector('textarea[name*="[description]"]')?.value || ''
        };
        if (vol.organization || vol.role) {
            data.volunteering.push(vol);
        }
    });

    return data;
}

// Save resume data
async function saveResumeData() {
    try {
        const currentData = getResumeDataFromForm();
        
        const response = await fetch('/api/save', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(currentData)
        });
        
        const result = await response.json();
        if (result.success) {
            resumeData = result.resumeData || currentData;
            // Silent save - no notification
        }
    } catch (error) {
        console.error('Error saving:', error);
    }
}

// Auto-save setup
function setupAutoSave() {
    // Auto-save on input change (debounced)
    let saveTimeout;
    document.addEventListener('input', function(e) {
        if (e.target.matches('input, textarea, select')) {
            clearTimeout(saveTimeout);
            saveTimeout = setTimeout(() => {
                saveResumeData();
                updateProfileScore();
            }, 2000); // Save after 2 seconds of inactivity
        }
    });
}

// Tab Navigation
function initializeTabs() {
    const tabButtons = document.querySelectorAll('.nav-tab');
    tabButtons.forEach(button => {
        button.addEventListener('click', function() {
            const tab = this.dataset.tab;
            switchTab(tab);
        });
    });
}

function switchTab(tab) {
    currentTab = tab;
    
    // Update active tab button
    document.querySelectorAll('.nav-tab').forEach(btn => {
        btn.classList.remove('active');
    });
    const activeBtn = document.querySelector(`[data-tab="${tab}"]`);
    if (activeBtn) activeBtn.classList.add('active');
    
    // Show/hide tab content
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
    });
    const tabContent = document.getElementById(`${tab}-tab`);
    if (tabContent) tabContent.classList.add('active');
    
    // Generate preview if preview tab
    if (tab === 'preview') {
        generatePreview();
    }
    
    updateURL();
}

// Generate preview
async function generatePreview() {
    const previewContainer = document.getElementById('resumePreview');
    if (!previewContainer) return;
    
    previewContainer.innerHTML = '<div style="text-align: center; padding: 40px;">Loading preview...</div>';
    
    const currentData = getResumeDataFromForm();
    
    try {
        const response = await fetch('/api/preview', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ resumeData: currentData })
        });
        
        const result = await response.json();
        if (result.success && result.html) {
            previewContainer.innerHTML = result.html;
        } else {
            previewContainer.innerHTML = '<div style="text-align: center; padding: 40px; color: #666;">No data to preview. Please fill in your resume information first.</div>';
        }
    } catch (error) {
        console.error('Error generating preview:', error);
        previewContainer.innerHTML = '<div style="text-align: center; padding: 40px; color: #ef4444;">Error generating preview. Please try again.</div>';
    }
}

// Update preview if preview tab is visible
function updatePreviewIfVisible() {
    if (currentTab === 'preview') {
        generatePreview();
    }
}

// Section Navigation
function initializeSections() {
    const sectionItems = document.querySelectorAll('.section-item');
    sectionItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            const section = this.dataset.section;
            switchSection(section);
        });
    });
}

function switchSection(section) {
    if (currentTab !== 'editor') {
        switchTab('editor');
    }
    
    currentSection = section;
    
    // Update active section in sidebar
    document.querySelectorAll('.section-item').forEach(item => {
        item.classList.remove('active');
    });
    const activeItem = document.querySelector(`[data-section="${section}"]`);
    if (activeItem) activeItem.classList.add('active');
    
    // Show/hide section content
    document.querySelectorAll('[data-section-content]').forEach(content => {
        content.classList.add('hidden');
    });
    const sectionContent = document.querySelector(`[data-section-content="${section}"]`);
    if (sectionContent) sectionContent.classList.remove('hidden');
    
    // Update section title
    const meta = sectionMetadata[section];
    if (meta) {
        const titleEl = document.getElementById('currentSectionTitle');
        const urduEl = document.getElementById('currentSectionUrdu');
        if (titleEl) titleEl.textContent = meta.title;
        if (urduEl) urduEl.textContent = meta.urdu;
    }
    
    updateURL();
    updateProfileScore();
}

// Skills Management
function initializeSkills() {
    const skillInput = document.getElementById('skill-input');
    if (skillInput) {
        skillInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                const skill = this.value.trim();
                if (skill && !skillsArray.includes(skill)) {
                    addSkill(skill);
                    this.value = '';
                    saveResumeData();
                }
            }
        });
    }
}

function addSkill(skill) {
    skillsArray.push(skill);
    const container = document.getElementById('skills-container');
    if (container) {
        const tag = document.createElement('span');
        tag.className = 'skill-tag';
        tag.innerHTML = `${escapeHtml(skill)} <span class="remove" onclick="removeSkill('${escapeHtml(skill)}')">×</span>`;
        container.appendChild(tag);
        updateProfileScore();
    }
}

function removeSkill(skill) {
    skillsArray = skillsArray.filter(s => s !== skill);
    event.target.closest('.skill-tag')?.remove();
    updateProfileScore();
    saveResumeData();
}

// Interests Management
function initializeInterests() {
    const interestInput = document.getElementById('interest-input');
    if (interestInput) {
        interestInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                const interest = this.value.trim();
                if (interest && !interestsArray.includes(interest)) {
                    addInterest(interest);
                    this.value = '';
                    saveResumeData();
                }
            }
        });
    }
}

function addInterest(interest) {
    interestsArray.push(interest);
    const container = document.getElementById('interests-container');
    if (container) {
        const tag = document.createElement('span');
        tag.className = 'skill-tag';
        tag.innerHTML = `${escapeHtml(interest)} <span class="remove" onclick="removeInterest('${escapeHtml(interest)}')">×</span>`;
        container.appendChild(tag);
        updateProfileScore();
    }
}

function removeInterest(interest) {
    interestsArray = interestsArray.filter(i => i !== interest);
    event.target.closest('.skill-tag')?.remove();
    updateProfileScore();
    saveResumeData();
}

// Photo Upload
function initializePhotoUpload() {
    const photoInput = document.getElementById('profilePhoto');
    const photoPreview = document.getElementById('photoPreview');
    
    if (photoInput) {
        photoInput.addEventListener('change', async function(e) {
            const file = e.target.files[0];
            if (file) {
                const formData = new FormData();
                formData.append('profilePhoto', file);
                
                try {
                    const response = await fetch('/api/save', {
                        method: 'POST',
                        body: formData
                    });
                    const result = await response.json();
                    if (result.success && result.resumeData.personal.profilePhoto) {
                        photoPreview.innerHTML = `<img src="${result.resumeData.personal.profilePhoto}" alt="Profile Photo">`;
                        document.getElementById('fileName').textContent = file.name;
                        updateProfileScore();
                    }
                } catch (error) {
                    console.error('Error uploading photo:', error);
                }
            }
        });
    }
}

// Experience Management
function addExperience() {
    const container = document.getElementById('experience-container');
    if (!container) return;
    
    const newItem = document.createElement('div');
    newItem.className = 'experience-item';
    newItem.innerHTML = `
        <div class="form-grid">
            <div class="form-group">
                <label class="form-label">Job Title</label>
                <input type="text" name="experiences[${experienceCount}][jobTitle]" class="form-input">
            </div>
            <div class="form-group">
                <label class="form-label">Company</label>
                <input type="text" name="experiences[${experienceCount}][company]" class="form-input">
            </div>
            <div class="form-group">
                <label class="form-label">Location</label>
                <input type="text" name="experiences[${experienceCount}][location]" class="form-input">
            </div>
            <div class="form-group">
                <label class="form-label">Start Date</label>
                <input type="text" name="experiences[${experienceCount}][startDate]" class="form-input" placeholder="MM/YYYY">
            </div>
            <div class="form-group">
                <label class="form-label">End Date</label>
                <input type="text" name="experiences[${experienceCount}][endDate]" class="form-input" placeholder="MM/YYYY or Present">
            </div>
        </div>
        <div class="form-group">
            <label class="form-label">Description</label>
            <textarea name="experiences[${experienceCount}][description]" class="form-textarea" rows="4"></textarea>
        </div>
        <button type="button" class="btn-remove" onclick="removeItem(this, 'experience')">Remove</button>
    `;
    container.appendChild(newItem);
    experienceCount++;
    updateProfileScore();
    saveResumeData();
}

function addProject() {
    const container = document.getElementById('projects-container');
    if (!container) return;
    
    const newItem = document.createElement('div');
    newItem.className = 'project-item';
    newItem.innerHTML = `
        <div class="form-grid">
            <div class="form-group">
                <label class="form-label">Project Name</label>
                <input type="text" name="projects[${projectCount}][name]" class="form-input">
            </div>
            <div class="form-group">
                <label class="form-label">Technologies</label>
                <input type="text" name="projects[${projectCount}][technologies]" class="form-input">
            </div>
            <div class="form-group">
                <label class="form-label">URL</label>
                <input type="url" name="projects[${projectCount}][url]" class="form-input">
            </div>
        </div>
        <div class="form-group">
            <label class="form-label">Description</label>
            <textarea name="projects[${projectCount}][description]" class="form-textarea" rows="4"></textarea>
        </div>
        <button type="button" class="btn-remove" onclick="removeItem(this, 'project')">Remove</button>
    `;
    container.appendChild(newItem);
    projectCount++;
    updateProfileScore();
    saveResumeData();
}

function addEducation() {
    const container = document.getElementById('education-container');
    if (!container) return;
    
    const newItem = document.createElement('div');
    newItem.className = 'education-item';
    newItem.innerHTML = `
        <div class="form-grid">
            <div class="form-group">
                <label class="form-label">Degree</label>
                <input type="text" name="educations[${educationCount}][degree]" class="form-input">
            </div>
            <div class="form-group">
                <label class="form-label">Institution</label>
                <input type="text" name="educations[${educationCount}][institution]" class="form-input">
            </div>
            <div class="form-group">
                <label class="form-label">Location</label>
                <input type="text" name="educations[${educationCount}][location]" class="form-input">
            </div>
            <div class="form-group">
                <label class="form-label">Graduation Date</label>
                <input type="text" name="educations[${educationCount}][graduationDate]" class="form-input">
            </div>
            <div class="form-group">
                <label class="form-label">GPA</label>
                <input type="text" name="educations[${educationCount}][gpa]" class="form-input">
            </div>
        </div>
        <button type="button" class="btn-remove" onclick="removeItem(this, 'education')">Remove</button>
    `;
    container.appendChild(newItem);
    educationCount++;
    updateProfileScore();
    saveResumeData();
}

function addCertification() {
    const container = document.getElementById('certifications-container');
    if (!container) return;
    
    const newItem = document.createElement('div');
    newItem.className = 'certification-item';
    newItem.innerHTML = `
        <div class="form-grid">
            <div class="form-group">
                <label class="form-label">Certification Name</label>
                <input type="text" name="certifications[${certificationCount}][name]" class="form-input">
            </div>
            <div class="form-group">
                <label class="form-label">Issuing Organization</label>
                <input type="text" name="certifications[${certificationCount}][issuer]" class="form-input">
            </div>
            <div class="form-group">
                <label class="form-label">Date</label>
                <input type="text" name="certifications[${certificationCount}][date]" class="form-input">
            </div>
            <div class="form-group">
                <label class="form-label">URL</label>
                <input type="url" name="certifications[${certificationCount}][url]" class="form-input">
            </div>
        </div>
        <button type="button" class="btn-remove" onclick="removeItem(this, 'certification')">Remove</button>
    `;
    container.appendChild(newItem);
    certificationCount++;
    updateProfileScore();
    saveResumeData();
}

function addLanguage() {
    const container = document.getElementById('languages-container');
    if (!container) return;
    
    const newItem = document.createElement('div');
    newItem.className = 'language-item';
    newItem.innerHTML = `
        <div class="form-grid">
            <div class="form-group">
                <label class="form-label">Language</label>
                <input type="text" name="languages[${languageCount}][language]" class="form-input">
            </div>
            <div class="form-group">
                <label class="form-label">Proficiency</label>
                <select name="languages[${languageCount}][proficiency]" class="form-input">
                    <option value="">Select proficiency</option>
                    <option value="Native">Native</option>
                    <option value="Fluent">Fluent</option>
                    <option value="Professional Working">Professional Working</option>
                    <option value="Limited Working">Limited Working</option>
                    <option value="Elementary">Elementary</option>
                </select>
            </div>
        </div>
        <button type="button" class="btn-remove" onclick="removeItem(this, 'language')">Remove</button>
    `;
    container.appendChild(newItem);
    languageCount++;
    updateProfileScore();
    saveResumeData();
}

function addVolunteering() {
    const container = document.getElementById('volunteering-container');
    if (!container) return;
    
    const newItem = document.createElement('div');
    newItem.className = 'volunteering-item';
    newItem.innerHTML = `
        <div class="form-grid">
            <div class="form-group">
                <label class="form-label">Organization</label>
                <input type="text" name="volunteering[${volunteeringCount}][organization]" class="form-input">
            </div>
            <div class="form-group">
                <label class="form-label">Role</label>
                <input type="text" name="volunteering[${volunteeringCount}][role]" class="form-input">
            </div>
            <div class="form-group">
                <label class="form-label">Start Date</label>
                <input type="text" name="volunteering[${volunteeringCount}][startDate]" class="form-input">
            </div>
            <div class="form-group">
                <label class="form-label">End Date</label>
                <input type="text" name="volunteering[${volunteeringCount}][endDate]" class="form-input">
            </div>
        </div>
        <div class="form-group">
            <label class="form-label">Description</label>
            <textarea name="volunteering[${volunteeringCount}][description]" class="form-textarea" rows="3"></textarea>
        </div>
        <button type="button" class="btn-remove" onclick="removeItem(this, 'volunteering')">Remove</button>
    `;
    container.appendChild(newItem);
    volunteeringCount++;
    updateProfileScore();
    saveResumeData();
}

function removeItem(button, type) {
    button.closest(`.${type}-item`)?.remove();
    updateProfileScore();
    saveResumeData();
}

// Template Selection
function initializeTemplateSelection() {
    // Sidebar templates
    const templateCardsSidebar = document.querySelectorAll('.template-card-sidebar');
    templateCardsSidebar.forEach(card => {
        card.addEventListener('click', function() {
            const templateId = this.dataset.template;
            selectTemplate(templateId);
            saveResumeData();
            updatePreviewIfVisible();
        });
    });

    // Regular templates (if any)
    const templateCards = document.querySelectorAll('.template-card');
    templateCards.forEach(card => {
        card.addEventListener('click', function() {
            const templateId = this.dataset.template;
            selectTemplate(templateId);
            saveResumeData();
            updatePreviewIfVisible();
        });
    });
}

function selectTemplate(templateId) {
    // Update sidebar templates
    document.querySelectorAll('.template-card-sidebar').forEach(card => {
        card.classList.remove('selected');
        const check = card.querySelector('.template-check-small');
        if (check) check.remove();
    });
    const selectedCardSidebar = document.querySelector(`.template-card-sidebar[data-template="${templateId}"]`);
    if (selectedCardSidebar) {
        selectedCardSidebar.classList.add('selected');
        const check = document.createElement('div');
        check.className = 'template-check-small';
        check.textContent = '✓';
        selectedCardSidebar.appendChild(check);
    }

    // Update regular templates (if any)
    document.querySelectorAll('.template-card').forEach(card => {
        card.classList.remove('selected');
        const check = card.querySelector('.template-check');
        if (check) check.remove();
    });
    const selectedCard = document.querySelector(`.template-card[data-template="${templateId}"]`);
    if (selectedCard) {
        selectedCard.classList.add('selected');
        const check = document.createElement('div');
        check.className = 'template-check';
        check.textContent = '✓';
        selectedCard.appendChild(check);
    }

    // Update current template name display
    const templateName = selectedCardSidebar?.querySelector('.template-name-small')?.textContent || 'Engineering (ATS)';
    const currentTemplateNameEl = document.getElementById('currentTemplateName');
    if (currentTemplateNameEl) currentTemplateNameEl.textContent = templateName;
}

// Layout Controls
function updateSliderValue(slider) {
    const setting = slider.dataset.setting;
    let valueSpan;
    
    if (slider.classList.contains('slider-sidebar')) {
        valueSpan = slider.parentElement.querySelector('.slider-value-sidebar');
    } else {
        valueSpan = slider.parentElement.querySelector('.slider-value');
    }
    
    if (valueSpan) {
        if (setting === 'pageMargins') {
            valueSpan.textContent = slider.value + 'mm';
            const currentEl = document.getElementById('currentPageMargins');
            if (currentEl) currentEl.textContent = slider.value + 'mm';
        } else if (setting === 'fontScale') {
            valueSpan.textContent = slider.value + 'x';
            const currentEl = document.getElementById('currentFontScale');
            if (currentEl) currentEl.textContent = slider.value + 'x';
        } else if (setting === 'lineHeight') {
            valueSpan.textContent = slider.value;
            const currentEl = document.getElementById('currentLineHeight');
            if (currentEl) currentEl.textContent = slider.value;
        } else {
            valueSpan.textContent = slider.value;
        }
    }
}

function updateSliderValues() {
    document.querySelectorAll('.slider, .slider-sidebar').forEach(slider => {
        updateSliderValue(slider);
    });
}

// Profile Score Calculation
function updateProfileScore() {
    let score = 0;
    
    // Personal info (20 points)
    const fullName = document.querySelector('input[name="personal[fullName]"]')?.value;
    const email = document.querySelector('input[name="personal[email]"]')?.value;
    if (fullName) score += 10;
    if (email) score += 10;
    
    // Summary (15 points)
    const summary = document.querySelector('textarea[name="summary"]')?.value;
    if (summary && summary.length > 50) score += 15;
    
    // Skills (15 points)
    if (skillsArray.length > 0) score += Math.min(15, skillsArray.length * 2);
    
    // Experience (25 points)
    const experiences = document.querySelectorAll('.experience-item').length;
    if (experiences > 0) score += Math.min(25, experiences * 8);
    
    // Education (15 points)
    const educations = document.querySelectorAll('.education-item').length;
    if (educations > 0) score += Math.min(15, educations * 15);
    
    // Projects (10 points)
    const projects = document.querySelectorAll('.project-item').length;
    if (projects > 0) score += Math.min(10, projects * 5);
    
    score = Math.min(100, score);
    
    const scoreEl = document.getElementById('profileScore');
    const fillEl = document.getElementById('scoreFill');
    if (scoreEl) scoreEl.textContent = score + '%';
    if (fillEl) fillEl.style.width = score + '%';
}

// URL Management
function updateURL() {
    const url = new URL(window.location);
    url.searchParams.set('tab', currentTab);
    url.searchParams.set('section', currentSection);
    window.history.pushState({}, '', url);
}

// Notification system
function showNotification(message, type = 'success') {
    // Remove existing notification
    const existing = document.querySelector('.notification');
    if (existing) existing.remove();
    
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 80px;
        right: 24px;
        background: ${type === 'error' ? '#ef4444' : '#22c55e'};
        color: white;
        padding: 12px 24px;
        border-radius: 8px;
        box-shadow: 0 4px 6px rgba(0,0,0,0.1);
        z-index: 1000;
        animation: slideIn 0.3s ease;
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Utility function
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Add CSS for notifications
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);
