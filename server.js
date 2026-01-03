const express = require('express');
const path = require('path');
const bodyParser = require('body-parser');
const multer = require('multer');
const { body, validationResult } = require('express-validator');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3001;

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'public/uploads/');
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, 'profile-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({ 
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
    fileFilter: (req, file, cb) => {
        const allowedTypes = /jpeg|jpg|png|gif/;
        const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = allowedTypes.test(file.mimetype);
        if (extname && mimetype) {
            return cb(null, true);
        }
        cb(new Error('Only image files are allowed'));
    }
});

// View engine setup
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json({ limit: '10mb' }));
app.use(express.static(path.join(__dirname, 'public')));

// Ensure directories exist
const uploadsDir = path.join(__dirname, 'public', 'uploads');
const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}
if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
}

// Templates configuration
const templates = [
    { id: 'engineering', name: 'Engineering (ATS)', desc: 'Top Tech Standard', icon: '⚙️' },
    { id: 'classic', name: 'Classic', desc: 'Timeless & Clean', icon: '📄' },
    { id: 'modern', name: 'Modern', desc: 'Sidebar & Photo', icon: '✨' },
    { id: 'minimal', name: 'Minimal', desc: 'Centered & Simple', icon: '🎯' },
    { id: 'executive', name: 'Executive', desc: 'Bold Header', icon: '👔' }
];

// Default resume data structure
const getDefaultResumeData = () => ({
    personal: {
        fullName: '',
        jobTitle: '',
        email: '',
        phone: '',
        address: '',
        profilePhoto: ''
    },
    summary: '',
    skills: [],
    experiences: [],
    projects: [],
    educations: [],
    certifications: [],
    languages: [],
    volunteering: [],
    interests: [],
    selectedTemplate: 'engineering',
    layoutSettings: {
        pageMargins: 15,
        fontScale: 1.0,
        lineHeight: 1.5
    }
});

// Routes
app.get('/', (req, res) => {
    const tab = req.query.tab || 'editor';
    const section = req.query.section || 'personal';
    
    res.render('main', {
        tab: tab,
        section: section,
        resumeData: getDefaultResumeData(),
        templates: templates,
        errors: null
    });
});

// Save resume data
app.post('/api/save', upload.single('profilePhoto'), (req, res) => {
    try {
        let data = req.body;
        
        // If it's JSON body, parse it
        if (typeof data === 'string' || (req.headers['content-type'] && req.headers['content-type'].includes('application/json'))) {
            data = typeof data === 'string' ? JSON.parse(data) : req.body;
        }
        
        const resumeData = {
            personal: {
                fullName: data.personal?.fullName || data['personal[fullName]'] || '',
                jobTitle: data.personal?.jobTitle || data['personal[jobTitle]'] || '',
                email: data.personal?.email || data['personal[email]'] || '',
                phone: data.personal?.phone || data['personal[phone]'] || '',
                address: data.personal?.address || data['personal[address]'] || '',
                profilePhoto: req.file ? '/uploads/' + req.file.filename : (data.personal?.profilePhoto || '')
            },
            summary: data.summary || '',
            skills: Array.isArray(data.skills) ? data.skills : (data.skills ? (typeof data.skills === 'string' ? JSON.parse(data.skills) : []) : []),
            experiences: Array.isArray(data.experiences) ? data.experiences : [],
            projects: Array.isArray(data.projects) ? data.projects : [],
            educations: Array.isArray(data.educations) ? data.educations : [],
            certifications: Array.isArray(data.certifications) ? data.certifications : [],
            languages: Array.isArray(data.languages) ? data.languages : [],
            volunteering: Array.isArray(data.volunteering) ? data.volunteering : [],
            interests: Array.isArray(data.interests) ? data.interests : (data.interests ? (typeof data.interests === 'string' ? JSON.parse(data.interests) : []) : []),
            selectedTemplate: data.selectedTemplate || 'engineering',
            layoutSettings: {
                pageMargins: parseFloat(data.layoutSettings?.pageMargins || data['layoutSettings[pageMargins]'] || 15),
                fontScale: parseFloat(data.layoutSettings?.fontScale || data['layoutSettings[fontScale]'] || 1.0),
                lineHeight: parseFloat(data.layoutSettings?.lineHeight || data['layoutSettings[lineHeight]'] || 1.5)
            }
        };

        // Save to file
        const filename = path.join(dataDir, 'resume-data.json');
        fs.writeFileSync(filename, JSON.stringify(resumeData, null, 2));

        res.json({
            success: true,
            message: 'Resume saved successfully',
            resumeData: resumeData
        });
    } catch (error) {
        console.error('Save error:', error);
        res.status(500).json({
            success: false,
            message: 'Error saving resume: ' + error.message
        });
    }
});

// Load resume data
app.get('/api/load', (req, res) => {
    try {
        const filename = path.join(dataDir, 'resume-data.json');
        if (fs.existsSync(filename)) {
            const data = fs.readFileSync(filename, 'utf8');
            const resumeData = JSON.parse(data);
            res.json({
                success: true,
                resumeData: resumeData
            });
        } else {
            res.json({
                success: true,
                resumeData: getDefaultResumeData()
            });
        }
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error loading resume: ' + error.message
        });
    }
});

// Export resume as JSON
app.get('/api/export', (req, res) => {
    try {
        const filename = path.join(dataDir, 'resume-data.json');
        if (fs.existsSync(filename)) {
            const data = fs.readFileSync(filename, 'utf8');
            res.setHeader('Content-Type', 'application/json');
            res.setHeader('Content-Disposition', 'attachment; filename=resume-data.json');
            res.send(data);
        } else {
            res.status(404).json({
                success: false,
                message: 'No resume data found'
            });
        }
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error exporting resume: ' + error.message
        });
    }
});

// Import resume from JSON
app.post('/api/import', upload.single('resumeFile'), (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'No file uploaded'
            });
        }

        const filePath = req.file.path;
        const data = fs.readFileSync(filePath, 'utf8');
        const resumeData = JSON.parse(data);

        // Save to main data file
        const filename = path.join(dataDir, 'resume-data.json');
        fs.writeFileSync(filename, JSON.stringify(resumeData, null, 2));

        // Delete uploaded file
        fs.unlinkSync(filePath);

        res.json({
            success: true,
            message: 'Resume imported successfully',
            resumeData: resumeData
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error importing resume: ' + error.message
        });
    }
});

// ATS Analysis
app.post('/api/ats/analyze', (req, res) => {
    try {
        const jobDescription = req.body.jobDescription || '';
        const resumeData = req.body.resumeData || {};

        if (!jobDescription) {
            return res.json({
                success: false,
                message: 'Job description is required'
            });
        }

        // Simple keyword matching algorithm
        const resumeText = JSON.stringify(resumeData).toLowerCase();
        const jdWords = jobDescription.toLowerCase()
            .replace(/[^\w\s]/g, ' ')
            .split(/\s+/)
            .filter(word => word.length > 3);

        const uniqueJdWords = [...new Set(jdWords)];
        const matchedWords = uniqueJdWords.filter(word => resumeText.includes(word));
        const matchScore = Math.round((matchedWords.length / uniqueJdWords.length) * 100);

        const missingKeywords = uniqueJdWords.filter(word => !resumeText.includes(word)).slice(0, 10);

        res.json({
            success: true,
            matchScore: matchScore,
            matchedKeywords: matchedWords.length,
            totalKeywords: uniqueJdWords.length,
            missingKeywords: missingKeywords,
            analysis: `Your resume matches ${matchScore}% of the job description keywords. ${missingKeywords.length > 0 ? 'Consider adding: ' + missingKeywords.join(', ') : 'Great match!'}`
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error analyzing resume: ' + error.message
        });
    }
});

// Generate Preview HTML
app.post('/api/preview', (req, res) => {
    try {
        const resumeData = req.body.resumeData || getDefaultResumeData();
        res.json({
            success: true,
            html: generatePreviewHTML(resumeData)
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error generating preview: ' + error.message
        });
    }
});

// Auto-fill demo data
app.get('/api/autofill', (req, res) => {
    const demoData = {
        personal: {
            fullName: 'John Doe',
            jobTitle: 'Senior Software Engineer',
            email: 'john.doe@example.com',
            phone: '+1 (555) 123-4567',
            address: 'San Francisco, CA, USA',
            profilePhoto: ''
        },
        summary: 'Experienced software engineer with 8+ years of expertise in full-stack development, cloud architecture, and team leadership. Proven track record of delivering scalable solutions and driving technical innovation.',
        skills: ['JavaScript', 'Python', 'React', 'Node.js', 'AWS', 'Docker', 'Kubernetes', 'MongoDB', 'PostgreSQL'],
        experiences: [{
            jobTitle: 'Senior Software Engineer',
            company: 'Tech Corp Inc.',
            location: 'San Francisco, CA',
            startDate: '01/2020',
            endDate: 'Present',
            description: 'Led development of microservices architecture serving 1M+ users. Mentored team of 5 engineers and improved system performance by 40%.'
        }],
        projects: [{
            name: 'E-Commerce Platform',
            description: 'Built scalable e-commerce platform using React and Node.js',
            technologies: 'React, Node.js, MongoDB',
            url: 'https://example.com'
        }],
        educations: [{
            degree: 'Bachelor of Science in Computer Science',
            institution: 'University of California',
            location: 'Berkeley, CA',
            graduationDate: '2016',
            gpa: '3.8'
        }],
        certifications: [{
            name: 'AWS Certified Solutions Architect',
            issuer: 'Amazon Web Services',
            date: '2022',
            url: ''
        }],
        languages: [{
            language: 'English',
            proficiency: 'Native'
        }],
        volunteering: [],
        interests: ['Open Source', 'Photography', 'Hiking'],
        selectedTemplate: 'engineering',
        layoutSettings: {
            pageMargins: 15,
            fontScale: 1.0,
            lineHeight: 1.5
        }
    };

    res.json({
        success: true,
        resumeData: demoData
    });
});

// Helper function to generate preview HTML
function generatePreviewHTML(resumeData) {
    const escapeHtml = (text) => {
        if (!text) return '';
        return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#039;');
    };

    const personal = resumeData.personal || {};
    const layout = resumeData.layoutSettings || {};
    const template = resumeData.selectedTemplate || 'engineering';
    
    // Generate template-specific HTML
    switch(template) {
        case 'engineering':
            return generateEngineeringTemplate(resumeData, escapeHtml, layout);
        case 'classic':
            return generateClassicTemplate(resumeData, escapeHtml, layout);
        case 'modern':
            return generateModernTemplate(resumeData, escapeHtml, layout);
        case 'minimal':
            return generateMinimalTemplate(resumeData, escapeHtml, layout);
        case 'executive':
            return generateExecutiveTemplate(resumeData, escapeHtml, layout);
        default:
            return generateEngineeringTemplate(resumeData, escapeHtml, layout);
    }
}

// Engineering (ATS) Template - Dense, no-nonsense, high information density
function generateEngineeringTemplate(resumeData, escapeHtml, layout) {
    const personal = resumeData.personal || {};
    let html = `
    <style>
        .resume-preview-content {
            font-family: 'Arial', 'Helvetica', sans-serif;
            line-height: ${layout.lineHeight || 1.4};
            font-size: ${(layout.fontScale || 1.0) * 11}px;
            padding: ${layout.pageMargins || 15}mm;
            color: #1a1a1a;
        }
        .resume-header {
            text-align: center;
            border-bottom: 2px solid #333;
            padding-bottom: 10px;
            margin-bottom: 15px;
        }
        .resume-header h1 {
            color: #000;
            margin: 0 0 5px 0;
            font-size: ${(layout.fontScale || 1.0) * 22}px;
            font-weight: 700;
            letter-spacing: 0.5px;
        }
        .contact-info {
            color: #555;
            font-size: ${(layout.fontScale || 1.0) * 10}px;
            display: flex;
            justify-content: center;
            gap: 10px;
            flex-wrap: wrap;
        }
        .resume-section {
            margin-bottom: 12px;
        }
        .resume-section h2 {
            color: #000;
            border-bottom: 1px solid #333;
            padding-bottom: 3px;
            margin-bottom: 8px;
            font-size: ${(layout.fontScale || 1.0) * 14}px;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 1px;
        }
        .section-item {
            margin-bottom: 10px;
        }
        .section-item h3 {
            margin: 0;
            font-size: ${(layout.fontScale || 1.0) * 12}px;
            font-weight: 600;
        }
        .section-item .meta {
            color: #555;
            font-size: ${(layout.fontScale || 1.0) * 10}px;
            margin: 2px 0;
            display: flex;
            justify-content: space-between;
        }
        .section-item p {
            margin: 3px 0;
            font-size: ${(layout.fontScale || 1.0) * 11}px;
        }
        .skills-list {
            display: flex;
            flex-wrap: wrap;
            gap: 5px;
        }
        .skill-tag {
            background: #f0f0f0;
            color: #000;
            padding: 2px 8px;
            border: 1px solid #ddd;
            font-size: ${(layout.fontScale || 1.0) * 10}px;
        }
    </style>
    <div class="resume-preview-content">`;

    // Header - Centered
    html += `<div class="resume-header">`;
    html += `<h1>${escapeHtml(personal.fullName || 'Your Name')}</h1>`;
    if (personal.jobTitle) {
        html += `<div style="font-size: ${(layout.fontScale || 1.0) * 11}px; margin-bottom: 5px;">${escapeHtml(personal.jobTitle)}</div>`;
    }
    html += `<div class="contact-info">`;
    if (personal.email) html += `${escapeHtml(personal.email)}`;
    if (personal.phone) html += `${escapeHtml(personal.phone)}`;
    if (personal.address) html += `${escapeHtml(personal.address)}`;
    html += `</div></div>`;

    // Summary
    if (resumeData.summary) {
        html += `<div class="resume-section"><h2>Summary</h2><p>${escapeHtml(resumeData.summary).replace(/\n/g, '<br>')}</p></div>`;
    }

    // Experience
    if (resumeData.experiences && resumeData.experiences.length > 0) {
        html += `<div class="resume-section"><h2>Experience</h2>`;
        resumeData.experiences.forEach((exp, idx) => {
            if (exp.jobTitle || exp.company) {
                html += `<div class="section-item">`;
                html += `<h3>${escapeHtml(exp.jobTitle || '')}${exp.jobTitle && exp.company ? ' at ' : ''}${escapeHtml(exp.company || '')}</h3>`;
                html += `<div class="meta">`;
                if (exp.location) html += `${escapeHtml(exp.location)}`;
                if (exp.startDate) html += ` | ${escapeHtml(exp.startDate)} - ${escapeHtml(exp.endDate || 'Present')}`;
                html += `</div>`;
                if (exp.description) {
                    html += `<p>${escapeHtml(exp.description).replace(/\n/g, '<br>')}</p>`;
                }
                html += `</div>`;
                if (idx < resumeData.experiences.length - 1) html += `<hr style="margin: 15px 0; border: none; border-top: 1px solid #e5e7eb;">`;
            }
        });
        html += `</div>`;
    }

    // Projects
    if (resumeData.projects && resumeData.projects.length > 0) {
        html += `<div class="resume-section"><h2>Projects</h2>`;
        resumeData.projects.forEach((proj, idx) => {
            if (proj.name || proj.description) {
                html += `<div class="section-item">`;
                html += `<h3>${escapeHtml(proj.name || '')}${proj.url ? ` - <a href="${escapeHtml(proj.url)}" target="_blank">Link</a>` : ''}</h3>`;
                if (proj.technologies) {
                    html += `<div class="meta">${escapeHtml(proj.technologies)}</div>`;
                }
                if (proj.description) {
                    html += `<p>${escapeHtml(proj.description).replace(/\n/g, '<br>')}</p>`;
                }
                html += `</div>`;
                if (idx < resumeData.projects.length - 1) html += `<hr style="margin: 15px 0; border: none; border-top: 1px solid #e5e7eb;">`;
            }
        });
        html += `</div>`;
    }

    // Education
    if (resumeData.educations && resumeData.educations.length > 0) {
        html += `<div class="resume-section"><h2>Education</h2>`;
        resumeData.educations.forEach((edu, idx) => {
            if (edu.degree || edu.institution) {
                html += `<div class="section-item">`;
                html += `<h3>${escapeHtml(edu.degree || '')}${edu.degree && edu.institution ? ', ' : ''}${escapeHtml(edu.institution || '')}</h3>`;
                html += `<div class="meta">`;
                if (edu.location) html += `${escapeHtml(edu.location)}`;
                if (edu.graduationDate) html += ` | ${escapeHtml(edu.graduationDate)}`;
                if (edu.gpa) html += ` | GPA: ${escapeHtml(edu.gpa)}`;
                html += `</div>`;
                html += `</div>`;
                if (idx < resumeData.educations.length - 1) html += `<hr style="margin: 15px 0; border: none; border-top: 1px solid #e5e7eb;">`;
            }
        });
        html += `</div>`;
    }

    // Certifications
    if (resumeData.certifications && resumeData.certifications.length > 0) {
        html += `<div class="resume-section"><h2>Certifications</h2>`;
        resumeData.certifications.forEach((cert, idx) => {
            if (cert.name || cert.issuer) {
                html += `<div class="section-item">`;
                html += `<h3>${escapeHtml(cert.name || '')}${cert.issuer ? ` - ${escapeHtml(cert.issuer)}` : ''}</h3>`;
                if (cert.date) html += `<div class="meta">${escapeHtml(cert.date)}</div>`;
                html += `</div>`;
                if (idx < resumeData.certifications.length - 1) html += `<hr style="margin: 15px 0; border: none; border-top: 1px solid #e5e7eb;">`;
            }
        });
        html += `</div>`;
    }

    // Skills
    if (resumeData.skills && resumeData.skills.length > 0) {
        html += `<div class="resume-section"><h2>Skills</h2><div class="skills-list">`;
        resumeData.skills.forEach(skill => {
            html += `<span class="skill-tag">${escapeHtml(skill)}</span>`;
        });
        html += `</div></div>`;
    }

    // Languages
    if (resumeData.languages && resumeData.languages.length > 0) {
        html += `<div class="resume-section"><h2>Languages</h2>`;
        resumeData.languages.forEach((lang, idx) => {
            if (lang.language) {
                html += `<div class="section-item">`;
                html += `<strong>${escapeHtml(lang.language)}</strong>${lang.proficiency ? ` - ${escapeHtml(lang.proficiency)}` : ''}`;
                html += `</div>`;
            }
        });
        html += `</div>`;
    }

    // Volunteering
    if (resumeData.volunteering && resumeData.volunteering.length > 0) {
        html += `<div class="resume-section"><h2>Volunteering</h2>`;
        resumeData.volunteering.forEach((vol, idx) => {
            if (vol.organization || vol.role) {
                html += `<div class="section-item">`;
                html += `<h3>${escapeHtml(vol.role || '')}${vol.role && vol.organization ? ' at ' : ''}${escapeHtml(vol.organization || '')}</h3>`;
                if (vol.startDate) {
                    html += `<div class="meta">${escapeHtml(vol.startDate)} - ${escapeHtml(vol.endDate || 'Present')}</div>`;
                }
                if (vol.description) {
                    html += `<p>${escapeHtml(vol.description).replace(/\n/g, '<br>')}</p>`;
                }
                html += `</div>`;
                if (idx < resumeData.volunteering.length - 1) html += `<hr style="margin: 15px 0; border: none; border-top: 1px solid #e5e7eb;">`;
            }
        });
        html += `</div>`;
    }

    // Interests
    if (resumeData.interests && resumeData.interests.length > 0) {
        html += `<div class="resume-section"><h2>Interests</h2><div class="skills-list">`;
        resumeData.interests.forEach(interest => {
            html += `<span class="skill-tag">${escapeHtml(interest)}</span>`;
        });
        html += `</div></div>`;
    }

    html += `</div>`;
    return html;
}

// Classic Template - Timeless, traditional, serif fonts
function generateClassicTemplate(resumeData, escapeHtml, layout) {
    const personal = resumeData.personal || {};
    let html = `
    <style>
        .resume-preview-content {
            font-family: 'Georgia', 'Times New Roman', serif;
            line-height: ${layout.lineHeight || 1.6};
            font-size: ${(layout.fontScale || 1.0) * 13}px;
            padding: ${layout.pageMargins || 20}mm;
            color: #2c3e50;
        }
        .resume-header {
            text-align: left;
            border-bottom: 3px solid #34495e;
            padding-bottom: 15px;
            margin-bottom: 25px;
        }
        .resume-header h1 {
            color: #2c3e50;
            margin: 0 0 8px 0;
            font-size: ${(layout.fontScale || 1.0) * 28}px;
            font-weight: 700;
        }
        .contact-info {
            color: #5a6c7d;
            font-size: ${(layout.fontScale || 1.0) * 12}px;
        }
        .resume-section {
            margin-bottom: 22px;
        }
        .resume-section h2 {
            color: #34495e;
            border-bottom: 2px solid #bdc3c7;
            padding-bottom: 5px;
            margin-bottom: 12px;
            font-size: ${(layout.fontScale || 1.0) * 16}px;
            font-weight: 600;
            text-transform: capitalize;
        }
        .section-item {
            margin-bottom: 12px;
        }
        .section-item h3 {
            margin: 0 0 4px 0;
            font-size: ${(layout.fontScale || 1.0) * 14}px;
            font-weight: 600;
            color: #2c3e50;
        }
        .section-item .meta {
            color: #7f8c8d;
            font-size: ${(layout.fontScale || 1.0) * 11}px;
            margin: 4px 0;
            font-style: italic;
        }
        .section-item p {
            margin: 6px 0;
            font-size: ${(layout.fontScale || 1.0) * 12}px;
            text-align: justify;
        }
        .skills-list {
            display: flex;
            flex-wrap: wrap;
            gap: 8px;
        }
        .skill-tag {
            background: #ecf0f1;
            color: #2c3e50;
            padding: 4px 10px;
            border: 1px solid #bdc3c7;
            font-size: ${(layout.fontScale || 1.0) * 11}px;
        }
    </style>
    <div class="resume-preview-content">`;

    html += generateCommonSections(resumeData, escapeHtml, layout, personal);
    html += `</div>`;
    return html;
}

// Modern Template - Two-column, sidebar with photo
function generateModernTemplate(resumeData, escapeHtml, layout) {
    const personal = resumeData.personal || {};
    let html = `
    <style>
        .resume-preview-content {
            font-family: 'Arial', 'Helvetica', sans-serif;
            line-height: ${layout.lineHeight || 1.5};
            font-size: ${(layout.fontScale || 1.0) * 13}px;
            padding: 0;
            color: #333;
            display: flex;
        }
        .sidebar-modern {
            width: 35%;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: ${layout.pageMargins || 20}mm;
        }
        .main-modern {
            width: 65%;
            padding: ${layout.pageMargins || 20}mm;
            background: white;
        }
        .profile-photo-modern {
            width: 120px;
            height: 120px;
            border-radius: 50%;
            object-fit: cover;
            border: 4px solid white;
            margin: 0 auto 20px;
            display: block;
        }
        .sidebar-section {
            margin-bottom: 25px;
        }
        .sidebar-section h2 {
            color: white;
            font-size: ${(layout.fontScale || 1.0) * 16}px;
            margin-bottom: 10px;
            text-transform: uppercase;
            letter-spacing: 1px;
        }
        .sidebar-section p, .sidebar-section div {
            color: rgba(255,255,255,0.9);
            font-size: ${(layout.fontScale || 1.0) * 12}px;
        }
        .skill-tag-modern {
            background: rgba(255,255,255,0.2);
            color: white;
            padding: 4px 10px;
            border-radius: 15px;
            font-size: ${(layout.fontScale || 1.0) * 11}px;
            display: inline-block;
            margin: 3px;
        }
        .resume-section-modern {
            margin-bottom: 25px;
        }
        .resume-section-modern h2 {
            color: #667eea;
            font-size: ${(layout.fontScale || 1.0) * 18}px;
            margin-bottom: 12px;
            font-weight: 700;
        }
        .section-item-modern h3 {
            color: #333;
            font-size: ${(layout.fontScale || 1.0) * 14}px;
            margin: 0 0 5px 0;
            font-weight: 600;
        }
        .section-item-modern .meta {
            color: #666;
            font-size: ${(layout.fontScale || 1.0) * 11}px;
        }
        .name-modern {
            font-size: ${(layout.fontScale || 1.0) * 32}px;
            font-weight: 700;
            margin-bottom: 10px;
        }
        .title-modern {
            font-size: ${(layout.fontScale || 1.0) * 16}px;
            opacity: 0.9;
        }
    </style>
    <div class="resume-preview-content">`;
    
    // Sidebar
    html += `<div class="sidebar-modern">`;
    if (personal.profilePhoto) {
        html += `<img src="${escapeHtml(personal.profilePhoto)}" alt="Profile" class="profile-photo-modern">`;
    }
    html += `<div class="name-modern">${escapeHtml(personal.fullName || 'Your Name')}</div>`;
    if (personal.jobTitle) {
        html += `<div class="title-modern">${escapeHtml(personal.jobTitle)}</div>`;
    }
    html += `<hr style="border: none; border-top: 1px solid rgba(255,255,255,0.3); margin: 20px 0;">`;
    if (personal.email || personal.phone || personal.address) {
        html += `<div class="sidebar-section"><h2>Contact</h2>`;
        if (personal.email) html += `<div>${escapeHtml(personal.email)}</div>`;
        if (personal.phone) html += `<div>${escapeHtml(personal.phone)}</div>`;
        if (personal.address) html += `<div>${escapeHtml(personal.address)}</div>`;
        html += `</div>`;
    }
    if (resumeData.skills && resumeData.skills.length > 0) {
        html += `<div class="sidebar-section"><h2>Skills</h2>`;
        resumeData.skills.forEach(skill => {
            html += `<span class="skill-tag-modern">${escapeHtml(skill)}</span>`;
        });
        html += `</div>`;
    }
    html += `</div>`;
    
    // Main content
    html += `<div class="main-modern">`;
    if (resumeData.summary) {
        html += `<div class="resume-section-modern"><h2>Summary</h2><p>${escapeHtml(resumeData.summary).replace(/\n/g, '<br>')}</p></div>`;
    }
    html += generateSectionsForModern(resumeData, escapeHtml, layout);
    html += `</div>`;
    html += `</div>`;
    return html;
}

// Minimal Template - Centered, lots of white space
function generateMinimalTemplate(resumeData, escapeHtml, layout) {
    const personal = resumeData.personal || {};
    let html = `
    <style>
        .resume-preview-content {
            font-family: 'Arial', 'Helvetica', sans-serif;
            line-height: ${layout.lineHeight || 1.8};
            font-size: ${(layout.fontScale || 1.0) * 14}px;
            padding: ${layout.pageMargins || 30}mm;
            color: #333;
            max-width: 700px;
            margin: 0 auto;
            text-align: center;
        }
        .resume-header {
            margin-bottom: 40px;
        }
        .resume-header h1 {
            color: #2c3e50;
            margin: 0 0 10px 0;
            font-size: ${(layout.fontScale || 1.0) * 36}px;
            font-weight: 300;
            letter-spacing: 3px;
        }
        .contact-info {
            color: #7f8c8d;
            font-size: ${(layout.fontScale || 1.0) * 12}px;
            letter-spacing: 1px;
        }
        .resume-section {
            margin-bottom: 35px;
            text-align: left;
        }
        .resume-section h2 {
            color: #34495e;
            font-size: ${(layout.fontScale || 1.0) * 14}px;
            margin-bottom: 20px;
            font-weight: 400;
            text-transform: uppercase;
            letter-spacing: 2px;
            text-align: center;
        }
        .section-item {
            margin-bottom: 20px;
        }
        .section-item h3 {
            margin: 0 0 8px 0;
            font-size: ${(layout.fontScale || 1.0) * 15}px;
            font-weight: 500;
            color: #2c3e50;
        }
        .section-item .meta {
            color: #95a5a6;
            font-size: ${(layout.fontScale || 1.0) * 11}px;
            margin: 5px 0;
        }
        .section-item p {
            margin: 8px 0;
            font-size: ${(layout.fontScale || 1.0) * 13}px;
            color: #555;
        }
        .skills-list {
            display: flex;
            flex-wrap: wrap;
            gap: 10px;
            justify-content: center;
        }
        .skill-tag {
            background: transparent;
            color: #34495e;
            padding: 5px 15px;
            border: 1px solid #bdc3c7;
            font-size: ${(layout.fontScale || 1.0) * 12}px;
        }
    </style>
    <div class="resume-preview-content">`;

    html += `<div class="resume-header">`;
    html += `<h1>${escapeHtml(personal.fullName || 'Your Name')}</h1>`;
    if (personal.jobTitle) {
        html += `<div style="font-size: ${(layout.fontScale || 1.0) * 14}px; color: #7f8c8d; margin-bottom: 10px;">${escapeHtml(personal.jobTitle)}</div>`;
    }
    html += `<div class="contact-info">`;
    if (personal.email) html += `${escapeHtml(personal.email)}`;
    if (personal.phone) html += ` • ${escapeHtml(personal.phone)}`;
    if (personal.address) html += ` • ${escapeHtml(personal.address)}`;
    html += `</div></div>`;
    
    html += generateCommonSections(resumeData, escapeHtml, layout, personal);
    html += `</div>`;
    return html;
}

// Executive Template - Bold header block, grid layout
function generateExecutiveTemplate(resumeData, escapeHtml, layout) {
    const personal = resumeData.personal || {};
    let html = `
    <style>
        .resume-preview-content {
            font-family: 'Arial', 'Helvetica', sans-serif;
            line-height: ${layout.lineHeight || 1.5};
            font-size: ${(layout.fontScale || 1.0) * 13}px;
            padding: 0;
            color: #333;
        }
        .header-executive {
            background: linear-gradient(135deg, #1e3c72 0%, #2a5298 100%);
            color: white;
            padding: ${(layout.pageMargins || 20) * 1.5}mm ${layout.pageMargins || 20}mm;
            margin-bottom: 25px;
        }
        .header-executive h1 {
            color: white;
            margin: 0 0 10px 0;
            font-size: ${(layout.fontScale || 1.0) * 32}px;
            font-weight: 700;
        }
        .contact-grid {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 15px;
            margin-top: 15px;
        }
        .contact-item {
            font-size: ${(layout.fontScale || 1.0) * 12}px;
            opacity: 0.95;
        }
        .resume-section {
            margin-bottom: 25px;
            padding: 0 ${layout.pageMargins || 20}mm;
        }
        .resume-section h2 {
            color: #1e3c72;
            font-size: ${(layout.fontScale || 1.0) * 18}px;
            margin-bottom: 15px;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 1px;
            border-left: 4px solid #1e3c72;
            padding-left: 10px;
        }
        .section-item {
            margin-bottom: 15px;
        }
        .section-item h3 {
            margin: 0 0 5px 0;
            font-size: ${(layout.fontScale || 1.0) * 15}px;
            font-weight: 600;
            color: #1e3c72;
        }
        .section-item .meta {
            color: #666;
            font-size: ${(layout.fontScale || 1.0) * 12}px;
            margin: 5px 0;
        }
        .section-item p {
            margin: 8px 0;
            font-size: ${(layout.fontScale || 1.0) * 13}px;
        }
        .skills-list {
            display: flex;
            flex-wrap: wrap;
            gap: 8px;
        }
        .skill-tag {
            background: #e8ecf1;
            color: #1e3c72;
            padding: 5px 12px;
            border-radius: 4px;
            font-size: ${(layout.fontScale || 1.0) * 12}px;
            font-weight: 500;
        }
    </style>
    <div class="resume-preview-content">`;

    html += `<div class="header-executive">`;
    html += `<h1>${escapeHtml(personal.fullName || 'Your Name')}</h1>`;
    if (personal.jobTitle) {
        html += `<div style="font-size: ${(layout.fontScale || 1.0) * 16}px; opacity: 0.95;">${escapeHtml(personal.jobTitle)}</div>`;
    }
    html += `<div class="contact-grid">`;
    if (personal.email) html += `<div class="contact-item">${escapeHtml(personal.email)}</div>`;
    if (personal.phone) html += `<div class="contact-item">${escapeHtml(personal.phone)}</div>`;
    if (personal.address) html += `<div class="contact-item">${escapeHtml(personal.address)}</div>`;
    html += `</div></div>`;
    
    html += generateCommonSections(resumeData, escapeHtml, layout, personal);
    html += `</div>`;
    return html;
}

// Helper function to generate common sections
function generateCommonSections(resumeData, escapeHtml, layout, personal) {
    let html = '';
    
    if (resumeData.summary) {
        html += `<div class="resume-section"><h2>Summary</h2><p>${escapeHtml(resumeData.summary).replace(/\n/g, '<br>')}</p></div>`;
    }

    if (resumeData.experiences && resumeData.experiences.length > 0) {
        html += `<div class="resume-section"><h2>Experience</h2>`;
        resumeData.experiences.forEach((exp, idx) => {
            if (exp.jobTitle || exp.company) {
                html += `<div class="section-item">`;
                html += `<h3>${escapeHtml(exp.jobTitle || '')}${exp.jobTitle && exp.company ? ' at ' : ''}${escapeHtml(exp.company || '')}</h3>`;
                html += `<div class="meta">`;
                if (exp.location) html += `${escapeHtml(exp.location)}`;
                if (exp.startDate) html += ` | ${escapeHtml(exp.startDate)} - ${escapeHtml(exp.endDate || 'Present')}`;
                html += `</div>`;
                if (exp.description) {
                    html += `<p>${escapeHtml(exp.description).replace(/\n/g, '<br>')}</p>`;
                }
                html += `</div>`;
                if (idx < resumeData.experiences.length - 1) html += `<hr style="margin: 15px 0; border: none; border-top: 1px solid #e5e7eb;">`;
            }
        });
        html += `</div>`;
    }

    if (resumeData.projects && resumeData.projects.length > 0) {
        html += `<div class="resume-section"><h2>Projects</h2>`;
        resumeData.projects.forEach((proj, idx) => {
            if (proj.name || proj.description) {
                html += `<div class="section-item">`;
                html += `<h3>${escapeHtml(proj.name || '')}${proj.url ? ` - <a href="${escapeHtml(proj.url)}" target="_blank">Link</a>` : ''}</h3>`;
                if (proj.technologies) {
                    html += `<div class="meta">${escapeHtml(proj.technologies)}</div>`;
                }
                if (proj.description) {
                    html += `<p>${escapeHtml(proj.description).replace(/\n/g, '<br>')}</p>`;
                }
                html += `</div>`;
                if (idx < resumeData.projects.length - 1) html += `<hr style="margin: 15px 0; border: none; border-top: 1px solid #e5e7eb;">`;
            }
        });
        html += `</div>`;
    }

    if (resumeData.educations && resumeData.educations.length > 0) {
        html += `<div class="resume-section"><h2>Education</h2>`;
        resumeData.educations.forEach((edu, idx) => {
            if (edu.degree || edu.institution) {
                html += `<div class="section-item">`;
                html += `<h3>${escapeHtml(edu.degree || '')}${edu.degree && edu.institution ? ', ' : ''}${escapeHtml(edu.institution || '')}</h3>`;
                html += `<div class="meta">`;
                if (edu.location) html += `${escapeHtml(edu.location)}`;
                if (edu.graduationDate) html += ` | ${escapeHtml(edu.graduationDate)}`;
                if (edu.gpa) html += ` | GPA: ${escapeHtml(edu.gpa)}`;
                html += `</div>`;
                html += `</div>`;
                if (idx < resumeData.educations.length - 1) html += `<hr style="margin: 15px 0; border: none; border-top: 1px solid #e5e7eb;">`;
            }
        });
        html += `</div>`;
    }

    if (resumeData.certifications && resumeData.certifications.length > 0) {
        html += `<div class="resume-section"><h2>Certifications</h2>`;
        resumeData.certifications.forEach((cert, idx) => {
            if (cert.name || cert.issuer) {
                html += `<div class="section-item">`;
                html += `<h3>${escapeHtml(cert.name || '')}${cert.issuer ? ` - ${escapeHtml(cert.issuer)}` : ''}</h3>`;
                if (cert.date) html += `<div class="meta">${escapeHtml(cert.date)}</div>`;
                html += `</div>`;
                if (idx < resumeData.certifications.length - 1) html += `<hr style="margin: 15px 0; border: none; border-top: 1px solid #e5e7eb;">`;
            }
        });
        html += `</div>`;
    }

    if (resumeData.skills && resumeData.skills.length > 0) {
        html += `<div class="resume-section"><h2>Skills</h2><div class="skills-list">`;
        resumeData.skills.forEach(skill => {
            html += `<span class="skill-tag">${escapeHtml(skill)}</span>`;
        });
        html += `</div></div>`;
    }

    if (resumeData.languages && resumeData.languages.length > 0) {
        html += `<div class="resume-section"><h2>Languages</h2>`;
        resumeData.languages.forEach((lang, idx) => {
            if (lang.language) {
                html += `<div class="section-item">`;
                html += `<strong>${escapeHtml(lang.language)}</strong>${lang.proficiency ? ` - ${escapeHtml(lang.proficiency)}` : ''}`;
                html += `</div>`;
            }
        });
        html += `</div>`;
    }

    if (resumeData.volunteering && resumeData.volunteering.length > 0) {
        html += `<div class="resume-section"><h2>Volunteering</h2>`;
        resumeData.volunteering.forEach((vol, idx) => {
            if (vol.organization || vol.role) {
                html += `<div class="section-item">`;
                html += `<h3>${escapeHtml(vol.role || '')}${vol.role && vol.organization ? ' at ' : ''}${escapeHtml(vol.organization || '')}</h3>`;
                if (vol.startDate) {
                    html += `<div class="meta">${escapeHtml(vol.startDate)} - ${escapeHtml(vol.endDate || 'Present')}</div>`;
                }
                if (vol.description) {
                    html += `<p>${escapeHtml(vol.description).replace(/\n/g, '<br>')}</p>`;
                }
                html += `</div>`;
                if (idx < resumeData.volunteering.length - 1) html += `<hr style="margin: 15px 0; border: none; border-top: 1px solid #e5e7eb;">`;
            }
        });
        html += `</div>`;
    }

    if (resumeData.interests && resumeData.interests.length > 0) {
        html += `<div class="resume-section"><h2>Interests</h2><div class="skills-list">`;
        resumeData.interests.forEach(interest => {
            html += `<span class="skill-tag">${escapeHtml(interest)}</span>`;
        });
        html += `</div></div>`;
    }

    return html;
}

// Helper for Modern template sections
function generateSectionsForModern(resumeData, escapeHtml, layout) {
    let html = '';
    const personal = resumeData.personal || {};
    return generateCommonSections(resumeData, escapeHtml, layout, personal);
}

// Start server
app.listen(PORT, () => {
    console.log(`ResumeIntelligence PRO SUITE is running on http://localhost:${PORT}`);
    console.log(`Press Ctrl+C to stop the server`);
});
