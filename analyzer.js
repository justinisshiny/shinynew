class LandingPageAnalyzer {
    constructor() {
        this.corsProxy = 'https://api.allorigins.win/get?url=';
        this.analysisResults = {};
    }

    async validateUrl(url) {
        try {
            const urlObj = new URL(url);
            if (!['http:', 'https:'].includes(urlObj.protocol)) {
                throw new Error('URL must use HTTP or HTTPS protocol');
            }
            return { valid: true, url: urlObj.href };
        } catch (error) {
            return { valid: false, error: error.message };
        }
    }

    async fetchPage(url) {
        try {
            const proxyUrl = this.corsProxy + encodeURIComponent(url);
            const response = await fetch(proxyUrl);
            
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
            
            const data = await response.json();
            return { success: true, html: data.contents, status: data.status };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    parseHtml(html) {
        const parser = new DOMParser();
        const doc = parser.parseFromString(html, 'text/html');
        return doc;
    }

    analyzeStructure(doc) {
        const semanticElements = [
            'header', 'nav', 'main', 'section', 'article', 'aside', 'footer',
            'h1', 'h2', 'h3', 'h4', 'h5', 'h6'
        ];

        const structure = {};
        
        semanticElements.forEach(tag => {
            const elements = doc.querySelectorAll(tag);
            structure[tag] = {
                count: elements.length,
                elements: Array.from(elements).map(el => ({
                    text: el.textContent?.trim().substring(0, 100) || '',
                    attributes: this.getElementAttributes(el)
                }))
            };
        });

        // Analyze layout patterns
        const layoutPatterns = this.detectLayoutPatterns(doc);
        
        return {
            semanticStructure: structure,
            layoutPatterns,
            domComplexity: doc.querySelectorAll('*').length,
            hasModernStructure: this.hasModernStructure(structure)
        };
    }

    detectLayoutPatterns(doc) {
        const patterns = {};
        
        // Hero section detection
        const heroSelectors = ['.hero', '.banner', '.jumbotron', 'header section', '.landing-hero'];
        patterns.heroSection = heroSelectors.some(selector => doc.querySelector(selector));
        
        // Navigation detection
        patterns.navigation = doc.querySelector('nav') || doc.querySelector('.nav') || doc.querySelector('.navigation');
        
        // Grid layouts
        const gridElements = doc.querySelectorAll('[class*="grid"], [class*="flex"], [style*="display: grid"], [style*="display: flex"]');
        patterns.modernLayout = gridElements.length > 0;
        
        // Call-to-action detection
        const ctaSelectors = ['[class*="cta"]', '[class*="button"]', 'button', '.btn'];
        patterns.callToActions = ctaSelectors.reduce((sum, selector) => 
            sum + doc.querySelectorAll(selector).length, 0);
        
        return patterns;
    }

    hasModernStructure(structure) {
        const modernIndicators = [
            structure.main && structure.main.count > 0,
            structure.section && structure.section.count > 2,
            structure.header && structure.header.count > 0,
            structure.footer && structure.footer.count > 0
        ];
        
        return modernIndicators.filter(Boolean).length >= 2;
    }

    extractContent(doc) {
        const content = {
            title: doc.title || '',
            headings: this.extractHeadings(doc),
            paragraphs: this.extractParagraphs(doc),
            links: this.extractLinks(doc),
            images: this.extractImages(doc),
            forms: this.extractForms(doc),
            keywords: this.extractKeywords(doc)
        };

        return content;
    }

    extractHeadings(doc) {
        const headings = [];
        for (let i = 1; i <= 6; i++) {
            const elements = doc.querySelectorAll(`h${i}`);
            elements.forEach(el => {
                headings.push({
                    level: i,
                    text: el.textContent.trim(),
                    id: el.id || null
                });
            });
        }
        return headings;
    }

    extractParagraphs(doc) {
        const paragraphs = doc.querySelectorAll('p');
        return Array.from(paragraphs)
            .map(p => p.textContent.trim())
            .filter(text => text.length > 20)
            .slice(0, 10); // Limit to first 10 substantial paragraphs
    }

    extractLinks(doc) {
        const links = doc.querySelectorAll('a[href]');
        return Array.from(links).map(link => ({
            text: link.textContent.trim(),
            href: link.href,
            isExternal: link.hostname !== window.location.hostname
        })).slice(0, 20);
    }

    extractImages(doc) {
        const images = doc.querySelectorAll('img');
        return Array.from(images).map(img => ({
            src: img.src,
            alt: img.alt || '',
            width: img.width || null,
            height: img.height || null,
            hasAlt: !!img.alt
        })).slice(0, 20);
    }

    extractForms(doc) {
        const forms = doc.querySelectorAll('form');
        return Array.from(forms).map(form => {
            const inputs = form.querySelectorAll('input, textarea, select');
            return {
                action: form.action || '',
                method: form.method || 'get',
                inputCount: inputs.length,
                inputs: Array.from(inputs).map(input => ({
                    type: input.type || input.tagName.toLowerCase(),
                    name: input.name || '',
                    required: input.required || false,
                    hasLabel: !!form.querySelector(`label[for="${input.id}"]`)
                }))
            };
        });
    }

    extractKeywords(doc) {
        const text = doc.body.textContent.toLowerCase();
        const words = text.match(/\b\w{4,}\b/g) || [];
        const frequency = {};
        
        words.forEach(word => {
            if (!this.isStopWord(word)) {
                frequency[word] = (frequency[word] || 0) + 1;
            }
        });
        
        return Object.entries(frequency)
            .sort(([,a], [,b]) => b - a)
            .slice(0, 20)
            .map(([word, count]) => ({ word, count }));
    }

    isStopWord(word) {
        const stopWords = ['the', 'and', 'for', 'are', 'but', 'not', 'you', 'all', 'can', 'had', 'her', 'was', 'one', 'our', 'out', 'day', 'get', 'has', 'him', 'his', 'how', 'its', 'may', 'new', 'now', 'old', 'see', 'two', 'who', 'boy', 'did', 'man', 'men', 'put', 'say', 'she', 'too', 'use'];
        return stopWords.includes(word);
    }

    analyzeVisuals(doc) {
        const computedStyles = this.getComputedStyles(doc);
        
        return {
            colorScheme: this.extractColorScheme(computedStyles),
            typography: this.analyzeTypography(computedStyles),
            layout: this.analyzeLayout(doc),
            modernityScore: this.calculateModernityScore(computedStyles)
        };
    }

    getComputedStyles(doc) {
        // Since we can't access actual computed styles in our context,
        // we'll analyze inline styles and CSS classes
        const styles = {
            colors: new Set(),
            fonts: new Set(),
            layouts: []
        };

        // Extract style attributes
        const styledElements = doc.querySelectorAll('[style]');
        styledElements.forEach(el => {
            const style = el.getAttribute('style');
            this.parseInlineStyles(style, styles);
        });

        return styles;
    }

    parseInlineStyles(styleText, styles) {
        if (!styleText) return;
        
        const colorRegex = /#[a-fA-F0-9]{6}|#[a-fA-F0-9]{3}|rgb\([^)]+\)|rgba\([^)]+\)/g;
        const fontRegex = /font-family:\s*([^;]+)/g;
        
        const colors = styleText.match(colorRegex);
        if (colors) {
            colors.forEach(color => styles.colors.add(color));
        }
        
        const fonts = styleText.match(fontRegex);
        if (fonts) {
            fonts.forEach(font => styles.fonts.add(font.split(':')[1].trim()));
        }
    }

    extractColorScheme(styles) {
        const colors = Array.from(styles.colors);
        return {
            dominantColors: colors.slice(0, 8),
            colorCount: colors.length,
            hasConsistentScheme: colors.length <= 12
        };
    }

    analyzeTypography(styles) {
        const fonts = Array.from(styles.fonts);
        return {
            fontFamilies: fonts,
            fontCount: fonts.length,
            hasWebFonts: fonts.some(font => 
                !['Arial', 'Times', 'Helvetica', 'serif', 'sans-serif', 'monospace'].includes(font.toLowerCase())
            )
        };
    }

    analyzeLayout(doc) {
        const hasResponsiveViewport = doc.querySelector('meta[name="viewport"]');
        const hasFlexbox = doc.querySelector('[style*="flex"]') || doc.querySelector('[class*="flex"]');
        const hasGrid = doc.querySelector('[style*="grid"]') || doc.querySelector('[class*="grid"]');
        
        return {
            hasResponsiveViewport: !!hasResponsiveViewport,
            usesFlexbox: !!hasFlexbox,
            usesGrid: !!hasGrid,
            isResponsive: !!hasResponsiveViewport && (!!hasFlexbox || !!hasGrid)
        };
    }

    calculateModernityScore(styles) {
        let score = 0;
        
        // Modern CSS features
        if (styles.colors.size > 0 && styles.colors.size <= 8) score += 20;
        if (styles.fonts.size > 0 && styles.fonts.size <= 3) score += 20;
        
        return Math.min(score, 100);
    }

    auditAccessibility(doc) {
        const issues = [];
        
        // Check for alt text on images
        const imagesWithoutAlt = doc.querySelectorAll('img:not([alt])');
        if (imagesWithoutAlt.length > 0) {
            issues.push({
                type: 'critical',
                category: 'Images',
                message: `${imagesWithoutAlt.length} images missing alt text`,
                element: 'img'
            });
        }

        // Check for heading hierarchy
        const headings = doc.querySelectorAll('h1, h2, h3, h4, h5, h6');
        if (headings.length === 0) {
            issues.push({
                type: 'warning',
                category: 'Structure',
                message: 'No heading elements found',
                element: 'h1-h6'
            });
        }

        // Check for form labels
        const inputsWithoutLabels = doc.querySelectorAll('input:not([aria-label]):not([aria-labelledby])');
        const orphanInputs = Array.from(inputsWithoutLabels).filter(input => {
            return !doc.querySelector(`label[for="${input.id}"]`);
        });
        
        if (orphanInputs.length > 0) {
            issues.push({
                type: 'critical',
                category: 'Forms',
                message: `${orphanInputs.length} form inputs without labels`,
                element: 'input'
            });
        }

        // Check for semantic HTML
        const hasMain = doc.querySelector('main');
        if (!hasMain) {
            issues.push({
                type: 'warning',
                category: 'Structure',
                message: 'Missing main landmark element',
                element: 'main'
            });
        }

        return {
            issues,
            score: Math.max(0, 100 - (issues.length * 10)),
            criticalIssues: issues.filter(i => i.type === 'critical').length,
            warningIssues: issues.filter(i => i.type === 'warning').length
        };
    }

    async performSemanticAnalysis(content, url) {
        try {
            const prompt = `Analyze this landing page content and provide insights:
            
URL: ${url}
Title: ${content.title}
Main headings: ${content.headings.map(h => h.text).join(', ')}
Content preview: ${content.paragraphs.slice(0, 3).join(' ').substring(0, 500)}...

Please provide:
1. Primary purpose of this landing page
2. Target audience
3. Key message/value proposition
4. Industry/business type
5. Modernization recommendations

Respond in JSON format with these exact keys: purpose, audience, keyMessage, industry, recommendations (array)`;

            const completion = await websim.chat.completions.create({
                messages: [
                    {
                        role: "system",
                        content: "You are an expert web analyst. Analyze landing pages and provide structured insights. Always respond with valid JSON."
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
            console.error('Semantic analysis error:', error);
            return {
                purpose: 'Unable to determine',
                audience: 'Unable to determine',
                keyMessage: 'Unable to determine',
                industry: 'Unable to determine',
                recommendations: ['Enable semantic analysis for detailed insights']
            };
        }
    }

    getElementAttributes(element) {
        const attrs = {};
        for (let attr of element.attributes) {
            attrs[attr.name] = attr.value;
        }
        return attrs;
    }

    async analyzeComplete(url) {
        this.analysisResults = {
            url,
            timestamp: new Date().toISOString(),
            validation: null,
            structure: null,
            content: null,
            visuals: null,
            accessibility: null,
            semantic: null,
            performance: null
        };

        // URL Validation
        const validation = await this.validateUrl(url);
        this.analysisResults.validation = validation;
        
        if (!validation.valid) {
            throw new Error(validation.error);
        }

        // Fetch page content
        const fetchResult = await this.fetchPage(url);
        if (!fetchResult.success) {
            throw new Error(fetchResult.error);
        }

        const doc = this.parseHtml(fetchResult.html);

        // Perform all analyses
        this.analysisResults.structure = this.analyzeStructure(doc);
        this.analysisResults.content = this.extractContent(doc);
        this.analysisResults.visuals = this.analyzeVisuals(doc);
        this.analysisResults.accessibility = this.auditAccessibility(doc);
        this.analysisResults.semantic = await this.performSemanticAnalysis(this.analysisResults.content, url);

        // Basic performance metrics (simulated)
        this.analysisResults.performance = {
            domElements: doc.querySelectorAll('*').length,
            images: doc.querySelectorAll('img').length,
            scripts: doc.querySelectorAll('script').length,
            stylesheets: doc.querySelectorAll('link[rel="stylesheet"]').length,
            estimatedSize: Math.round(fetchResult.html.length / 1024) + ' KB'
        };

        return this.analysisResults;
    }
}

class CSVAnalyzer extends LandingPageAnalyzer {
    constructor() {
        super();
        this.csvData = null;
        this.analysisResults = {};
    }

    async analyzeCsvFile(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const csvContent = e.target.result;
                    const analysis = this.performComprehensiveCsvAnalysis(csvContent);
                    resolve(analysis);
                } catch (error) {
                    reject(error);
                }
            };
            reader.onerror = () => reject(new Error('Failed to read file'));
            reader.readAsText(file);
        });
    }

    performComprehensiveCsvAnalysis(csvContent) {
        const parsed = this.parseAdvancedCSV(csvContent);
        
        return {
            metadata: this.extractMetadata(parsed),
            schema: this.analyzeSchema(parsed),
            quality: this.assessDataQuality(parsed),
            patterns: this.identifyPatterns(parsed),
            correlations: this.calculateCorrelations(parsed),
            outliers: this.detectOutliers(parsed),
            recommendations: this.generateAdvancedRecommendations(parsed),
            insights: this.generateInsights(parsed)
        };
    }

    parseAdvancedCSV(csvContent) {
        const lines = csvContent.split('\n').filter(line => line.trim());
        if (lines.length < 2) throw new Error('CSV must have header and data rows');

        // Advanced header detection
        const headers = this.parseCSVRow(lines[0]);
        const data = [];
        const errors = [];

        for (let i = 1; i < lines.length; i++) {
            try {
                const values = this.parseCSVRow(lines[i]);
                if (values.length !== headers.length) {
                    errors.push({ row: i, issue: 'Column count mismatch' });
                    continue;
                }

                const row = {};
                headers.forEach((header, index) => {
                    row[header] = this.parseValue(values[index]);
                });
                data.push(row);
            } catch (error) {
                errors.push({ row: i, issue: error.message });
            }
        }

        return { headers, data, errors };
    }

    parseCSVRow(line) {
        const result = [];
        let current = '';
        let inQuotes = false;
        
        for (let i = 0; i < line.length; i++) {
            const char = line[i];
            
            if (char === '"') {
                inQuotes = !inQuotes;
            } else if (char === ',' && !inQuotes) {
                result.push(current.trim());
                current = '';
            } else {
                current += char;
            }
        }
        
        result.push(current.trim());
        return result;
    }

    parseValue(value) {
        if (!value || value === '') return null;
        
        // Remove quotes
        value = value.replace(/^"|"$/g, '');
        
        // Try number parsing
        if (!isNaN(value) && !isNaN(parseFloat(value))) {
            return parseFloat(value);
        }
        
        // Try date parsing
        const date = new Date(value);
        if (!isNaN(date.getTime()) && value.match(/\d{4}-\d{2}-\d{2}|\d{1,2}\/\d{1,2}\/\d{4}/)) {
            return date;
        }
        
        return value;
    }

    extractMetadata(parsed) {
        return {
            totalRows: parsed.data.length,
            totalColumns: parsed.headers.length,
            fileSize: JSON.stringify(parsed).length,
            errorRows: parsed.errors.length,
            completeness: this.calculateCompleteness(parsed),
            encoding: 'UTF-8', // Assuming UTF-8
            delimiter: ',',
            headers: parsed.headers
        };
    }

    analyzeSchema(parsed) {
        const schema = {};
        
        parsed.headers.forEach(header => {
            const values = parsed.data.map(row => row[header]).filter(v => v !== null);
            
            schema[header] = {
                dataType: this.inferDataType(values),
                nullable: parsed.data.some(row => row[header] === null),
                unique: new Set(values).size === values.length,
                cardinality: new Set(values).size,
                examples: [...new Set(values)].slice(0, 5),
                constraints: this.inferConstraints(values)
            };
        });
        
        return schema;
    }

    inferDataType(values) {
        if (values.length === 0) return 'unknown';
        
        const types = {
            number: 0,
            date: 0,
            boolean: 0,
            string: 0
        };
        
        values.forEach(value => {
            if (typeof value === 'number') types.number++;
            else if (value instanceof Date) types.date++;
            else if (typeof value === 'boolean') types.boolean++;
            else types.string++;
        });
        
        const total = values.length;
        if (types.number / total > 0.8) return 'numeric';
        if (types.date / total > 0.8) return 'datetime';
        if (types.boolean / total > 0.8) return 'boolean';
        return 'text';
    }

    inferConstraints(values) {
        const constraints = {};
        
        if (values.every(v => typeof v === 'number')) {
            constraints.min = Math.min(...values);
            constraints.max = Math.max(...values);
            constraints.mean = values.reduce((a, b) => a + b, 0) / values.length;
        }
        
        if (values.every(v => typeof v === 'string')) {
            constraints.minLength = Math.min(...values.map(v => v.length));
            constraints.maxLength = Math.max(...values.map(v => v.length));
            constraints.pattern = this.inferPattern(values);
        }
        
        return constraints;
    }

    inferPattern(values) {
        // Simple pattern detection for common formats
        const patterns = {
            email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
            phone: /^\+?[\d\s\-\(\)]+$/,
            url: /^https?:\/\/.+/,
            uuid: /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
        };
        
        for (const [name, regex] of Object.entries(patterns)) {
            if (values.every(v => regex.test(v))) {
                return name;
            }
        }
        
        return 'custom';
    }

    assessDataQuality(parsed) {
        const quality = {
            completeness: this.calculateCompleteness(parsed),
            consistency: this.calculateConsistency(parsed),
            validity: this.calculateValidity(parsed),
            uniqueness: this.calculateUniqueness(parsed),
            issues: []
        };
        
        // Identify specific quality issues
        parsed.headers.forEach(header => {
            const values = parsed.data.map(row => row[header]);
            const nullCount = values.filter(v => v === null).length;
            
            if (nullCount / values.length > 0.1) {
                quality.issues.push({
                    type: 'completeness',
                    column: header,
                    severity: 'medium',
                    message: `${Math.round(nullCount / values.length * 100)}% missing values`
                });
            }
        });
        
        return quality;
    }

    calculateCompleteness(parsed) {
        const totalCells = parsed.data.length * parsed.headers.length;
        const filledCells = parsed.data.reduce((sum, row) => {
            return sum + parsed.headers.filter(header => row[header] !== null).length;
        }, 0);
        
        return (filledCells / totalCells) * 100;
    }

    calculateConsistency(parsed) {
        let consistencyScore = 100;
        
        parsed.headers.forEach(header => {
            const values = parsed.data.map(row => row[header]).filter(v => v !== null);
            const types = new Set(values.map(v => typeof v));
            
            if (types.size > 1) {
                consistencyScore -= 10; // Penalty for mixed types
            }
        });
        
        return Math.max(0, consistencyScore);
    }

    calculateValidity(parsed) {
        // This is a simplified validity check
        return 95; // Placeholder - would need domain-specific validation rules
    }

    calculateUniqueness(parsed) {
        const uniquenessScores = parsed.headers.map(header => {
            const values = parsed.data.map(row => row[header]).filter(v => v !== null);
            return new Set(values).size / values.length;
        });
        
        return (uniquenessScores.reduce((a, b) => a + b, 0) / uniquenessScores.length) * 100;
    }

    identifyPatterns(parsed) {
        return {
            trends: this.detectTrends(parsed),
            seasonality: this.detectSeasonality(parsed),
            anomalies: this.detectAnomalies(parsed),
            distributions: this.analyzeDistributions(parsed)
        };
    }

    detectTrends(parsed) {
        // Simple trend detection for numeric columns
        const trends = {};
        
        parsed.headers.forEach(header => {
            const values = parsed.data.map(row => row[header]).filter(v => typeof v === 'number');
            if (values.length < 3) return;
            
            const trend = this.calculateTrend(values);
            if (Math.abs(trend.slope) > 0.1) {
                trends[header] = {
                    direction: trend.slope > 0 ? 'increasing' : 'decreasing',
                    strength: Math.abs(trend.slope),
                    confidence: trend.r2
                };
            }
        });
        
        return trends;
    }

    calculateTrend(values) {
        const n = values.length;
        const sumX = n * (n + 1) / 2;
        const sumY = values.reduce((a, b) => a + b, 0);
        const sumXY = values.reduce((sum, y, i) => sum + (i + 1) * y, 0);
        const sumX2 = n * (n + 1) * (2 * n + 1) / 6;
        
        const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
        const intercept = (sumY - slope * sumX) / n;
        
        // Calculate R-squared
        const yMean = sumY / n;
        const ssRes = values.reduce((sum, y, i) => {
            const predicted = slope * (i + 1) + intercept;
            return sum + Math.pow(y - predicted, 2);
        }, 0);
        const ssTot = values.reduce((sum, y) => sum + Math.pow(y - yMean, 2), 0);
        const r2 = 1 - (ssRes / ssTot);
        
        return { slope, intercept, r2 };
    }

    detectSeasonality(parsed) {
        // Placeholder for seasonality detection
        return {};
    }

    detectAnomalies(parsed) {
        const anomalies = {};
        
        parsed.headers.forEach(header => {
            const values = parsed.data.map(row => row[header]).filter(v => typeof v === 'number');
            if (values.length < 5) return;
            
            const outliers = this.detectOutliersIQR(values);
            if (outliers.length > 0) {
                anomalies[header] = outliers;
            }
        });
        
        return anomalies;
    }

    detectOutliersIQR(values) {
        const sorted = [...values].sort((a, b) => a - b);
        const q1 = sorted[Math.floor(sorted.length * 0.25)];
        const q3 = sorted[Math.floor(sorted.length * 0.75)];
        const iqr = q3 - q1;
        const lowerBound = q1 - 1.5 * iqr;
        const upperBound = q3 + 1.5 * iqr;
        
        return values.filter(v => v < lowerBound || v > upperBound);
    }

    analyzeDistributions(parsed) {
        const distributions = {};
        
        parsed.headers.forEach(header => {
            const values = parsed.data.map(row => row[header]).filter(v => typeof v === 'number');
            if (values.length < 10) return;
            
            distributions[header] = {
                mean: values.reduce((a, b) => a + b, 0) / values.length,
                median: this.calculateMedian(values),
                mode: this.calculateMode(values),
                standardDeviation: this.calculateStandardDeviation(values),
                skewness: this.calculateSkewness(values)
            };
        });
        
        return distributions;
    }

    calculateMedian(values) {
        const sorted = [...values].sort((a, b) => a - b);
        const mid = Math.floor(sorted.length / 2);
        return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
    }

    calculateMode(values) {
        const frequency = {};
        values.forEach(value => frequency[value] = (frequency[value] || 0) + 1);
        const maxFreq = Math.max(...Object.values(frequency));
        return Object.keys(frequency).find(key => frequency[key] === maxFreq);
    }

    calculateStandardDeviation(values) {
        const mean = values.reduce((a, b) => a + b, 0) / values.length;
        const variance = values.reduce((sum, value) => sum + Math.pow(value - mean, 2), 0) / values.length;
        return Math.sqrt(variance);
    }

    calculateSkewness(values) {
        const mean = values.reduce((a, b) => a + b, 0) / values.length;
        const std = this.calculateStandardDeviation(values);
        const skewness = values.reduce((sum, value) => sum + Math.pow((value - mean) / std, 3), 0) / values.length;
        return skewness;
    }

    calculateCorrelations(parsed) {
        const numericColumns = parsed.headers.filter(header => {
            const values = parsed.data.map(row => row[header]);
            return values.every(v => v === null || typeof v === 'number');
        });
        
        const correlations = {};
        
        for (let i = 0; i < numericColumns.length; i++) {
            for (let j = i + 1; j < numericColumns.length; j++) {
                const col1 = numericColumns[i];
                const col2 = numericColumns[j];
                
                const correlation = this.calculatePearsonCorrelation(
                    parsed.data.map(row => row[col1]).filter(v => v !== null),
                    parsed.data.map(row => row[col2]).filter(v => v !== null)
                );
                
                if (Math.abs(correlation) > 0.3) { // Only show meaningful correlations
                    correlations[`${col1}_${col2}`] = {
                        column1: col1,
                        column2: col2,
                        correlation: correlation,
                        strength: this.interpretCorrelation(correlation)
                    };
                }
            }
        }
        
        return correlations;
    }

    calculatePearsonCorrelation(x, y) {
        const n = Math.min(x.length, y.length);
        if (n < 2) return 0;
        
        const sumX = x.slice(0, n).reduce((a, b) => a + b, 0);
        const sumY = y.slice(0, n).reduce((a, b) => a + b, 0);
        const sumXY = x.slice(0, n).reduce((sum, xi, i) => sum + xi * y[i], 0);
        const sumX2 = x.slice(0, n).reduce((sum, xi) => sum + xi * xi, 0);
        const sumY2 = y.slice(0, n).reduce((sum, yi) => sum + yi * yi, 0);
        
        const numerator = n * sumXY - sumX * sumY;
        const denominator = Math.sqrt((n * sumX2 - sumX * sumX) * (n * sumY2 - sumY * sumY));
        
        return denominator === 0 ? 0 : numerator / denominator;
    }

    interpretCorrelation(r) {
        const abs = Math.abs(r);
        if (abs >= 0.7) return 'strong';
        if (abs >= 0.3) return 'moderate';
        return 'weak';
    }

    detectOutliers(parsed) {
        const outliers = {};
        
        parsed.headers.forEach(header => {
            const values = parsed.data.map((row, index) => ({ value: row[header], index }))
                .filter(item => typeof item.value === 'number');
            
            if (values.length < 5) return;
            
            const outlierIndices = this.detectOutliersZScore(values.map(item => item.value), 2);
            if (outlierIndices.length > 0) {
                outliers[header] = outlierIndices.map(index => ({
                    rowIndex: values[index].index,
                    value: values[index].value,
                    zScore: this.calculateZScore(values.map(item => item.value), values[index].value)
                }));
            }
        });
        
        return outliers;
    }

    detectOutliersZScore(values, threshold = 2) {
        const mean = values.reduce((a, b) => a + b, 0) / values.length;
        const std = this.calculateStandardDeviation(values);
        
        return values.map((value, index) => ({ value, index, zScore: Math.abs((value - mean) / std) }))
            .filter(item => item.zScore > threshold)
            .map(item => item.index);
    }

    calculateZScore(values, value) {
        const mean = values.reduce((a, b) => a + b, 0) / values.length;
        const std = this.calculateStandardDeviation(values);
        return (value - mean) / std;
    }

    generateAdvancedRecommendations(parsed) {
        const recommendations = [];
        const analysis = this.assessDataQuality(parsed);
        
        if (analysis.completeness < 90) {
            recommendations.push({
                type: 'data-quality',
                priority: 'high',
                title: 'Address Missing Data',
                description: 'Consider data imputation or removal of incomplete records',
                action: 'Clean missing values before analysis'
            });
        }
        
        const numericColumns = parsed.headers.filter(header => {
            const values = parsed.data.map(row => row[header]);
            return values.some(v => typeof v === 'number');
        });
        
        if (numericColumns.length > 1) {
            recommendations.push({
                type: 'visualization',
                priority: 'medium',
                title: 'Multi-variate Analysis',
                description: 'Your data has multiple numeric columns suitable for correlation analysis',
                action: 'Create scatter plots and correlation matrices'
            });
        }
        
        const dateColumns = parsed.headers.filter(header => {
            const values = parsed.data.map(row => row[header]);
            return values.some(v => v instanceof Date);
        });
        
        if (dateColumns.length > 0 && numericColumns.length > 0) {
            recommendations.push({
                type: 'visualization',
                priority: 'high',
                title: 'Time Series Analysis',
                description: 'Your data contains temporal information suitable for trend analysis',
                action: 'Create time series charts to identify patterns'
            });
        }
        
        return recommendations;
    }

    generateInsights(parsed) {
        const insights = [];
        const distributions = this.analyzeDistributions(parsed);
        const correlations = this.calculateCorrelations(parsed);
        
        // Distribution insights
        Object.entries(distributions).forEach(([column, dist]) => {
            if (Math.abs(dist.skewness) > 1) {
                insights.push({
                    type: 'distribution',
                    column,
                    insight: `${column} shows ${dist.skewness > 0 ? 'positive' : 'negative'} skewness`,
                    recommendation: 'Consider data transformation for better visualization'
                });
            }
        });
        
        // Correlation insights
        Object.values(correlations).forEach(corr => {
            if (corr.strength === 'strong') {
                insights.push({
                    type: 'correlation',
                    columns: [corr.column1, corr.column2],
                    insight: `Strong ${corr.correlation > 0 ? 'positive' : 'negative'} correlation found`,
                    recommendation: 'Investigate causal relationship between these variables'
                });
            }
        });
        
        return insights;
    }
}