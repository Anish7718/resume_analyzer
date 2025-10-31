// Complete script.js with all functions
const API_BASE_URL = 'http://localhost:5000';
let currentAnalysis = null;

// Mobile Navigation
document.addEventListener('DOMContentLoaded', function() {
    const navToggle = document.getElementById('navToggle');
    const navMenu = document.getElementById('navMenu');
    
    if (navToggle && navMenu) {
        navToggle.addEventListener('click', function() {
            navMenu.classList.toggle('active');
        });
    }
    
    // Initialize drag and drop
    initializeDragAndDrop();
    
    // File input change listener
    const fileInput = document.getElementById('resumeFile');
    if (fileInput) {
        fileInput.addEventListener('change', handleFileSelect);
    }
});

// Scroll to features
function scrollToFeatures() {
    const featuresSection = document.getElementById('features');
    if (featuresSection) {
        featuresSection.scrollIntoView({ 
            behavior: 'smooth' 
        });
    }
}

// File selection handler
function handleFileSelect(event) {
    const file = event.target.files[0];
    const fileInfo = document.getElementById('fileInfo');
    const analyzeBtn = document.getElementById('analyzeBtn');
    const uploadArea = document.getElementById('uploadArea');
    
    if (file) {
        // Validate file
        try {
            validateFile(file);
            
            // Update UI
            fileInfo.innerHTML = `
                <div style="display: flex; align-items: center; gap: 0.5rem;">
                    <i class="fas fa-file-alt" style="color: #10b981;"></i>
                    <div>
                        <strong>${file.name}</strong>
                        <div style="font-size: 0.875rem; color: #6b7280;">
                            ${(file.size / 1024 / 1024).toFixed(2)} MB
                        </div>
                    </div>
                </div>
            `;
            
            analyzeBtn.disabled = false;
            if (uploadArea) {
                uploadArea.classList.add('drag-over');
                
                // Remove highlight after delay
                setTimeout(() => {
                    uploadArea.classList.remove('drag-over');
                }, 1000);
            }
            
        } catch (error) {
            showError(error.message);
            if (fileInfo) fileInfo.innerHTML = '';
            if (analyzeBtn) analyzeBtn.disabled = true;
        }
    }
}

// Drag and drop functionality
function initializeDragAndDrop() {
    const uploadArea = document.getElementById('uploadArea');
    const fileInput = document.getElementById('resumeFile');
    
    if (!uploadArea || !fileInput) return;
    
    // Prevent default drag behaviors
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        uploadArea.addEventListener(eventName, preventDefaults, false);
        document.body.addEventListener(eventName, preventDefaults, false);
    });
    
    // Highlight drop area
    ['dragenter', 'dragover'].forEach(eventName => {
        uploadArea.addEventListener(eventName, highlight, false);
    });
    
    ['dragleave', 'drop'].forEach(eventName => {
        uploadArea.addEventListener(eventName, unhighlight, false);
    });
    
    // Handle dropped files
    uploadArea.addEventListener('drop', handleDrop, false);
    
    function preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }
    
    function highlight() {
        uploadArea.classList.add('drag-over');
    }
    
    function unhighlight() {
        uploadArea.classList.remove('drag-over');
    }
    
    function handleDrop(e) {
        const dt = e.dataTransfer;
        const files = dt.files;
        
        if (files.length > 0) {
            fileInput.files = files;
            handleFileSelect({ target: { files: files } });
        }
    }
}

// File validation
function validateFile(file) {
    const allowedTypes = [
        'application/pdf', 
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ];
    const maxSize = 5 * 1024 * 1024; // 5MB

    if (!allowedTypes.includes(file.type)) {
        throw new Error('Please upload a PDF or DOCX file only.');
    }

    if (file.size > maxSize) {
        throw new Error('File size should be less than 5MB.');
    }

    if (file.size === 0) {
        throw new Error('File appears to be empty.');
    }

    return true;
}

// Show loading animation
function showLoading() {
    const analyzeBtn = document.getElementById('analyzeBtn');
    const loadingSection = document.getElementById('loadingSection');
    const resultsSection = document.getElementById('resultsSection');
    const errorSection = document.getElementById('errorSection');

    if (analyzeBtn) {
        analyzeBtn.disabled = true;
        analyzeBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Analyzing...';
    }
    if (loadingSection) loadingSection.classList.remove('hidden');
    if (resultsSection) resultsSection.classList.add('hidden');
    if (errorSection) errorSection.classList.add('hidden');

    // Start progress simulation
    simulateProgress();
}

// Hide loading animation
function hideLoading() {
    const analyzeBtn = document.getElementById('analyzeBtn');
    const loadingSection = document.getElementById('loadingSection');

    if (analyzeBtn) {
        analyzeBtn.disabled = false;
        analyzeBtn.innerHTML = '<i class="fas fa-magic"></i> Analyze Resume';
    }
    if (loadingSection) loadingSection.classList.add('hidden');
    clearProgress();
}

// Progress simulation
function simulateProgress() {
    const progressBar = document.getElementById('progressBar');
    const progressText = document.getElementById('progressText');
    
    if (progressBar && progressText) {
        let progress = 0;
        const interval = setInterval(() => {
            progress += Math.random() * 15;
            if (progress > 90) {
                progress = 90;
            }
            progressBar.style.width = `${progress}%`;
            progressText.textContent = `Processing... ${Math.round(progress)}%`;
        }, 200);

        window.progressInterval = interval;
    }
}

// Clear progress
function clearProgress() {
    if (window.progressInterval) {
        clearInterval(window.progressInterval);
        window.progressInterval = null;
    }
    
    const progressBar = document.getElementById('progressBar');
    const progressText = document.getElementById('progressText');
    
    if (progressBar && progressText) {
        progressBar.style.width = '100%';
        progressText.textContent = 'Complete!';
        
        setTimeout(() => {
            progressBar.style.width = '0%';
            progressText.textContent = 'Starting analysis...';
        }, 1000);
    }
}

// Main analysis function
async function analyzeResume() {
    const fileInput = document.getElementById('resumeFile');
    
    try {
        if (!fileInput || !fileInput.files || fileInput.files.length === 0) {
            throw new Error('Please select a resume file to analyze.');
        }

        const file = fileInput.files[0];
        validateFile(file);

        showLoading();

        const formData = new FormData();
        formData.append('resume', file);

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 30000);

        const response = await fetch(`${API_BASE_URL}/api/analyze-resume`, {
            method: 'POST',
            body: formData,
            signal: controller.signal
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
            throw new Error(`Server error: ${response.status}`);
        }

        const data = await response.json();

        if (data.success) {
            currentAnalysis = data;
            displayResults(data);
            trackAnalysis('success', data.resume_analysis.resume_type);
        } else {
            throw new Error(data.error || 'Analysis failed.');
        }

    } catch (error) {
        console.error('Analysis Error:', error);
        
        let errorMessage = 'Analysis failed. ';
        
        if (error.name === 'AbortError') {
            errorMessage += 'Request timed out.';
        } else if (error.message.includes('NetworkError') || error.message.includes('Failed to fetch')) {
            errorMessage += 'Cannot connect to server. Make sure backend is running.';
        } else {
            errorMessage += error.message;
        }
        
        showError(errorMessage);
        trackAnalysis('error', error.message);
    } finally {
        hideLoading();
    }
}

// Display analysis results - MISSING FUNCTION ADDED
function displayResults(data) {
    const resultsSection = document.getElementById('resultsSection');
    const resumeType = document.getElementById('resumeType');
    const skillCount = document.getElementById('skillCount');
    const experienceYears = document.getElementById('experienceYears');
    const processingTime = document.getElementById('processingTime');
    const skillsContainer = document.getElementById('skillsContainer');
    const jobsGrid = document.getElementById('jobsGrid');
    const suggestionsList = document.getElementById('suggestionsList');

    // Clear progress
    clearProgress();

    // Show results section with animation
    if (resultsSection) {
        resultsSection.classList.remove('hidden');
        resultsSection.style.opacity = '0';
        resultsSection.style.transform = 'translateY(20px)';
        
        setTimeout(() => {
            resultsSection.style.transition = 'all 0.5s ease';
            resultsSection.style.opacity = '1';
            resultsSection.style.transform = 'translateY(0)';
        }, 100);
    }

    // Domain colors
    const domainColors = {
        'technical': '#6366f1',
        'management': '#10b981',
        'marketing': '#f59e0b',
        'finance': '#ef4444',
        'design': '#8b5cf6',
        'general': '#6b7280'
    };

    const domainColor = domainColors[data.resume_analysis.resume_type] || '#6366f1';

    // Update overview cards
    if (resumeType) {
        resumeType.textContent = data.resume_analysis.resume_type.charAt(0).toUpperCase() + 
                               data.resume_analysis.resume_type.slice(1);
        resumeType.style.color = domainColor;
    }
    
    if (skillCount) {
        const totalSkills = data.resume_analysis.skills.all_technical_skills.length + 
                          data.resume_analysis.skills.soft_skills.length;
        skillCount.textContent = totalSkills;
    }
    
    if (experienceYears) {
        experienceYears.textContent = data.resume_analysis.experience_years || 'N/A';
    }
    
    if (processingTime) {
        processingTime.textContent = data.processing_time || '2.5s';
    }

    // Display skills
    if (skillsContainer) {
        const skills = data.resume_analysis.skills;
        skillsContainer.innerHTML = `
            <div class="skill-category">
                <h4 style="color: ${domainColor};">
                    <i class="fas fa-code"></i>
                    Domain Skills (${skills.detected_domain})
                </h4>
                <div class="skill-tags">
                    ${skills.domain_specific_skills.length > 0 ? 
                        skills.domain_specific_skills.map(skill => 
                            `<span class="skill-tag" style="background: ${domainColor};">${skill}</span>`
                        ).join('') 
                        : '<p style="color: #6b7280; font-style: italic;">No domain-specific skills detected</p>'
                    }
                </div>
            </div>
            
            <div class="skill-category">
                <h4 style="color: #f59e0b;">
                    <i class="fas fa-users"></i>
                    Soft Skills
                </h4>
                <div class="skill-tags">
                    ${skills.soft_skills.length > 0 ? 
                        skills.soft_skills.map(skill => 
                            `<span class="skill-tag soft-skill">${skill}</span>`
                        ).join('') 
                        : '<p style="color: #6b7280; font-style: italic;">No soft skills detected</p>'
                    }
                </div>
            </div>
            
            <div class="skill-category">
                <h4 style="color: #10b981;">
                    <i class="fas fa-cogs"></i>
                    Other Technical Skills
                </h4>
                <div class="skill-tags">
                    ${skills.all_technical_skills.length > 0 ? 
                        skills.all_technical_skills.map(skill => 
                            `<span class="skill-tag other-skill">${skill}</span>`
                        ).join('') 
                        : '<p style="color: #6b7280; font-style: italic;">No other technical skills detected</p>'
                    }
                </div>
            </div>
        `;
    }

    // Display job recommendations
    if (jobsGrid) {
        const jobs = data.job_recommendations;
        jobsGrid.innerHTML = Object.entries(jobs)
            .slice(0, 6) // Show top 6 recommendations
            .map(([job, info]) => {
                const scoreColor = getScoreColor(info.final_score);
                
                return `
                    <div class="job-card" style="border-left-color: ${scoreColor};">
                        <div class="job-header">
                            <div style="flex: 1;">
                                <div class="job-title">${formatJobTitle(job)}</div>
                                <div class="job-domain">${info.domain.toUpperCase()} Domain</div>
                            </div>
                            <div class="job-score" style="color: ${scoreColor};">
                                ${info.final_score.toFixed(0)}%
                            </div>
                        </div>
                        
                        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin-bottom: 1rem;">
                            <div>
                                <small style="color: #6b7280;">Skill Match</small>
                                <div style="background: #f3f4f6; height: 6px; border-radius: 3px; overflow: hidden;">
                                    <div style="background: ${scoreColor}; height: 100%; width: ${info.skill_match_score}%;"></div>
                                </div>
                                <div style="font-size: 0.8rem; color: #6b7280;">${info.skill_match_score}%</div>
                            </div>
                            <div>
                                <small style="color: #6b7280;">AI Score</small>
                                <div style="font-size: 0.9rem; color: ${scoreColor};">
                                    ${info.neural_network_score.toFixed(0)}%
                                </div>
                            </div>
                        </div>
                        
                        <div style="margin-top: 1rem;">
                            <strong style="font-size: 0.875rem; color: #6b7280;">Key Matches:</strong>
                            <div style="margin-top: 0.5rem;">
                                ${info.matched_skills.slice(0, 4).map(skill => 
                                    `<span class="skill-tag" style="background: ${scoreColor}; font-size: 0.7rem; padding: 0.25rem 0.5rem;">${skill}</span>`
                                ).join('')}
                            </div>
                        </div>
                        
                        ${info.missing_skills.length > 0 ? `
                            <div style="margin-top: 1rem;">
                                <strong style="font-size: 0.875rem; color: #6b7280;">To Improve:</strong>
                                <div style="margin-top: 0.5rem;">
                                    ${info.missing_skills.slice(0, 3).map(skill => 
                                        `<span class="skill-tag" style="background: #fecaca; color: #dc2626; font-size: 0.7rem; padding: 0.25rem 0.5rem;">${skill}</span>`
                                    ).join('')}
                                </div>
                            </div>
                        ` : ''}
                    </div>
                `;
            }).join('');
    }

    // Display suggestions
    if (suggestionsList) {
        const suggestions = data.improvement_suggestions;
        suggestionsList.innerHTML = suggestions.map(suggestion => `
            <div class="suggestion-item">
                <h4 style="color: #f59e0b;">
                    ${getSuggestionIcon(suggestion.type)}
                    ${getSuggestionTitle(suggestion.type)}
                </h4>
                <p>${suggestion.message}</p>
                ${suggestion.skills ? `
                    <div style="margin-top: 0.5rem;">
                        <strong>Focus on:</strong>
                        <div class="suggestion-skills">
                            ${suggestion.skills.map(skill => 
                                `<span class="skill-tag" style="background: #fef3c7; color: #d97706; border: 1px solid #fbbf24; font-size: 0.7rem; padding: 0.25rem 0.5rem;">${skill}</span>`
                            ).join('')}
                        </div>
                    </div>
                ` : ''}
                ${suggestion.advice ? `
                    <div style="background: #f8fafc; padding: 0.75rem; border-radius: 6px; margin-top: 0.5rem;">
                        <strong>💡 Advice:</strong> ${suggestion.advice}
                    </div>
                ` : ''}
            </div>
        `).join('');
    }

    // Scroll to results
    if (resultsSection) {
        resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

// Helper functions
function getScoreColor(score) {
    if (score >= 80) return '#10b981';
    if (score >= 60) return '#f59e0b';
    if (score >= 40) return '#f97316';
    return '#ef4444';
}

function getSuggestionIcon(type) {
    const icons = {
        'skill_gap': '🔧',
        'domain_switch': '🔄',
        'experience': '💼',
        'education': '🎓',
        'content': '📝'
    };
    return icons[type] || '💡';
}

function formatJobTitle(job) {
    const titleMap = {
        'software_developer': 'Software Developer',
        'data_scientist': 'Data Scientist', 
        'web_developer': 'Web Developer',
        'project_manager': 'Project Manager',
        'product_manager': 'Product Manager',
        'digital_marketer': 'Digital Marketer',
        'marketing_manager': 'Marketing Manager',
        'financial_analyst': 'Financial Analyst',
        'accountant': 'Accountant',
        'ui_ux_designer': 'UI/UX Designer',
        'graphic_designer': 'Graphic Designer'
    };
    
    return titleMap[job] || job.split('_').map(word => 
        word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
}

function getSuggestionTitle(type) {
    const titles = {
        'skill_gap': 'Skill Development',
        'domain_switch': 'Domain Transition',
        'experience': 'Experience Enhancement',
        'education': 'Education & Certification',
        'content': 'Content Improvement'
    };
    return titles[type] || 'Improvement Suggestion';
}

// Error handling
function showError(message) {
    const errorSection = document.getElementById('errorSection');
    const errorMessage = document.getElementById('errorMessage');
    
    if (errorMessage) errorMessage.textContent = message;
    if (errorSection) {
        errorSection.classList.remove('hidden');
        errorSection.scrollIntoView({ behavior: 'smooth' });
    }
}

function hideError() {
    const errorSection = document.getElementById('errorSection');
    if (errorSection) errorSection.classList.add('hidden');
}

function analyzeAnother() {
    const fileInput = document.getElementById('resumeFile');
    const fileInfo = document.getElementById('fileInfo');
    const analyzeBtn = document.getElementById('analyzeBtn');
    const resultsSection = document.getElementById('resultsSection');
    const errorSection = document.getElementById('errorSection');
    
    if (fileInput) fileInput.value = '';
    if (fileInfo) fileInfo.innerHTML = '';
    if (analyzeBtn) analyzeBtn.disabled = true;
    if (resultsSection) resultsSection.classList.add('hidden');
    if (errorSection) errorSection.classList.add('hidden');
    
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Analytics
function trackAnalysis(type, data) {
    console.log(`Analysis ${type}:`, data);
}

// Backend health check
window.addEventListener('load', async () => {
    try {
        const response = await fetch(`${API_BASE_URL}/api/health`);
        if (!response.ok) {
            console.warn('Backend server might not be running');
        }
    } catch (error) {
        console.warn('Cannot connect to backend server.');
    }
});