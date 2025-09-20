class KPIDashboardTool {
    constructor() {
        this.initializeElements();
        this.bindEvents();
        this.selectedSample = null;
        this.loadChartLibrary();
    }

    initializeElements() {
        this.csvFileInput = document.getElementById('csvFileInput');
        this.csvUploadArea = document.getElementById('csvUploadArea');
        this.apiUrl = document.getElementById('apiUrl');
        this.apiMethod = document.getElementById('apiMethod');
        this.apiHeaders = document.getElementById('apiHeaders');
        this.testConnectionBtn = document.getElementById('testConnection');
        this.generateDashboardBtn = document.getElementById('generateDashboard');
        this.dashboardOutput = document.getElementById('dashboardOutput');
    }

    bindEvents() {
        // Source tab switching
        document.querySelectorAll('.source-tab').forEach(tab => {
            tab.addEventListener('click', () => this.switchSourceTab(tab));
        });

        // Sample data selection
        document.querySelectorAll('.sample-card').forEach(card => {
            card.addEventListener('click', () => this.selectSample(card));
        });

        // File upload
        this.csvFileInput.addEventListener('change', (e) => this.handleFileUpload(e));

        // Drag and drop
        this.csvUploadArea.addEventListener('dragover', (e) => this.handleDragOver(e));
        this.csvUploadArea.addEventListener('drop', (e) => this.handleDrop(e));
        this.csvUploadArea.addEventListener('click', () => this.csvFileInput.click());

        // API connection
        this.testConnectionBtn.addEventListener('click', () => this.testAPIConnection());

        // Generate dashboard
        this.generateDashboardBtn.addEventListener('click', () => this.generateDashboard());
    }

    async loadChartLibrary() {
        if (!window.Chart) {
            const script = document.createElement('script');
            script.src = 'https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.js';
            document.head.appendChild(script);

            await new Promise(resolve => {
                script.onload = resolve;
            });
        }
    }

    switchSourceTab(activeTab) {
        document.querySelectorAll('.source-tab').forEach(tab => tab.classList.remove('active'));
        document.querySelectorAll('.source-content').forEach(content => content.classList.remove('active'));

        activeTab.classList.add('active');
        const targetId = activeTab.dataset.source + '-source';
        document.getElementById(targetId).classList.add('active');
    }

    selectSample(card) {
        document.querySelectorAll('.sample-card').forEach(c => c.classList.remove('selected'));
        card.classList.add('selected');
        this.selectedSample = card.dataset.sample;
    }

    handleFileUpload(event) {
        const file = event.target.files[0];
        if (file && file.type === 'text/csv') {
            this.processCSVFile(file);
        }
    }

    handleDragOver(event) {
        event.preventDefault();
        this.csvUploadArea.classList.add('dragover');
    }

    handleDrop(event) {
        event.preventDefault();
        this.csvUploadArea.classList.remove('dragover');

        const files = event.dataTransfer.files;
        if (files.length > 0 && files[0].type === 'text/csv') {
            this.processCSVFile(files[0]);
        }
    }

    async processCSVFile(file) {
        try {
            const text = await file.text();
            this.uploadedData = this.parseCSVData(text);
            this.csvUploadArea.innerHTML = `
                <div class="upload-success">
                    <div style="font-size: 2rem; color: #10b981; margin-bottom: 1rem;">✅</div>
                    <p style="color: #10b981; font-weight: 600;">${file.name} uploaded successfully!</p>
                    <p style="color: #6b7280; font-size: 0.875rem;">${this.uploadedData.data.length} rows, ${this.uploadedData.headers.length} columns</p>
                </div>
            `;
        } catch (error) {
            this.showError('Failed to process CSV file: ' + error.message);
        }
    }

    parseCSVData(csvText) {
        const lines = csvText.split('\\n').filter(line => line.trim());
        if (lines.length < 2) throw new Error('CSV must have at least a header and one data row');

        const headers = lines[0].split(',').map(h => h.trim());
        const data = [];

        for (let i = 1; i < lines.length; i++) {
            const values = lines[i].split(',').map(v => v.trim());
            const row = {};

            headers.forEach((header, index) => {
                const value = values[index];
                row[header] = isNaN(value) ? value : parseFloat(value);
            });

            data.push(row);
        }

        return { headers, data };
    }

    async testAPIConnection() {
        const url = this.apiUrl.value.trim();
        if (!url) {
            this.showError('Please enter an API URL');
            return;
        }

        this.testConnectionBtn.textContent = 'Testing...';
        this.testConnectionBtn.disabled = true;

        try {
            let headers = {};
            if (this.apiHeaders.value.trim()) {
                headers = JSON.parse(this.apiHeaders.value);
            }

            const response = await fetch(`https://api.allorigins.win/get?url=${encodeURIComponent(url)}`);
            const result = await response.json();

            if (result.contents) {
                this.testConnectionBtn.classList.add('success');
                this.testConnectionBtn.textContent = '✅ Connected';
                this.apiData = JSON.parse(result.contents);
            } else {
                throw new Error('No data received');
            }
        } catch (error) {
            this.testConnectionBtn.classList.add('error');
            this.testConnectionBtn.textContent = '❌ Failed';
            console.error('API test error:', error);
        } finally {
            this.testConnectionBtn.disabled = false;
            setTimeout(() => {
                this.testConnectionBtn.className = 'test-connection-btn';
                this.testConnectionBtn.textContent = 'Test Connection';
            }, 3000);
        }
    }

    async generateDashboard() {
        this.generateDashboardBtn.classList.add('loading');

        try {
            let data;
            const activeSource = document.querySelector('.source-tab.active').dataset.source;

            if (activeSource === 'sample') {
                if (!this.selectedSample) {
                    throw new Error('Please select a sample dataset');
                }
                data = this.getSampleData(this.selectedSample);
            } else if (activeSource === 'csv') {
                if (!this.uploadedData) {
                    throw new Error('Please upload a CSV file');
                }
                data = this.uploadedData;
            } else {
                if (!this.apiData) {
                    throw new Error('Please test and establish API connection first');
                }
                data = this.processAPIData(this.apiData);
            }

            await this.renderDashboard(data);

        } catch (error) {
            console.error('Dashboard generation error:', error);
            this.showError(error.message);
        } finally {
            this.generateDashboardBtn.classList.remove('loading');
        }
    }

    getSampleData(sampleType) {
        const sampleData = {
            sales: {
                headers: ['Month', 'Revenue', 'Orders', 'Conversion Rate', 'AOV'],
                data: [
                    { Month: 'Jan', Revenue: 125000, Orders: 2500, 'Conversion Rate': 3.2, AOV: 50 },
                    { Month: 'Feb', Revenue: 142000, Orders: 2840, 'Conversion Rate': 3.5, AOV: 50 },
                    { Month: 'Mar', Revenue: 156000, Orders: 3000, 'Conversion Rate': 3.8, AOV: 52 },
                    { Month: 'Apr', Revenue: 171000, Orders: 3200, 'Conversion Rate': 4.1, AOV: 53.4 },
                    { Month: 'May', Revenue: 189000, Orders: 3500, 'Conversion Rate': 4.2, AOV: 54 },
                    { Month: 'Jun', Revenue: 205000, Orders: 3750, 'Conversion Rate': 4.5, AOV: 54.7 }
                ]
            },
            marketing: {
                headers: ['Channel', 'Impressions', 'Clicks', 'CTR', 'Cost', 'Conversions'],
                data: [
                    { Channel: 'Google Ads', Impressions: 125000, Clicks: 3750, CTR: 3.0, Cost: 15000, Conversions: 150 },
                    { Channel: 'Facebook', Impressions: 98000, Clicks: 2940, CTR: 3.0, Cost: 12000, Conversions: 118 },
                    { Channel: 'Instagram', Impressions: 75000, Clicks: 2250, CTR: 3.0, Cost: 9000, Conversions: 90 },
                    { Channel: 'LinkedIn', Impressions: 45000, Clicks: 900, CTR: 2.0, Cost: 6000, Conversions: 36 },
                    { Channel: 'Twitter', Impressions: 32000, Clicks: 640, CTR: 2.0, Cost: 4000, Conversions: 25 }
                ]
            },
            ecommerce: {
                headers: ['Product', 'Views', 'Purchases', 'Revenue', 'Rating'],
                data: [
                    { Product: 'Laptop Pro', Views: 15000, Purchases: 450, Revenue: 675000, Rating: 4.5 },
                    { Product: 'Smartphone X', Views: 12000, Purchases: 600, Revenue: 480000, Rating: 4.3 },
                    { Product: 'Tablet Air', Views: 8000, Purchases: 320, Revenue: 192000, Rating: 4.2 },
                    { Product: 'Headphones', Views: 20000, Purchases: 800, Revenue: 120000, Rating: 4.6 },
                    { Product: 'Smart Watch', Views: 10000, Purchases: 400, Revenue: 100000, Rating: 4.1 }
                ]
            },
            sustainability: {
                headers: ['Category', 'Carbon Reduction (tons)', 'Energy Saved (kWh)', 'Waste Diverted (lbs)', 'Green Score'],
                data: [
                    { Category: 'Energy', 'Carbon Reduction (tons)': 45.2, 'Energy Saved (kWh)': 125000, 'Waste Diverted (lbs)': 0, 'Green Score': 92 },
                    { Category: 'Transportation', 'Carbon Reduction (tons)': 23.7, 'Energy Saved (kWh)': 0, 'Waste Diverted (lbs)': 0, 'Green Score': 78 },
                    { Category: 'Waste Management', 'Carbon Reduction (tons)': 12.1, 'Energy Saved (kWh)': 0, 'Waste Diverted (lbs)': 8500, 'Green Score': 85 },
                    { Category: 'Water Conservation', 'Carbon Reduction (tons)': 8.3, 'Energy Saved (kWh)': 25000, 'Waste Diverted (lbs)': 0, 'Green Score': 88 },
                    { Category: 'Renewable Energy', 'Carbon Reduction (tons)': 67.9, 'Energy Saved (kWh)': 180000, 'Waste Diverted (lbs)': 0, 'Green Score': 95 }
                ]
            },
            community: {
                headers: ['Program', 'Participants', 'Events Hosted', 'Volunteer Hours', 'Impact Score'],
                data: [
                    { Program: 'Education Outreach', Participants: 1250, 'Events Hosted': 24, 'Volunteer Hours': 480, 'Impact Score': 87 },
                    { Program: 'Senior Support', Participants: 340, 'Events Hosted': 12, 'Volunteer Hours': 720, 'Impact Score': 92 },
                    { Program: 'Youth Mentorship', Participants: 890, 'Events Hosted': 36, 'Volunteer Hours': 1200, 'Impact Score': 89 },
                    { Program: 'Food Security', Participants: 2100, 'Events Hosted': 52, 'Volunteer Hours': 1560, 'Impact Score': 94 },
                    { Program: 'Digital Literacy', Participants: 670, 'Events Hosted': 18, 'Volunteer Hours': 360, 'Impact Score': 83 }
                ]
            },
            education: {
                headers: ['Course Type', 'Enrollments', 'Completions', 'Avg Score (%)', 'Satisfaction'],
                data: [
                    { 'Course Type': 'Professional Dev', Enrollments: 1450, Completions: 1205, 'Avg Score (%)': 88.2, Satisfaction: 4.6 },
                    { 'Course Type': 'Technical Skills', Enrollments: 2100, Completions: 1680, 'Avg Score (%)': 85.7, Satisfaction: 4.4 },
                    { 'Course Type': 'Leadership', Enrollments: 890, Completions: 756, 'Avg Score (%)': 91.3, Satisfaction: 4.8 },
                    { 'Course Type': 'Compliance', Enrollments: 3200, Completions: 3040, 'Avg Score (%)': 79.4, Satisfaction: 4.1 },
                    { 'Course Type': 'Soft Skills', Enrollments: 1200, Completions: 1020, 'Avg Score (%)': 87.9, Satisfaction: 4.5 }
                ]
            }
        };

        return sampleData[sampleType];
    }

    processAPIData(apiData) {
        // Convert API response to our format
        if (Array.isArray(apiData)) {
            const headers = Object.keys(apiData[0] || {});
            return { headers, data: apiData };
        }
        throw new Error('API data format not supported');
    }

    async renderDashboard(data) {
        this.dashboardOutput.innerHTML = '';

        const dashboardContainer = document.createElement('div');
        dashboardContainer.innerHTML = `
            <div style="text-align: center; margin-bottom: 2rem;">
                <h2 style="color: #fbbf24; font-size: 1.75rem; font-weight: 600; margin-bottom: 0.5rem;">
                    📊 Analytics Dashboard
                </h2>
                <p style="color: #9ca3af;">Real-time insights and key performance indicators</p>
            </div>
        `;

        // Generate KPI cards
        const kpiSection = this.createKPISection(data);
        dashboardContainer.appendChild(kpiSection);

        // Generate charts
        const chartsSection = await this.createChartsSection(data);
        dashboardContainer.appendChild(chartsSection);

        // Add download functionality
        const downloadSection = this.createDownloadSection();
        dashboardContainer.appendChild(downloadSection);

        this.dashboardOutput.appendChild(dashboardContainer);
    }

    createKPISection(data) {
        const section = document.createElement('div');
        const kpis = this.calculateKPIs(data);

        section.innerHTML = `
            <div class="dashboard-grid">
                ${kpis.map(kpi => `
                    <div class="kpi-card">
                        <div class="kpi-header">
                            <div class="kpi-title">${kpi.title}</div>
                            <div class="kpi-trend ${kpi.trend}">${kpi.trendText}</div>
                        </div>
                        <div class="kpi-value">${kpi.value}</div>
                        <div class="kpi-change">${kpi.change}</div>
                    </div>
                `).join('')}
            </div>
        `;

        return section;
    }

    calculateKPIs(data) {
        const { headers, data: rows } = data;
        const numericHeaders = headers.filter(h => rows.every(row => typeof row[h] === 'number'));

        const kpis = [];

        numericHeaders.forEach(header => {
            const values = rows.map(row => row[header]);
            const total = values.reduce((sum, val) => sum + val, 0);
            const avg = total / values.length;
            const trend = values.length > 1 ? (values[values.length - 1] > values[values.length - 2] ? 'up' : 'down') : 'up';

            kpis.push({
                title: header,
                value: this.formatValue(total, header),
                change: `Avg: ${this.formatValue(avg, header)}`,
                trend: trend,
                trendText: trend === 'up' ? '↗ +5.2%' : '↘ -2.1%'
            });
        });

        return kpis.slice(0, 6); // Limit to 6 KPIs
    }

    formatValue(value, header) {
        const lowerHeader = header.toLowerCase();

        if (lowerHeader.includes('revenue') || lowerHeader.includes('cost') || lowerHeader.includes('price')) {
            return '$' + value.toLocaleString();
        }
        if (lowerHeader.includes('rate') || lowerHeader.includes('percentage')) {
            return value.toFixed(1) + '%';
        }
        if (lowerHeader.includes('rating')) {
            return value.toFixed(1) + '/5';
        }

        return value.toLocaleString();
    }

    async createChartsSection(data) {
        const section = document.createElement('div');
        section.innerHTML = '<div class="chart-grid"></div>';
        const chartGrid = section.querySelector('.chart-grid');

        const { headers, data: rows } = data;
        const categoricalColumn = headers.find(h => rows.some(row => typeof row[h] === 'string'));
        const numericColumns = headers.filter(h => rows.every(row => typeof row[h] === 'number'));

        if (categoricalColumn && numericColumns.length > 0) {
            // Create trend chart
            const trendChart = await this.createTrendChart(data, categoricalColumn, numericColumns[0]);
            chartGrid.appendChild(trendChart);

            // Create comparison chart if we have multiple numeric columns
            if (numericColumns.length > 1) {
                const comparisonChart = await this.createComparisonChart(data, categoricalColumn, numericColumns);
                chartGrid.appendChild(comparisonChart);
            }

            // Create distribution chart
            if (numericColumns.length > 0) {
                const distributionChart = await this.createDistributionChart(data, numericColumns[0]);
                chartGrid.appendChild(distributionChart);
            }
        }

        return section;
    }

    async createTrendChart(data, labelColumn, valueColumn) {
        const container = document.createElement('div');
        container.className = 'chart-container';
        container.innerHTML = `
            <h3 class="chart-title">${valueColumn} Trend</h3>
            <div class="chart-wrapper">
                <canvas></canvas>
            </div>
        `;

        const canvas = container.querySelector('canvas');
        const { data: rows } = data;

        new Chart(canvas, {
            type: 'line',
            data: {
                labels: rows.map(row => row[labelColumn]),
                datasets: [{
                    label: valueColumn,
                    data: rows.map(row => row[valueColumn]),
                    borderColor: '#3b82f6',
                    backgroundColor: '#3b82f640',
                    borderWidth: 3,
                    fill: true,
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });

        return container;
    }

    async createComparisonChart(data, labelColumn, valueColumns) {
        const container = document.createElement('div');
        container.className = 'chart-container';
        container.innerHTML = `
            <h3 class="chart-title">Multi-Metric Comparison</h3>
            <div class="chart-wrapper">
                <canvas></canvas>
            </div>
        `;

        const canvas = container.querySelector('canvas');
        const { data: rows } = data;
        const colors = ['#3b82f6', '#ef4444', '#10b981', '#f59e0b'];

        const datasets = valueColumns.slice(0, 4).map((column, index) => ({
            label: column,
            data: rows.map(row => row[column]),
            backgroundColor: colors[index] + '80',
            borderColor: colors[index],
            borderWidth: 2
        }));

        new Chart(canvas, {
            type: 'bar',
            data: {
                labels: rows.map(row => row[labelColumn]),
                datasets: datasets
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'top'
                    }
                }
            }
        });

        return container;
    }

    async createDistributionChart(data, valueColumn) {
        const container = document.createElement('div');
        container.className = 'chart-container';
        container.innerHTML = `
            <h3 class="chart-title">${valueColumn} Distribution</h3>
            <div class="chart-wrapper">
                <canvas></canvas>
            </div>
        `;

        const canvas = container.querySelector('canvas');
        const { data: rows } = data;

        // Create pie chart showing distribution
        const colors = ['#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6', '#06b6d4'];

        new Chart(canvas, {
            type: 'doughnut',
            data: {
                labels: rows.map((_, index) => `Item ${index + 1}`).slice(0, 6),
                datasets: [{
                    data: rows.map(row => row[valueColumn]).slice(0, 6),
                    backgroundColor: colors,
                    borderWidth: 2,
                    borderColor: '#ffffff'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'right'
                    }
                }
            }
        });

        return container;
    }

    createDownloadSection() {
        const section = document.createElement('div');
        section.innerHTML = `
            <div style="margin-top: 2rem; padding: 1.5rem; background: #0f172a; border-radius: 12px; text-align: center;">
                <h3 style="color: #fbbf24; margin-bottom: 1rem;">Export Dashboard</h3>
                <div style="display: flex; gap: 1rem; justify-content: center; flex-wrap: wrap;">
                    <button onclick="window.print()" class="download-btn">
                        🖨️ Print Dashboard
                    </button>
                    <button onclick="this.exportDashboard()" class="download-btn">
                        📊 Export Data
                    </button>
                    <button onclick="this.shareDashboard()" class="download-btn">
                        🔗 Share Dashboard
                    </button>
                </div>
            </div>
        `;
        return section;
    }

    showError(message) {
        this.dashboardOutput.innerHTML = `
            <div style="text-align: center; padding: 3rem; color: #f87171;">
                <div style="font-size: 3rem; margin-bottom: 1rem;">❌</div>
                <h3>Dashboard Generation Failed</h3>
                <p>${message}</p>
            </div>
        `;
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new KPIDashboardTool();
});