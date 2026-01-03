let experienceCount = 1;
let educationCount = 1;
let skillCount = 0;
let skillsArray = [];

function addExperience() {
    const container = document.getElementById('experience-container');
    const newItem = document.createElement('div');
    newItem.className = 'experience-item';
    newItem.innerHTML = `
        <div class="form-grid">
            <div class="form-group">
                <label>Job Title <span class="required">*</span></label>
                <input type="text" name="experiences[${experienceCount}][jobTitle]" 
                       class="form-input" placeholder="Software Engineer" required>
            </div>
            <div class="form-group">
                <label>Company <span class="required">*</span></label>
                <input type="text" name="experiences[${experienceCount}][company]" 
                       class="form-input" placeholder="Tech Company Inc." required>
            </div>
            <div class="form-group">
                <label>Location</label>
                <input type="text" name="experiences[${experienceCount}][location]" 
                       class="form-input" placeholder="New York, NY">
            </div>
            <div class="form-group">
                <label>Start Date</label>
                <input type="text" name="experiences[${experienceCount}][startDate]" 
                       class="form-input" placeholder="Jan 2020">
            </div>
            <div class="form-group">
                <label>End Date</label>
                <input type="text" name="experiences[${experienceCount}][endDate]" 
                       class="form-input" placeholder="Present">
            </div>
        </div>
        <div class="form-group">
            <label>Description</label>
            <textarea name="experiences[${experienceCount}][description]" 
                      class="form-textarea" rows="3" 
                      placeholder="Describe your responsibilities and achievements..."></textarea>
        </div>
        <button type="button" class="btn-secondary" onclick="removeExperience(this)" 
                style="margin-top: 10px;">Remove</button>
    `;
    container.appendChild(newItem);
    experienceCount++;
}

function removeExperience(button) {
    button.closest('.experience-item').remove();
}

function addEducation() {
    const container = document.getElementById('education-container');
    const newItem = document.createElement('div');
    newItem.className = 'education-item';
    newItem.innerHTML = `
        <div class="form-grid">
            <div class="form-group">
                <label>Degree <span class="required">*</span></label>
                <input type="text" name="educations[${educationCount}][degree]" 
                       class="form-input" placeholder="Bachelor of Science" required>
            </div>
            <div class="form-group">
                <label>Institution <span class="required">*</span></label>
                <input type="text" name="educations[${educationCount}][institution]" 
                       class="form-input" placeholder="University Name" required>
            </div>
            <div class="form-group">
                <label>Location</label>
                <input type="text" name="educations[${educationCount}][location]" 
                       class="form-input" placeholder="City, State">
            </div>
            <div class="form-group">
                <label>Graduation Date</label>
                <input type="text" name="educations[${educationCount}][graduationDate]" 
                       class="form-input" placeholder="May 2020">
            </div>
            <div class="form-group">
                <label>GPA</label>
                <input type="text" name="educations[${educationCount}][gpa]" 
                       class="form-input" placeholder="3.8">
            </div>
        </div>
        <button type="button" class="btn-secondary" onclick="removeEducation(this)" 
                style="margin-top: 10px;">Remove</button>
    `;
    container.appendChild(newItem);
    educationCount++;
}

function removeEducation(button) {
    button.closest('.education-item').remove();
}

document.addEventListener('DOMContentLoaded', function() {
    const skillInput = document.getElementById('skill-input');
    const skillsContainer = document.getElementById('skills-container');
    const skillsHidden = document.getElementById('skills-hidden');
    
    if (skillInput && skillsContainer) {
        skillInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                const skill = this.value.trim();
                if (skill && !skillsArray.includes(skill)) {
                    skillsArray.push(skill);
                    
                    const skillTag = document.createElement('span');
                    skillTag.className = 'skill-tag';
                    skillTag.textContent = skill;
                    skillTag.onclick = function() {
                        const index = skillsArray.indexOf(skill);
                        if (index > -1) {
                            skillsArray.splice(index, 1);
                        }
                        this.remove();
                        updateSkillsHidden();
                    };
                    
                    skillsContainer.appendChild(skillTag);
                    this.value = '';
                    updateSkillsHidden();
                }
            }
        });
    }
    
    function updateSkillsHidden() {
        if (skillsHidden) {
            skillsHidden.value = JSON.stringify(skillsArray);
        }
    }
    
    // Update skills before form submission
    const form = document.getElementById('resumeForm');
    if (form) {
        form.addEventListener('submit', function() {
            // Create hidden inputs for each skill
            skillsArray.forEach((skill, index) => {
                const hiddenInput = document.createElement('input');
                hiddenInput.type = 'hidden';
                hiddenInput.name = `skills[${index}]`;
                hiddenInput.value = skill;
                form.appendChild(hiddenInput);
            });
        });
    }
});

