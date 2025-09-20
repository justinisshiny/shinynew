class ReportGenerator {
    constructor() {
        this.container = null;
    }

    generateReport(analysisResults, container) {
        this.container = container;
        
        const reportHtml = `
            <div class="report-header">
                <h2 class="report-title">Landing Page Analysis Report</h2>
                <div class="report-url">${analysisResults.url}</div>
                <div class="report-timestamp">Generated: ${new Date(analysisResults.timestamp).toLocaleString()}</div>
            </div>
            
            <div class="report-sections">
                ${this.generateOverviewSection(analysisResults)}
                ${this.generateStructureSection(analysisResults.structure)}
                ${this.generateContentSection(analysisResults.content)}
                ${this.generateVisualSection(analysisResults.visuals)}
                ${this.generateAccessibilitySection(analysisResults.accessibility)}
                ${this.generateSemanticSection(analysisResults.semantic)}
                ${this.generatePerformanceSection(analysisResults.performance)}
                ${this.generateRecommendationsSection(analysisResults)}
            </div>
        `;
        
        container.innerHTML = reportHtml;
    }

    generateOverviewSection(results) {
        const overallScore = this.calculateOverallScore(results);
        
        return `
            <div class="report-section">
                <div class="section-header">
                    <div class="section-icon" style="background: #3b82f6; color: white;">📊</div>
                    <h3 class="section-title">Overview</h3>
                    <button class="ai-suggestions-btn" data-section="overview" data-results='${JSON.stringify(results)}'>
                        ✨ AI Suggestions
                    </button>
                </div>
                <div class="metric-grid">
                    <div class="metric-card">
                        <div class="metric-value" style="color: ${this.getScoreColor(overallScore)}">${overallScore}%</div>
                        <div class="metric-label">Overall Score</div>
                    </div>
                    <div class="metric-card">
                        <div class="metric-value">${results.accessibility?.score || 0}%</div>
                        <div class="metric-label">Accessibility Score</div>
                    </div>
                    <div class="metric-card">
                        <div class="metric-value">${results.visuals?.modernityScore || 0}%</div>
                        <div class="metric-label">Modernity Score</div>
                    </div>
                    <div class="metric-card">
                        <div class="metric-value">${results.structure?.hasModernStructure ? 'Yes' : 'No'}</div>
                        <div class="metric-label">Modern Structure</div>
                    </div>
                </div>
                <div class="ai-suggestions-container" id="overview-suggestions"></div>
            </div>
        `;
    }

    generateStructureSection(structure) {
        return `
            <div class="report-section">
                <div class="section-header">
                    <div class="section-icon" style="background: #10b981; color: white;">🏗️</div>
                    <h3 class="section-title">Structural Analysis</h3>
                    <button class="ai-suggestions-btn" data-section="structure" data-results='${JSON.stringify(structure)}'>
                        ✨ AI Suggestions
                    </button>
                </div>
                <div class="metric-grid">
                    <div class="metric-card">
                        <div class="metric-value">${structure.domComplexity}</div>
                        <div class="metric-label">DOM Elements</div>
                    </div>
                    <div class="metric-card">
                        <div class="metric-value">${structure.semanticStructure.section?.count || 0}</div>
                        <div class="metric-label">Sections</div>
                    </div>
                    <div class="metric-card">
                        <div class="metric-value">${structure.layoutPatterns.callToActions || 0}</div>
                        <div class="metric-label">Call to Actions</div>
                    </div>
                    <div class="metric-card">
                        <div class="metric-value">${structure.layoutPatterns.heroSection ? 'Yes' : 'No'}</div>
                        <div class="metric-label">Hero Section</div>
                    </div>
                </div>
                <div class="content-preview">
                    <strong>Semantic Elements Found:</strong><br>
                    ${this.formatSemanticElements(structure.semanticStructure)}
                </div>
                <div class="ai-suggestions-container" id="structure-suggestions"></div>
            </div>
        `;
    }

    generateContentSection(content) {
        return `
            <div class="report-section">
                <div class="section-header">
                    <div class="section-icon" style="background: #f59e0b; color: white;">📝</div>
                    <h3 class="section-title">Content Analysis</h3>
                    <button class="ai-suggestions-btn" data-section="content" data-results='${JSON.stringify(content)}'>
                        ✨ AI Suggestions
                    </button>
                </div>
                <div class="metric-grid">
                    <div class="metric-card">
                        <div class="metric-value">${content.headings?.length || 0}</div>
                        <div class="metric-label">Headings</div>
                    </div>
                    <div class="metric-card">
                        <div class="metric-value">${content.paragraphs?.length || 0}</div>
                        <div class="metric-label">Paragraphs</div>
                    </div>
                    <div class="metric-card">
                        <div class="metric-value">${content.images?.length || 0}</div>
                        <div class="metric-label">Images</div>
                    </div>
                    <div class="metric-card">
                        <div class="metric-value">${content.forms?.length || 0}</div>
                        <div class="metric-label">Forms</div>
                    </div>
                </div>
                <div class="content-preview">
                    <strong>Title:</strong> ${content.title || 'Not found'}<br><br>
                    <strong>Top Keywords:</strong><br>
                    ${content.keywords?.slice(0, 10).map(k => `${k.word} (${k.count})`).join(', ') || 'None detected'}
                </div>
                <div class="ai-suggestions-container" id="content-suggestions"></div>
            </div>
        `;
    }

    generateVisualSection(visuals) {
        return `
            <div class="report-section">
                <div class="section-header">
                    <div class="section-icon" style="background: #8b5cf6; color: white;">🎨</div>
                    <h3 class="section-title">Visual Analysis</h3>
                    <button class="ai-suggestions-btn" data-section="visual" data-results='${JSON.stringify(visuals)}'>
                        ✨ AI Suggestions
                    </button>
                </div>
                <div class="metric-grid">
                    <div class="metric-card">
                        <div class="metric-value">${visuals.colorScheme?.colorCount || 0}</div>
                        <div class="metric-label">Colors Used</div>
                    </div>
                    <div class="metric-card">
                        <div class="metric-value">${visuals.typography?.fontCount || 0}</div>
                        <div class="metric-label">Font Families</div>
                    </div>
                    <div class="metric-card">
                        <div class="metric-value">${visuals.layout?.isResponsive ? 'Yes' : 'No'}</div>
                        <div class="metric-label">Responsive Design</div>
                    </div>
                    <div class="metric-card">
                        <div class="metric-value">${visuals.typography?.hasWebFonts ? 'Yes' : 'No'}</div>
                        <div class="metric-label">Web Fonts</div>
                    </div>
                </div>
                ${this.generateColorPalette(visuals.colorScheme?.dominantColors)}
                <div class="ai-suggestions-container" id="visual-suggestions"></div>
            </div>
        `;
    }

    generateAccessibilitySection(accessibility) {
        return `
            <div class="report-section">
                <div class="section-header">
                    <div class="section-icon" style="background: ${accessibility.score >= 80 ? '#10b981' : accessibility.score >= 60 ? '#f59e0b' : '#ef4444'}; color: white;">♿</div>
                    <h3 class="section-title">Accessibility Audit</h3>
                    <button class="ai-suggestions-btn" data-section="accessibility" data-results='${JSON.stringify(accessibility)}'>
                        ✨ AI Suggestions
                    </button>
                </div>
                <div class="metric-grid">
                    <div class="metric-card">
                        <div class="metric-value" style="color: ${this.getScoreColor(accessibility.score)}">${accessibility.score}%</div>
                        <div class="metric-label">Accessibility Score</div>
                    </div>
                    <div class="metric-card">
                        <div class="metric-value" style="color: #ef4444">${accessibility.criticalIssues}</div>
                        <div class="metric-label">Critical Issues</div>
                    </div>
                    <div class="metric-card">
                        <div class="metric-value" style="color: #f59e0b">${accessibility.warningIssues}</div>
                        <div class="metric-label">Warnings</div>
                    </div>
                    <div class="metric-card">
                        <div class="metric-value">${accessibility.issues?.length || 0}</div>
                        <div class="metric-label">Total Issues</div>
                    </div>
                </div>
                ${this.generateIssuesList(accessibility.issues)}
                <div class="ai-suggestions-container" id="accessibility-suggestions"></div>
            </div>
        `;
    }

    generateSemanticSection(semantic) {
        return `
            <div class="report-section">
                <div class="section-header">
                    <div class="section-icon" style="background: #06b6d4; color: white;">🧠</div>
                    <h3 class="section-title">AI Semantic Analysis</h3>
                    <button class="ai-suggestions-btn" data-section="semantic" data-results='${JSON.stringify(semantic)}'>
                        ✨ AI Suggestions
                    </button>
                </div>
                <div class="content-preview">
                    <strong>Purpose:</strong> ${semantic.purpose}<br><br>
                    <strong>Target Audience:</strong> ${semantic.audience}<br><br>
                    <strong>Key Message:</strong> ${semantic.keyMessage}<br><br>
                    <strong>Industry:</strong> ${semantic.industry}<br><br>
                    <strong>AI Recommendations:</strong><br>
                    ${semantic.recommendations?.map(rec => `• ${rec}`).join('<br>') || 'None available'}
                </div>
                <div class="ai-suggestions-container" id="semantic-suggestions"></div>
            </div>
        `;
    }

    generatePerformanceSection(performance) {
        return `
            <div class="report-section">
                <div class="section-header">
                    <div class="section-icon" style="background: #ec4899; color: white;">⚡</div>
                    <h3 class="section-title">Performance Overview</h3>
                    <button class="ai-suggestions-btn" data-section="performance" data-results='${JSON.stringify(performance)}'>
                        ✨ AI Suggestions
                    </button>
                </div>
                <div class="metric-grid">
                    <div class="metric-card">
                        <div class="metric-value">${performance.estimatedSize}</div>
                        <div class="metric-label">Estimated Size</div>
                    </div>
                    <div class="metric-card">
                        <div class="metric-value">${performance.domElements}</div>
                        <div class="metric-label">DOM Elements</div>
                    </div>
                    <div class="metric-card">
                        <div class="metric-value">${performance.images}</div>
                        <div class="metric-label">Images</div>
                    </div>
                    <div class="metric-card">
                        <div class="metric-value">${performance.scripts}</div>
                        <div class="metric-label">Scripts</div>
                    </div>
                </div>
                <div class="ai-suggestions-container" id="performance-suggestions"></div>
            </div>
        `;
    }

    generateRecommendationsSection(results) {
        const recommendations = this.generateRecommendations(results);
        
        return `
            <div class="report-section">
                <div class="section-header">
                    <div class="section-icon" style="background: #059669; color: white;">💡</div>
                    <h3 class="section-title">Modernization Recommendations</h3>
                </div>
                <ul class="issue-list">
                    ${recommendations.map(rec => `
                        <li class="issue-item ${rec.priority}">
                            <strong>${rec.category}:</strong> ${rec.message}
                        </li>
                    `).join('')}
                </ul>
            </div>
        `;
    }

    generateRecommendations(results) {
        const recommendations = [];

        // Structure recommendations
        if (!results.structure?.hasModernStructure) {
            recommendations.push({
                category: 'Structure',
                message: 'Implement semantic HTML5 elements (main, section, header, footer) for better structure',
                priority: 'critical'
            });
        }

        // Accessibility recommendations
        if (results.accessibility?.criticalIssues > 0) {
            recommendations.push({
                category: 'Accessibility',
                message: `Fix ${results.accessibility.criticalIssues} critical accessibility issues for better inclusivity`,
                priority: 'critical'
            });
        }

        // Visual recommendations
        if (!results.visuals?.layout?.isResponsive) {
            recommendations.push({
                category: 'Design',
                message: 'Implement responsive design with proper viewport meta tag and flexible layouts',
                priority: 'critical'
            });
        }

        // Performance recommendations
        if (results.performance?.domElements > 1000) {
            recommendations.push({
                category: 'Performance',
                message: 'Optimize DOM complexity - consider reducing the number of elements',
                priority: 'warning'
            });
        }

        // Typography recommendations
        if (!results.visuals?.typography?.hasWebFonts) {
            recommendations.push({
                category: 'Typography',
                message: 'Consider implementing modern web fonts for better visual appeal',
                priority: 'info'
            });
        }

        // Add AI recommendations if available
        if (results.semantic?.recommendations?.length > 0) {
            results.semantic.recommendations.forEach(rec => {
                recommendations.push({
                    category: 'AI Insight',
                    message: rec,
                    priority: 'info'
                });
            });
        }

        return recommendations;
    }

    formatSemanticElements(elements) {
        return Object.entries(elements)
            .filter(([, data]) => data.count > 0)
            .map(([tag, data]) => `${tag.toUpperCase()}: ${data.count}`)
            .join(', ') || 'None found';
    }

    generateColorPalette(colors) {
        if (!colors || colors.length === 0) return '';
        
        return `
            <div class="color-palette">
                ${colors.map(color => `
                    <div class="color-swatch" style="background-color: ${color}">
                        <div class="color-code">${color}</div>
                    </div>
                `).join('')}
            </div>
        `;
    }

    generateIssuesList(issues) {
        if (!issues || issues.length === 0) {
            return '<p style="color: #10b981; text-align: center; padding: 1rem;">No accessibility issues detected! 🎉</p>';
        }
        
        return `
            <ul class="issue-list">
                ${issues.map(issue => `
                    <li class="issue-item ${issue.type}">
                        <strong>${issue.category}:</strong> ${issue.message}
                    </li>
                `).join('')}
            </ul>
        `;
    }

    calculateOverallScore(results) {
        const scores = [
            results.accessibility?.score || 0,
            results.visuals?.modernityScore || 0,
            results.structure?.hasModernStructure ? 80 : 40,
            results.visuals?.layout?.isResponsive ? 90 : 50
        ];
        
        return Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
    }

    getScoreColor(score) {
        if (score >= 80) return '#10b981';
        if (score >= 60) return '#f59e0b';
        return '#ef4444';
    }

    async generateAISuggestions(section, data) {
        const prompts = {
            overview: `Analyze this overall landing page performance data and provide 5-7 specific, actionable suggestions to improve the overall score. Include step-by-step implementation instructions:

Data: ${JSON.stringify(data, null, 2)}

Focus on the biggest impact improvements first. For each suggestion, provide:
1. What to change
2. Why it matters
3. Step-by-step implementation
4. Expected impact

Respond in JSON format with: suggestions array, each containing: title, description, steps (array), impact, priority (high/medium/low)`,

            structure: `Analyze this HTML structure data and provide specific suggestions to improve semantic structure and modern HTML practices:

Data: ${JSON.stringify(data, null, 2)}

Provide detailed suggestions for:
1. Improving semantic HTML usage
2. Optimizing DOM complexity
3. Better content organization
4. Modern layout patterns

Each suggestion should include exact code examples and step-by-step implementation.

Respond in JSON format with: suggestions array.`,

            content: `Analyze this content data and provide suggestions to improve content quality, SEO, and user engagement:

Data: ${JSON.stringify(data, null, 2)}

Focus on:
1. Content structure improvements
2. SEO optimization
3. User engagement
4. Content clarity and messaging

Provide specific, actionable steps with examples.

Respond in JSON format with: suggestions array.`,

            visual: `Analyze this visual design data and provide suggestions to modernize the visual design:

Data: ${JSON.stringify(data, null, 2)}

Focus on:
1. Color scheme optimization
2. Typography improvements
3. Modern design patterns
4. Visual hierarchy
5. Responsive design enhancements

Include specific CSS code examples where helpful.

Respond in JSON format with: suggestions array.`,

            accessibility: `Analyze this accessibility audit data and provide step-by-step instructions to fix each issue and improve accessibility:

Data: ${JSON.stringify(data, null, 2)}

For each issue type, provide:
1. What the problem is
2. Why it matters for users
3. Exact code to fix it
4. Testing instructions

Prioritize WCAG 2.1 AA compliance.

Respond in JSON format with: suggestions array.`,

            semantic: `Analyze this semantic analysis data and provide suggestions to improve content strategy and messaging:

Data: ${JSON.stringify(data, null, 2)}

Focus on:
1. Message clarity improvements
2. Target audience alignment
3. Content positioning
4. Conversion optimization
5. Brand voice enhancement

Respond in JSON format with: suggestions array.`,

            performance: `Analyze this performance data and provide specific optimization suggestions:

Data: ${JSON.stringify(data, null, 2)}

Focus on:
1. Page speed optimization
2. Resource optimization
3. Code efficiency
4. Loading performance
5. Core Web Vitals improvements

Include specific implementation steps and expected performance gains.

Respond in JSON format with: suggestions array.`
        };

        try {
            const completion = await websim.chat.completions.create({
                messages: [
                    {
                        role: "system",
                        content: "You are an expert web developer and UX consultant. Provide specific, actionable suggestions with clear implementation steps. Always respond with valid JSON containing a suggestions array."
                    },
                    {
                        role: "user",
                        content: prompts[section] || prompts.overview
                    }
                ],
                json: true
            });

            return JSON.parse(completion.content);
        } catch (error) {
            console.error('AI suggestions error:', error);
            return {
                suggestions: [
                    {
                        title: "Enable AI Analysis",
                        description: "AI suggestions are currently unavailable. Please try again later.",
                        steps: ["Check your connection", "Refresh the page", "Try the analysis again"],
                        impact: "This feature provides detailed, actionable insights for improvement.",
                        priority: "high"
                    }
                ]
            };
        }
    }
}