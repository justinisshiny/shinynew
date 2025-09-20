class LandingPageAnalyzerApp {
    constructor() {
        this.analyzer = new LandingPageAnalyzer();
        this.reportGenerator = new ReportGenerator();
        this.pageGenerator = new PageGenerator();
        this.authManager = new AuthManager();
        this.toolsManager = new ToolsManager();
        this.currentStep = 0;
        this.totalSteps = 8;
        this.analysisResults = null;
        
        this.initializeElements();
        this.bindEvents();
    }

    initializeElements() {
        this.urlInput = document.getElementById('urlInput');
        this.analyzeBtn = document.getElementById('analyzeBtn');
        this.validationMessage = document.getElementById('validationMessage');
        this.progressSection = document.getElementById('progressSection');
        this.progressFill = document.getElementById('progressFill');
        this.resultsSection = document.getElementById('resultsSection');
        this.reportContainer = document.getElementById('reportContainer');
        this.steps = document.querySelectorAll('.step');
        
        // Auth elements
        this.profileBtn = document.getElementById('profileBtn');
        this.authOverlay = document.getElementById('authOverlay');
        this.authPanel = document.getElementById('authPanel');
        this.authClose = document.getElementById('authClose');
    }

    bindEvents() {
        this.analyzeBtn.addEventListener('click', () => this.analyzeWebsite());
        this.urlInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.analyzeWebsite();
        });
        this.urlInput.addEventListener('input', () => this.clearValidation());
        
        // Auth events
        this.profileBtn.addEventListener('click', () => this.authManager.openAuthPanel());
        this.authClose.addEventListener('click', () => this.authManager.closeAuthPanel());
        this.authOverlay.addEventListener('click', (e) => {
            if (e.target === this.authOverlay) {
                this.authManager.closeAuthPanel();
            }
        });
        
        // Add event delegation for AI suggestions buttons
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('ai-suggestions-btn')) {
                this.handleAISuggestions(e.target);
            }
        });
        
        // Navigation modal events
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const modalId = link.textContent.toLowerCase() + 'Modal';
                this.openModal(modalId);
            });
        });

        // Mini analyzer in tools panel
        const miniAnalyzeBtn = document.getElementById('miniAnalyzeBtn');
        const miniUrlInput = document.getElementById('miniUrlInput');
        
        if (miniAnalyzeBtn && miniUrlInput) {
            miniAnalyzeBtn.addEventListener('click', () => {
                const url = miniUrlInput.value.trim();
                if (url) {
                    this.openFullPage('landing-analyzer', { url });
                } else {
                    this.openFullPage('landing-analyzer');
                }
            });
            
            miniUrlInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    miniAnalyzeBtn.click();
                }
            });
        }
    }

    bindModalEvents() {
        // Close modals on escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                const activeModal = document.querySelector('.modal-overlay.active');
                if (activeModal) {
                    this.closeModal(activeModal.id);
                }
            }
        });

        // Close modals on backdrop click
        document.querySelectorAll('.modal-overlay').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.closeModal(modal.id);
                }
            });
        });
    }

    clearValidation() {
        this.validationMessage.textContent = '';
        this.validationMessage.className = 'validation-message';
    }

    showValidationMessage(message, isError = true) {
        this.validationMessage.textContent = message;
        this.validationMessage.className = `validation-message ${isError ? 'error' : 'success'}`;
    }

    updateProgress(step, stepName) {
        this.currentStep = step;
        const progress = (step / this.totalSteps) * 100;
        this.progressFill.style.width = `${progress}%`;
        
        this.steps.forEach((stepEl, index) => {
            stepEl.classList.remove('active', 'completed');
            if (index < step) {
                stepEl.classList.add('completed');
            } else if (index === step) {
                stepEl.classList.add('active');
            }
        });
    }

    async analyzeWebsite() {
        const url = this.urlInput.value.trim();
        
        if (!url) {
            this.showValidationMessage('Please enter a valid URL');
            return;
        }

        this.analyzeBtn.classList.add('loading');
        this.progressSection.classList.add('active');
        this.resultsSection.classList.remove('active');
        this.clearValidation();

        try {
            // Step 1: URL Validation
            this.updateProgress(0, 'validation');
            await this.delay(500);
            
            // Step 2: Fetching Content
            this.updateProgress(1, 'fetching');
            await this.delay(1000);
            
            // Step 3: Structural Analysis
            this.updateProgress(2, 'structural');
            await this.delay(800);
            
            // Step 4: Content Extraction
            this.updateProgress(3, 'content');
            await this.delay(800);
            
            // Step 5: Visual Analysis
            this.updateProgress(4, 'visual');
            await this.delay(800);
            
            // Step 6: Accessibility Audit
            this.updateProgress(5, 'accessibility');
            await this.delay(800);
            
            // Step 7: AI Semantic Analysis
            this.updateProgress(6, 'semantic');
            
            // Perform the actual analysis
            this.analysisResults = await this.analyzer.analyzeComplete(url);
            
            // Step 8: Report Generation
            this.updateProgress(7, 'complete');
            await this.delay(500);
            
            // Generate and display the report
            this.reportGenerator.generateReport(this.analysisResults, this.reportContainer);
            this.addGenerateButton();
            this.resultsSection.classList.add('active');
            
            // Scroll to results
            setTimeout(() => {
                this.resultsSection.scrollIntoView({ behavior: 'smooth' });
            }, 300);
            
        } catch (error) {
            console.error('Analysis error:', error);
            this.showValidationMessage(`Analysis failed: ${error.message}`);
            this.progressSection.classList.remove('active');
        } finally {
            this.analyzeBtn.classList.remove('loading');
        }
    }

    async handleAISuggestions(button) {
        const section = button.dataset.section;
        const resultsData = JSON.parse(button.dataset.results);
        const container = document.getElementById(`${section}-suggestions`);
        
        // Show loading state
        button.classList.add('loading');
        button.textContent = 'Generating...';
        
        try {
            const suggestions = await this.reportGenerator.generateAISuggestions(section, resultsData);
            this.displayAISuggestions(suggestions, container);
        } catch (error) {
            console.error('AI suggestions error:', error);
            container.innerHTML = `
                <div class="ai-suggestions error">
                    <p>Failed to generate AI suggestions. Please try again.</p>
                </div>
            `;
        } finally {
            button.classList.remove('loading');
            button.textContent = '✨ AI Suggestions';
        }
    }

    displayAISuggestions(suggestions, container) {
        const suggestionsHtml = `
            <div class="ai-suggestions active">
                <h4 class="ai-suggestions-title">🤖 AI-Powered Improvement Suggestions</h4>
                <div class="suggestions-list">
                    ${suggestions.suggestions.map((suggestion, index) => `
                        <div class="suggestion-item ${suggestion.priority || 'medium'}">
                            <div class="suggestion-header">
                                <h5 class="suggestion-title">
                                    ${this.getPriorityIcon(suggestion.priority)} ${suggestion.title}
                                </h5>
                                <span class="suggestion-priority">${(suggestion.priority || 'medium').toUpperCase()}</span>
                            </div>
                            <p class="suggestion-description">${suggestion.description}</p>
                            ${suggestion.steps ? `
                                <div class="suggestion-steps">
                                    <strong>Implementation Steps:</strong>
                                    <ol>
                                        ${suggestion.steps.map(step => `<li>${step}</li>`).join('')}
                                    </ol>
                                </div>
                            ` : ''}
                            ${suggestion.impact ? `
                                <div class="suggestion-impact">
                                    <strong>Expected Impact:</strong> ${suggestion.impact}
                                </div>
                            ` : ''}
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
        
        container.innerHTML = suggestionsHtml;
    }

    getPriorityIcon(priority) {
        const icons = {
            high: '🔥',
            medium: '⚡',
            low: '💡'
        };
        return icons[priority] || '⚡';
    }

    addGenerateButton() {
        const generateSection = document.createElement('div');
        generateSection.className = 'generate-section active';
        generateSection.innerHTML = `
            <h3 style="color: #fbbf24; font-size: 1.25rem; font-weight: 600; margin-bottom: 1rem;">
                Ready to Generate Your Shiny New Landing Page?
            </h3>
            <p style="color: #9ca3af; margin-bottom: 1.5rem;">
                Based on the analysis, we'll create an improved version of your landing page with modern design, better accessibility, and optimized content.
            </p>
            <button id="generatePageBtn" class="generate-btn">
                <span class="btn-text">Generate Improved Page</span>
                <span class="btn-loading" style="display: none;">Generating...</span>
            </button>
            <div id="generatedPageContainer"></div>
        `;
        
        this.reportContainer.appendChild(generateSection);
        
        const generateBtn = document.getElementById('generatePageBtn');
        generateBtn.addEventListener('click', () => this.generateImprovedPage());
    }

    async generateImprovedPage() {
        const generateBtn = document.getElementById('generatePageBtn');
        const generatedContainer = document.getElementById('generatedPageContainer');
        
        generateBtn.classList.add('loading');
        generateBtn.querySelector('.btn-text').style.display = 'none';
        generateBtn.querySelector('.btn-loading').style.display = 'inline';
        
        try {
            const improvedPage = await this.pageGenerator.generateImprovedPage(this.analysisResults);
            this.displayGeneratedPage(improvedPage, generatedContainer);
        } catch (error) {
            console.error('Page generation error:', error);
            generatedContainer.innerHTML = `
                <div style="color: #f87171; text-align: center; padding: 2rem;">
                    Failed to generate improved page: ${error.message}
                </div>
            `;
        } finally {
            generateBtn.classList.remove('loading');
            generateBtn.querySelector('.btn-text').style.display = 'inline';
            generateBtn.querySelector('.btn-loading').style.display = 'none';
        }
    }

    displayGeneratedPage(pageData, container) {
        container.innerHTML = `
            <div class="generated-page-container">
                <div class="generated-page-header">
                    <h3 class="generated-page-title">Your Shiny New Landing Page</h3>
                    <p style="color: #9ca3af;">Live preview and downloadable files ready</p>
                </div>
                
                <div class="preview-tabs">
                    <button class="preview-tab active" data-tab="preview">Live Preview</button>
                    <button class="preview-tab" data-tab="code">View Code</button>
                </div>

                <div class="preview-container" id="previewContainer">
                    <div class="preview-controls">
                        <div class="device-selector">
                            <button class="device-btn active" data-device="desktop">🖥️ Desktop</button>
                            <button class="device-btn" data-device="tablet">📱 Tablet</button>
                            <button class="device-btn" data-device="mobile">📱 Mobile</button>
                        </div>
                        <button class="refresh-btn" onclick="this.refreshPreview()">🔄 Refresh</button>
                    </div>
                    
                    <div class="preview-frame-container">
                        <iframe id="previewFrame" class="preview-frame desktop"></iframe>
                    </div>
                </div>

                <div class="code-container" id="codeContainer" style="display: none;">
                    <div class="code-tabs">
                        <button class="code-tab active" data-tab="html">HTML</button>
                        <button class="code-tab" data-tab="css">CSS</button>
                        <button class="code-tab" data-tab="js">JavaScript</button>
                    </div>
                    
                    <div class="code-content" id="codeContent">
                        <pre><code>${this.escapeHtml(pageData.html)}</code></pre>
                    </div>
                </div>
                
                <div class="download-section">
                    <button class="download-btn zip-download" id="downloadZipBtn">
                        📦 Download ZIP Package
                    </button>
                    <button class="download-btn" id="copyHtmlBtn" data-content="${this.escapeHtml(pageData.html)}">
                        📋 Copy HTML
                    </button>
                    <div class="download-info">
                        <small>ZIP includes: HTML, CSS, JS, and README files</small>
                    </div>
                </div>
            </div>
        `;
        
        // Initialize the preview
        this.initializePreview(pageData, container);
        
        // Add tab switching functionality
        this.setupTabSwitching(container, pageData);
        
        // Setup download functionality
        this.setupDownloads(pageData, container);
    }

    initializePreview(pageData, container) {
        const previewFrame = container.querySelector('#previewFrame');
        const fullHtmlContent = this.createFullPreviewHTML(pageData);
        
        // Create blob URL for the preview
        const blob = new Blob([fullHtmlContent], { type: 'text/html' });
        const blobUrl = URL.createObjectURL(blob);
        
        previewFrame.src = blobUrl;
        
        // Device switching
        const deviceBtns = container.querySelectorAll('.device-btn');
        deviceBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                deviceBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                
                const device = btn.dataset.device;
                previewFrame.className = `preview-frame ${device}`;
            });
        });

        // Store blob URL for cleanup
        container.blobUrl = blobUrl;
    }

    createFullPreviewHTML(pageData) {
        return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Preview - Shiny New Landing Page</title>
    <style>
        ${pageData.css}
    </style>
</head>
<body>
    ${pageData.html.match(/<body[^>]*>([\s\S]*)<\/body>/i)?.[1] || pageData.html}
    <script>
        ${pageData.js}
    </script>
</body>
</html>`;
    }

    setupTabSwitching(container, pageData) {
        const previewTabs = container.querySelectorAll('.preview-tab');
        const previewContainer = container.querySelector('#previewContainer');
        const codeContainer = container.querySelector('#codeContainer');
        
        previewTabs.forEach(tab => {
            tab.addEventListener('click', () => {
                previewTabs.forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                
                if (tab.dataset.tab === 'preview') {
                    previewContainer.style.display = 'block';
                    codeContainer.style.display = 'none';
                } else {
                    previewContainer.style.display = 'none';
                    codeContainer.style.display = 'block';
                }
            });
        });

        // Code tab switching
        const codeTabs = container.querySelectorAll('.code-tab');
        const codeContent = container.querySelector('#codeContent');
        
        codeTabs.forEach(tab => {
            tab.addEventListener('click', () => {
                codeTabs.forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                
                const tabType = tab.dataset.tab;
                let content = '';
                
                switch(tabType) {
                    case 'html':
                        content = pageData.html;
                        break;
                    case 'css':
                        content = pageData.css;
                        break;
                    case 'js':
                        content = pageData.js;
                        break;
                }
                
                codeContent.innerHTML = `<pre><code>${this.escapeHtml(content)}</code></pre>`;
            });
        });
    }

    setupDownloads(pageData, container) {
        const downloadZipBtn = container.querySelector('#downloadZipBtn');
        const copyHtmlBtn = container.querySelector('#copyHtmlBtn');
        
        downloadZipBtn.addEventListener('click', () => this.downloadAsZip(pageData));
        copyHtmlBtn.addEventListener('click', () => this.copyToClipboard(pageData.html));
    }

    async downloadAsZip(pageData) {
        try {
            // Import JSZip dynamically
            const script = document.createElement('script');
            script.src = 'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.7.1/jszip.min.js';
            document.head.appendChild(script);
            
            await new Promise(resolve => {
                script.onload = resolve;
            });

            const zip = new JSZip();
            
            // Add main files
            zip.file('index.html', pageData.html);
            zip.file('styles.css', pageData.css);
            zip.file('script.js', pageData.js);
            
            // Add README
            const readme = this.generateReadme();
            zip.file('README.md', readme);
            
            // Add package.json for modern development
            const packageJson = this.generatePackageJson();
            zip.file('package.json', packageJson);
            
            // Generate and download
            const content = await zip.generateAsync({ type: 'blob' });
            const url = URL.createObjectURL(content);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'shiny-landing-page.zip';
            a.click();
            URL.revokeObjectURL(url);
            
            // Show success message
            this.showToast('ZIP file downloaded successfully! 🎉', 'success');
        } catch (error) {
            console.error('ZIP download error:', error);
            this.showToast('Failed to create ZIP file. Downloading individual files...', 'error');
            this.downloadIndividualFiles(pageData);
        }
    }

    downloadIndividualFiles(pageData) {
        const files = [
            { name: 'index.html', content: pageData.html },
            { name: 'styles.css', content: pageData.css },
            { name: 'script.js', content: pageData.js }
        ];
        
        files.forEach(file => {
            const blob = new Blob([file.content], { type: 'text/plain' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = file.name;
            a.click();
            URL.revokeObjectURL(url);
        });
    }

    async copyToClipboard(text) {
        try {
            await navigator.clipboard.writeText(text);
            this.showToast('HTML copied to clipboard! 📋', 'success');
        } catch (error) {
            console.error('Copy error:', error);
            this.showToast('Failed to copy to clipboard', 'error');
        }
    }

    generateReadme() {
        return `# Shiny New Landing Page

This landing page was generated by the Shiny.New Landing Page Analyzer tool.

## Files Included

- \`index.html\` - Main HTML file
- \`styles.css\` - Modern CSS styles with responsive design
- \`script.js\` - Interactive JavaScript functionality
- \`package.json\` - Package configuration for modern development

## Features

✨ **Modern Design**: Clean, contemporary styling with smooth animations
🚀 **Performance Optimized**: Lightweight and fast-loading
📱 **Fully Responsive**: Looks great on all devices
♿ **Accessible**: WCAG 2.1 AA compliant
🎯 **Conversion Focused**: Designed to drive results

## Quick Start

1. Extract all files to your web server
2. Open \`index.html\` in your browser
3. Customize content as needed

## Development

For local development with live reload:

\`\`\`bash
npm install
npm start
\`\`\`

## Customization

### Colors
The color scheme can be modified in the CSS custom properties at the top of \`styles.css\`.

### Content
Update the HTML content in \`index.html\` to match your brand and messaging.

### Fonts
The page uses Inter font by default. You can change this in the CSS file.

## Browser Support

- Chrome/Edge 80+
- Firefox 70+
- Safari 12+

## License

This code is generated by Shiny.New and is free to use and modify.
`;
    }

    generatePackageJson() {
        return `{
  "name": "shiny-landing-page",
  "version": "1.0.0",
  "description": "Modern, responsive landing page generated by Shiny.New",
  "main": "index.html",
  "scripts": {
    "start": "python -m http.server 8000 || python3 -m http.server 8000",
    "serve": "npx serve .",
    "build": "echo 'No build process required - static files ready to deploy'"
  },
  "keywords": [
    "landing-page",
    "responsive",
    "modern",
    "html",
    "css",
    "javascript"
  ],
  "devDependencies": {
    "serve": "^14.0.0"
  },
  "engines": {
    "node": ">=14.0.0"
  }
}`;
    }

    showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.textContent = message;
        
        document.body.appendChild(toast);
        
        // Trigger animation
        setTimeout(() => toast.classList.add('show'), 100);
        
        // Remove after 3 seconds
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }

    refreshPreview() {
        const previewFrame = document.querySelector('#previewFrame');
        if (previewFrame && previewFrame.src) {
            previewFrame.src = previewFrame.src;
        }
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    openModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.add('active');
        }
    }

    closeModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.remove('active');
        }
    }

    openFullPage(toolName, params = {}) {
        // Create URL with parameters
        const urlParams = new URLSearchParams();
        urlParams.set('tool', toolName);
        
        // Add any additional parameters
        Object.keys(params).forEach(key => {
            urlParams.set(key, params[key]);
        });
        
        // Open in new tab/window
        const fullPageUrl = `full-page.html?${urlParams.toString()}`;
        window.open(fullPageUrl, '_blank');
    }
}

class PageGenerator {
    constructor() {
        this.modernTemplate = {
            css: this.getModernCSS(),
            js: this.getModernJS()
        };
    }

    async generateImprovedPage(analysisResults) {
        // Generate improved content using AI
        const improvedContent = await this.generateImprovedContent(analysisResults);
        
        // Create the HTML structure
        const html = this.generateHTML(improvedContent, analysisResults);
        
        // Generate modern CSS
        const css = this.generateCSS(analysisResults);
        
        // Generate modern JavaScript
        const js = this.generateJS();
        
        return { html, css, js, improvedContent };
    }

    async generateImprovedContent(analysisResults) {
        try {
            const prompt = `Based on this landing page analysis, generate improved content for a modern, shiny landing page:

Original title: ${analysisResults.content.title}
Key headings: ${analysisResults.content.headings.map(h => h.text).join(', ')}
Industry: ${analysisResults.semantic.industry}
Purpose: ${analysisResults.semantic.purpose}
Target audience: ${analysisResults.semantic.audience}

Generate a complete landing page with:
1. Compelling hero headline and subheadline
2. 3-4 key benefit sections
3. Social proof section
4. Clear call-to-action
5. About section

Make it modern, engaging, and conversion-focused. Respond in JSON format with: hero, benefits, socialProof, cta, about sections.`;

            const completion = await websim.chat.completions.create({
                messages: [
                    {
                        role: "system",
                        content: "You are an expert copywriter and conversion specialist. Create compelling, modern landing page content that converts. Always respond with valid JSON."
                    },
                    {
                        role: "user",
                        content: prompt
                    }
                ],
                json: true
            });

            return JSON.parse(completion.content);
        } catch (error) {
            console.error('Content generation error:', error);
            return this.getFallbackContent(analysisResults);
        }
    }

    generateHTML(content, analysisResults) {
        return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${content.hero?.headline || 'Modern Landing Page'}</title>
    <link rel="stylesheet" href="styles.css">
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
</head>
<body>
    <header class="header">
        <nav class="nav">
            <div class="nav-container">
                <div class="logo">
                    <h2>${analysisResults.content.title.split(' ')[0] || 'Brand'}</h2>
                </div>
                <ul class="nav-menu">
                    <li><a href="#features">Features</a></li>
                    <li><a href="#about">About</a></li>
                    <li><a href="#contact">Contact</a></li>
                </ul>
            </div>
        </nav>
    </header>

    <main>
        <section class="hero">
            <div class="container">
                <div class="hero-content">
                    <h1 class="hero-headline">${content.hero?.headline || 'Transform Your Business Today'}</h1>
                    <p class="hero-subheadline">${content.hero?.subheadline || 'Discover the power of modern solutions that drive real results for your business.'}</p>
                    <div class="hero-cta">
                        <button class="btn btn-primary">${content.cta?.primary || 'Get Started Now'}</button>
                        <button class="btn btn-secondary">${content.cta?.secondary || 'Learn More'}</button>
                    </div>
                </div>
                <div class="hero-visual">
                    <div class="hero-placeholder">
                        <div class="hero-shape"></div>
                    </div>
                </div>
            </div>
        </section>

        <section class="features" id="features">
            <div class="container">
                <h2 class="section-title">Why Choose Us</h2>
                <div class="features-grid">
                    ${content.benefits?.map((benefit, index) => `
                        <div class="feature-card">
                            <div class="feature-icon">
                                <span>${['🚀', '⚡', '🎯', '💎'][index] || '✨'}</span>
                            </div>
                            <h3>${benefit.title}</h3>
                            <p>${benefit.description}</p>
                        </div>
                    `).join('') || this.getDefaultFeatures()}
                </div>
            </div>
        </section>

        <section class="social-proof">
            <div class="container">
                <h2 class="section-title">Trusted by Thousands</h2>
                <div class="testimonials">
                    ${content.socialProof?.testimonials?.map(testimonial => `
                        <div class="testimonial">
                            <p>"${testimonial.text}"</p>
                            <div class="testimonial-author">
                                <strong>${testimonial.author}</strong>
                                <span>${testimonial.company}</span>
                            </div>
                        </div>
                    `).join('') || this.getDefaultTestimonials()}
                </div>
            </div>
        </section>

        <section class="about" id="about">
            <div class="container">
                <div class="about-content">
                    <h2>${content.about?.title || 'About Our Mission'}</h2>
                    <p>${content.about?.description || 'We are dedicated to providing innovative solutions that help businesses thrive in the digital age. Our team of experts combines cutting-edge technology with deep industry knowledge to deliver exceptional results.'}</p>
                </div>
            </div>
        </section>

        <section class="cta-section">
            <div class="container">
                <div class="cta-content">
                    <h2>${content.cta?.headline || 'Ready to Get Started?'}</h2>
                    <p>${content.cta?.description || 'Join thousands of satisfied customers and transform your business today.'}</p>
                    <button class="btn btn-primary btn-large">${content.cta?.primary || 'Start Your Journey'}</button>
                </div>
            </div>
        </section>
    </main>

    <footer class="footer">
        <div class="container">
            <div class="footer-content">
                <div class="footer-section">
                    <h3>${analysisResults.content.title.split(' ')[0] || 'Company'}</h3>
                    <p>Building the future, one solution at a time.</p>
                </div>
                <div class="footer-section">
                    <h4>Quick Links</h4>
                    <ul>
                        <li><a href="#features">Features</a></li>
                        <li><a href="#about">About</a></li>
                        <li><a href="#contact">Contact</a></li>
                    </ul>
                </div>
                <div class="footer-section">
                    <h4>Contact</h4>
                    <p>hello@company.com</p>
                    <p>+1 (555) 123-4567</p>
                </div>
            </div>
            <div class="footer-bottom">
                <p>&copy; 2024 ${analysisResults.content.title.split(' ')[0] || 'Company'}. All rights reserved.</p>
            </div>
        </div>
    </footer>

    <script src="script.js"></script>
</body>
</html>`;
    }

    getModernCSS() {
        return `/* Modern Landing Page Styles */
* {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
}

:root {
    --primary-color: #3b82f6;
    --primary-dark: #2563eb;
    --secondary-color: #f59e0b;
    --text-primary: #1f2937;
    --text-secondary: #6b7280;
    --bg-primary: #ffffff;
    --bg-secondary: #f9fafb;
    --border-color: #e5e7eb;
}

body {
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
    line-height: 1.6;
    color: var(--text-primary);
    background: var(--bg-primary);
}

.container {
    max-width: 1200px;
    margin: 0 auto;
    padding: 0 2rem;
}

/* Header & Navigation */
.header {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    background: rgba(255, 255, 255, 0.95);
    backdrop-filter: blur(10px);
    border-bottom: 1px solid var(--border-color);
    z-index: 1000;
}

.nav-container {
    max-width: 1200px;
    margin: 0 auto;
    padding: 1rem 2rem;
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.logo h2 {
    background: linear-gradient(135deg, var(--primary-color), var(--secondary-color));
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
}

.nav-menu {
    display: flex;
    list-style: none;
    gap: 2rem;
}

.nav-menu a {
    text-decoration: none;
    color: var(--text-primary);
    font-weight: 500;
    transition: color 0.2s ease;
}

.nav-menu a:hover {
    color: var(--primary-color);
}

/* Hero Section */
.hero {
    min-height: 100vh;
    display: flex;
    align-items: center;
    background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%);
    padding-top: 5rem;
}

.hero .container {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 4rem;
    align-items: center;
}

.hero-headline {
    font-size: 3.5rem;
    font-weight: 700;
    line-height: 1.1;
    margin-bottom: 1.5rem;
    background: linear-gradient(135deg, var(--text-primary) 0%, var(--primary-color) 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
}

.hero-subheadline {
    font-size: 1.25rem;
    color: var(--text-secondary);
    margin-bottom: 2rem;
    line-height: 1.6;
}

.hero-cta {
    display: flex;
    gap: 1rem;
    flex-wrap: wrap;
}

.btn {
    padding: 1rem 2rem;
    border: none;
    border-radius: 12px;
    font-size: 1rem;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s ease;
    text-decoration: none;
    display: inline-block;
    text-align: center;
}

.btn-primary {
    background: var(--primary-color);
    color: white;
}

.btn-primary:hover {
    background: var(--primary-dark);
    transform: translateY(-2px);
    box-shadow: 0 8px 25px rgba(59, 130, 246, 0.3);
}

.btn-secondary {
    background: transparent;
    color: var(--primary-color);
    border: 2px solid var(--primary-color);
}

.btn-secondary:hover {
    background: var(--primary-color);
    color: white;
}

.btn-large {
    padding: 1.25rem 2.5rem;
    font-size: 1.125rem;
}

.hero-visual {
    display: flex;
    justify-content: center;
    align-items: center;
}

.hero-placeholder {
    width: 400px;
    height: 400px;
    background: linear-gradient(135deg, var(--primary-color), var(--secondary-color));
    border-radius: 20px;
    display: flex;
    align-items: center;
    justify-content: center;
    position: relative;
    overflow: hidden;
}

.hero-shape {
    width: 200px;
    height: 200px;
    background: rgba(255, 255, 255, 0.2);
    border-radius: 50%;
    animation: float 3s ease-in-out infinite;
}

@keyframes float {
    0%, 100% { transform: translateY(0px); }
    50% { transform: translateY(-20px); }
}

/* Features Section */
.features {
    padding: 5rem 0;
    background: var(--bg-primary);
}

.section-title {
    text-align: center;
    font-size: 2.5rem;
    font-weight: 700;
    margin-bottom: 3rem;
    color: var(--text-primary);
}

.features-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
    gap: 2rem;
}

.feature-card {
    background: white;
    padding: 2rem;
    border-radius: 16px;
    text-align: center;
    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
    transition: all 0.2s ease;
    border: 1px solid var(--border-color);
}

.feature-card:hover {
    transform: translateY(-4px);
    box-shadow: 0 10px 25px -3px rgba(0, 0, 0, 0.1);
}

.feature-icon {
    width: 60px;
    height: 60px;
    background: linear-gradient(135deg, var(--primary-color), var(--secondary-color));
    border-radius: 16px;
    display: flex;
    align-items: center;
    justify-content: center;
    margin: 0 auto 1.5rem;
    font-size: 1.5rem;
}

.feature-card h3 {
    font-size: 1.5rem;
    font-weight: 600;
    margin-bottom: 1rem;
    color: var(--text-primary);
}

.feature-card p {
    color: var(--text-secondary);
    line-height: 1.6;
}

/* Social Proof Section */
.social-proof {
    padding: 5rem 0;
    background: var(--bg-secondary);
}

.testimonials {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
    gap: 2rem;
    margin-top: 3rem;
}

.testimonial {
    background: white;
    padding: 2rem;
    border-radius: 16px;
    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
}

.testimonial p {
    font-style: italic;
    margin-bottom: 1.5rem;
    color: var(--text-primary);
}

.testimonial-author strong {
    color: var(--text-primary);
    display: block;
}

.testimonial-author span {
    color: var(--text-secondary);
    font-size: 0.875rem;
}

/* About Section */
.about {
    padding: 5rem 0;
    background: var(--bg-primary);
}

.about-content {
    max-width: 800px;
    margin: 0 auto;
    text-align: center;
}

.about-content h2 {
    font-size: 2.5rem;
    font-weight: 700;
    margin-bottom: 2rem;
    color: var(--text-primary);
}

.about-content p {
    font-size: 1.125rem;
    color: var(--text-secondary);
    line-height: 1.8;
}

/* CTA Section */
.cta-section {
    padding: 5rem 0;
    background: linear-gradient(135deg, var(--primary-color), var(--primary-dark));
    color: white;
}

.cta-content {
    text-align: center;
    max-width: 600px;
    margin: 0 auto;
}

.cta-content h2 {
    font-size: 2.5rem;
    font-weight: 700;
    margin-bottom: 1rem;
}

.cta-content p {
    font-size: 1.125rem;
    margin-bottom: 2rem;
    opacity: 0.9;
}

.cta-section .btn-primary {
    background: white;
    color: var(--primary-color);
}

.cta-section .btn-primary:hover {
    background: var(--bg-secondary);
    transform: translateY(-2px);
    box-shadow: 0 8px 25px rgba(0, 0, 0, 0.2);
}

/* Footer */
.footer {
    background: var(--text-primary);
    color: white;
    padding: 3rem 0 1rem;
}

.footer-content {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
    gap: 2rem;
    margin-bottom: 2rem;
}

.footer-section h3,
.footer-section h4 {
    margin-bottom: 1rem;
    color: white;
}

.footer-section ul {
    list-style: none;
}

.footer-section ul li {
    margin-bottom: 0.5rem;
}

.footer-section a {
    color: #d1d5db;
    text-decoration: none;
    transition: color 0.2s ease;
}

.footer-section a:hover {
    color: white;
}

.footer-bottom {
    text-align: center;
    padding-top: 2rem;
    border-top: 1px solid #374151;
    color: #9ca3af;
}

/* Responsive Design */
@media (max-width: 768px) {
    .hero .container {
        grid-template-columns: 1fr;
        text-align: center;
    }
    
    .hero-headline {
        font-size: 2.5rem;
    }
    
    .nav-menu {
        display: none;
    }
    
    .hero-cta {
        justify-content: center;
    }
    
    .container {
        padding: 0 1rem;
    }
}`;
    }

    generateCSS(analysisResults) {
        return this.getModernCSS();
    }

    getModernJS() {
        return `// Modern Landing Page JavaScript
document.addEventListener('DOMContentLoaded', function() {
    // Smooth scrolling for navigation links
    const navLinks = document.querySelectorAll('a[href^="#"]');
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            const targetSection = document.querySelector(targetId);
            if (targetSection) {
                targetSection.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // Add scroll effect to header
    const header = document.querySelector('.header');
    let lastScrollY = window.scrollY;

    window.addEventListener('scroll', () => {
        const currentScrollY = window.scrollY;
        
        if (currentScrollY > 100) {
            header.style.background = 'rgba(255, 255, 255, 0.98)';
            header.style.boxShadow = '0 2px 10px rgba(0, 0, 0, 0.1)';
        } else {
            header.style.background = 'rgba(255, 255, 255, 0.95)';
            header.style.boxShadow = 'none';
        }
        
        lastScrollY = currentScrollY;
    });

    // Animate elements on scroll
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);

    // Observe all feature cards and testimonials
    const animatedElements = document.querySelectorAll('.feature-card, .testimonial, .about-content, .cta-content');
    animatedElements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });

    // Add click effects to buttons
    const buttons = document.querySelectorAll('.btn');
    buttons.forEach(button => {
        button.addEventListener('click', function(e) {
            const ripple = document.createElement('span');
            const rect = this.getBoundingClientRect();
            const size = Math.max(rect.width, rect.height);
            const x = e.clientX - rect.left - size / 2;
            const y = e.clientY - rect.top - size / 2;
            
            ripple.style.width = ripple.style.height = size + 'px';
            ripple.style.left = x + 'px';
            ripple.style.top = y + 'px';
            ripple.classList.add('ripple');
            
            this.appendChild(ripple);
            
            setTimeout(() => {
                ripple.remove();
            }, 600);
        });
    });

    // Form handling (if forms are added)
    const forms = document.querySelectorAll('form');
    forms.forEach(form => {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            // Add your form submission logic here
            console.log('Form submitted');
        });
    });
});

// Add ripple effect styles
const style = document.createElement('style');
style.textContent = \`
    .btn {
        position: relative;
        overflow: hidden;
    }
    
    .ripple {
        position: absolute;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.3);
        transform: scale(0);
        animation: ripple-effect 0.6s linear;
        pointer-events: none;
    }
    
    @keyframes ripple-effect {
        to {
            transform: scale(4);
            opacity: 0;
        }
    }
\`;
document.head.appendChild(style);`;
    }

    generateJS() {
        return this.getModernJS();
    }

    getFallbackContent(analysisResults) {
        return {
            hero: {
                headline: "Transform Your Business Today",
                subheadline: "Discover innovative solutions that drive real results for your business"
            },
            benefits: [
                {
                    title: "Fast & Reliable",
                    description: "Experience lightning-fast performance with 99.9% uptime guarantee"
                },
                {
                    title: "Easy to Use",
                    description: "Intuitive interface designed for users of all skill levels"
                },
                {
                    title: "Secure & Safe",
                    description: "Enterprise-grade security to protect your valuable data"
                },
                {
                    title: "24/7 Support",
                    description: "Round-the-clock support from our expert team"
                }
            ],
            socialProof: {
                testimonials: [
                    {
                        text: "This solution completely transformed how we operate. Highly recommended!",
                        author: "Sarah Johnson",
                        company: "Tech Corp"
                    },
                    {
                        text: "Outstanding results and exceptional customer service. A game-changer!",
                        author: "Mike Chen",
                        company: "Growth Inc"
                    }
                ]
            },
            cta: {
                headline: "Ready to Get Started?",
                description: "Join thousands of satisfied customers and transform your business today.",
                primary: "Get Started Now",
                secondary: "Learn More"
            },
            about: {
                title: "About Our Mission",
                description: "We are dedicated to providing innovative solutions that help businesses thrive in the digital age."
            }
        };
    }

    getDefaultFeatures() {
        return `
            <div class="feature-card">
                <div class="feature-icon"><span>🚀</span></div>
                <h3>Fast Performance</h3>
                <p>Lightning-fast loading times and seamless user experience</p>
            </div>
            <div class="feature-card">
                <div class="feature-icon"><span>⚡</span></div>
                <h3>Powerful Features</h3>
                <p>Advanced functionality to meet all your business needs</p>
            </div>
            <div class="feature-card">
                <div class="feature-icon"><span>🎯</span></div>
                <h3>Targeted Solutions</h3>
                <p>Customized approaches tailored to your specific requirements</p>
            </div>
            <div class="feature-card">
                <div class="feature-icon"><span>💎</span></div>
                <h3>Premium Quality</h3>
                <p>High-quality deliverables that exceed expectations</p>
            </div>
        `;
    }

    getDefaultTestimonials() {
        return `
            <div class="testimonial">
                <p>"This platform has revolutionized our workflow. The results speak for themselves!"</p>
                <div class="testimonial-author">
                    <strong>Alex Rivera</strong>
                    <span>CEO, Innovation Labs</span>
                </div>
            </div>
            <div class="testimonial">
                <p>"Exceptional service and outstanding results. Couldn't be happier with our choice."</p>
                <div class="testimonial-author">
                    <strong>Emma Thompson</strong>
                    <span>Marketing Director, Future Corp</span>
                </div>
            </div>
        `;
    }
}

class AuthManager {
    constructor() {
        this.authOverlay = document.getElementById('authOverlay');
        this.emailForm = document.getElementById('emailForm');
        this.emailInput = document.getElementById('emailInput');
        this.sendLinkBtn = document.getElementById('sendLinkBtn');
        this.emailStep = document.getElementById('emailStep');
        this.confirmStep = document.getElementById('confirmStep');
        this.sentEmail = document.getElementById('sentEmail');
        this.resendBtn = document.getElementById('resendBtn');
        
        this.bindAuthEvents();
    }

    bindAuthEvents() {
        this.emailForm.addEventListener('submit', (e) => this.handleEmailSubmit(e));
        this.resendBtn.addEventListener('click', () => this.resendMagicLink());
        
        // Close panel on escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.authOverlay.classList.contains('active')) {
                this.closeAuthPanel();
            }
        });
    }

    openAuthPanel() {
        this.authOverlay.classList.add('active');
        this.emailInput.focus();
        this.resetForm();
    }

    closeAuthPanel() {
        this.authOverlay.classList.remove('active');
        this.resetForm();
    }

    resetForm() {
        this.emailStep.style.display = 'block';
        this.confirmStep.style.display = 'none';
        this.emailForm.reset();
        this.sendLinkBtn.classList.remove('loading');
    }

    async handleEmailSubmit(e) {
        e.preventDefault();
        
        const email = this.emailInput.value.trim();
        if (!email || !this.isValidEmail(email)) {
            this.showAuthError('Please enter a valid email address');
            return;
        }

        this.sendLinkBtn.classList.add('loading');
        
        try {
            await this.sendMagicLink(email);
            this.showConfirmationStep(email);
        } catch (error) {
            console.error('Magic link error:', error);
            this.showAuthError('Failed to send magic link. Please try again.');
        } finally {
            this.sendLinkBtn.classList.remove('loading');
        }
    }

    async sendMagicLink(email) {
        // Simulate API call - replace with actual implementation
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                // Simulate 90% success rate
                if (Math.random() > 0.1) {
                    resolve({ success: true });
                } else {
                    reject(new Error('Network error'));
                }
            }, 2000);
        });
    }

    showConfirmationStep(email) {
        this.emailStep.style.display = 'none';
        this.confirmStep.style.display = 'block';
        this.sentEmail.textContent = email;
    }

    async resendMagicLink() {
        const email = this.emailInput.value;
        this.resendBtn.disabled = true;
        this.resendBtn.textContent = 'Sending...';
        
        try {
            await this.sendMagicLink(email);
            this.resendBtn.textContent = 'Sent!';
            setTimeout(() => {
                this.resendBtn.textContent = 'Resend Link';
                this.resendBtn.disabled = false;
            }, 3000);
        } catch (error) {
            this.resendBtn.textContent = 'Failed - Try Again';
            this.resendBtn.disabled = false;
        }
    }

    showAuthError(message) {
        // Create temporary error message
        const existingError = this.emailForm.querySelector('.auth-error');
        if (existingError) {
            existingError.remove();
        }

        const errorDiv = document.createElement('div');
        errorDiv.className = 'auth-error';
        errorDiv.style.cssText = `
            color: #f87171;
            font-size: 0.875rem;
            margin-top: 0.5rem;
            text-align: center;
        `;
        errorDiv.textContent = message;
        
        this.emailForm.appendChild(errorDiv);
        
        // Remove error after 5 seconds
        setTimeout(() => {
            errorDiv.remove();
        }, 5000);
    }

    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }
}

class ToolsManager {
    constructor() {
        this.initializeElements();
        this.bindEvents();
        this.isMinimized = false;
    }

    initializeElements() {
        this.toolsPanel = document.getElementById('toolsPanel');
        this.toolsToggle = document.getElementById('toolsToggle');
        this.toolsMinimize = document.getElementById('toolsMinimize');
        this.toolsClose = document.getElementById('toolsClose');
    }

    bindEvents() {
        // Toggle panel
        this.toolsToggle.addEventListener('click', () => this.openPanel());
        
        // Minimize panel
        this.toolsMinimize.addEventListener('click', () => this.toggleMinimize());
        
        // Close panel
        this.toolsClose.addEventListener('click', () => this.closePanel());
        
        // Tool tab switching
        document.querySelectorAll('.tool-tab').forEach(tab => {
            tab.addEventListener('click', () => this.switchTool(tab));
        });
        
        // Close on escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.toolsPanel.classList.contains('active')) {
                this.closePanel();
            }
        });
    }

    openPanel() {
        this.toolsPanel.classList.add('active');
        this.toolsToggle.classList.add('hidden');
        this.isMinimized = false;
    }

    closePanel() {
        this.toolsPanel.classList.remove('active', 'minimized');
        this.toolsToggle.classList.remove('hidden');
        this.isMinimized = false;
    }

    toggleMinimize() {
        this.isMinimized = !this.isMinimized;
        
        if (this.isMinimized) {
            this.toolsPanel.classList.add('minimized');
            this.toolsMinimize.textContent = '+';
        } else {
            this.toolsPanel.classList.remove('minimized');
            this.toolsMinimize.textContent = '−';
        }
    }

    switchTool(activeTab) {
        // Update tab states
        document.querySelectorAll('.tool-tab').forEach(tab => tab.classList.remove('active'));
        document.querySelectorAll('.tool-content').forEach(content => content.classList.remove('active'));
        
        activeTab.classList.add('active');
        
        // Show corresponding tool content
        const toolName = activeTab.dataset.tool;
        const toolContent = document.getElementById(toolName + '-tool');
        if (toolContent) {
            toolContent.classList.add('active');
        }
    }
}

// Initialize the application when the DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new LandingPageAnalyzerApp();
});

// Global functions for modal and full page access
window.closeModal = function(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('active');
    }
};

window.openFullPage = function(toolName, params = {}) {
    const urlParams = new URLSearchParams();
    urlParams.set('tool', toolName);
    
    Object.keys(params).forEach(key => {
        urlParams.set(key, params[key]);
    });
    
    const fullPageUrl = `full-page.html?${urlParams.toString()}`;
    window.open(fullPageUrl, '_blank');
};