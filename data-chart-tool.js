class DataChartTool {
    constructor() {
        this.initializeElements();
        this.bindEvents();
        this.loadChartLibrary();
    }

    initializeElements() {
        this.csvData = document.getElementById('csvData');
        this.sheetsUrl = document.getElementById('sheetsUrl');
        this.chartType = document.getElementById('chartType');
        this.generateChartBtn = document.getElementById('generateChart');
        this.chartOutput = document.getElementById('chartOutput');
    }

    bindEvents() {
        // Input tab switching
        document.querySelectorAll('.input-tab').forEach(tab => {
            tab.addEventListener('click', () => this.switchInputTab(tab));
        });

        // Generate chart button
        this.generateChartBtn.addEventListener('click', () => this.generateChart());

        // CSV upload button
        const csvUploadBtn = document.getElementById('csvUpload');
        if (csvUploadBtn) {
            csvUploadBtn.addEventListener('change', (e) => this.handleCsvUpload(e));
        }

        // API connection button
        const apiConnectBtn = document.getElementById('apiConnect');
        if (apiConnectBtn) {
            apiConnectBtn.addEventListener('click', () => this.showApiExamples());
        }

        // Sample data insertion
        this.csvData.addEventListener('focus', () => {
            if (!this.csvData.value.trim()) {
                this.insertSampleData();
            }
        });
    }

    handleCsvUpload(event) {
        const file = event.target.files[0];
        if (!file) return;

        if (file.type !== 'text/csv' && !file.name.endsWith('.csv')) {
            this.showError('Please select a valid CSV file');
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            const csvContent = e.target.result;
            this.csvData.value = csvContent;
            
            // Automatically analyze the CSV
            this.analyzeCsv(csvContent);
            
            // Show success message
            this.showSuccess(`CSV file "${file.name}" loaded successfully!`);
        };
        reader.onerror = () => {
            this.showError('Error reading CSV file');
        };
        reader.readAsText(file);
    }

    analyzeCsv(csvContent) {
        try {
            const parsed = this.parseCSVData(csvContent);
            const analysis = this.performCsvAnalysis(parsed);
            this.displayCsvAnalysis(analysis);
        } catch (error) {
            console.error('CSV analysis error:', error);
        }
    }

    performCsvAnalysis(parsedData) {
        const { headers, data } = parsedData;
        
        const analysis = {
            rowCount: data.length,
            columnCount: headers.length,
            columns: [],
            dataQuality: {
                completeness: 0,
                consistency: 0,
                validity: 0
            },
            recommendations: []
        };

        // Analyze each column
        headers.forEach(header => {
            const values = data.map(row => row[header]);
            const nonEmptyValues = values.filter(v => v !== null && v !== undefined && v !== '');
            
            const columnInfo = {
                name: header,
                type: this.detectDataType(values),
                completeness: (nonEmptyValues.length / values.length) * 100,
                uniqueValues: new Set(nonEmptyValues).size,
                sampleValues: [...new Set(nonEmptyValues)].slice(0, 5),
                statistics: this.calculateStatistics(values)
            };

            analysis.columns.push(columnInfo);
        });

        // Calculate overall data quality
        analysis.dataQuality.completeness = analysis.columns.reduce((sum, col) => 
            sum + col.completeness, 0) / analysis.columns.length;

        // Generate recommendations
        analysis.recommendations = this.generateCsvRecommendations(analysis);

        return analysis;
    }

    detectDataType(values) {
        const nonEmptyValues = values.filter(v => v !== null && v !== undefined && v !== '');
        if (nonEmptyValues.length === 0) return 'empty';

        const numericCount = nonEmptyValues.filter(v => !isNaN(parseFloat(v)) && isFinite(v)).length;
        const dateCount = nonEmptyValues.filter(v => !isNaN(Date.parse(v))).length;

        if (numericCount / nonEmptyValues.length > 0.8) return 'numeric';
        if (dateCount / nonEmptyValues.length > 0.8) return 'date';
        return 'text';
    }

    calculateStatistics(values) {
        const numericValues = values.filter(v => !isNaN(parseFloat(v)) && isFinite(v)).map(v => parseFloat(v));
        
        if (numericValues.length === 0) {
            return { type: 'non-numeric', count: values.length };
        }

        const sorted = numericValues.sort((a, b) => a - b);
        const sum = numericValues.reduce((a, b) => a + b, 0);
        const mean = sum / numericValues.length;
        
        return {
            type: 'numeric',
            count: numericValues.length,
            min: Math.min(...numericValues),
            max: Math.max(...numericValues),
            mean: Math.round(mean * 100) / 100,
            median: sorted[Math.floor(sorted.length / 2)]
        };
    }

    generateCsvRecommendations(analysis) {
        const recommendations = [];
        
        if (analysis.dataQuality.completeness < 90) {
            recommendations.push('Consider cleaning missing data before visualization');
        }
        
        const numericColumns = analysis.columns.filter(col => col.type === 'numeric');
        const dateColumns = analysis.columns.filter(col => col.type === 'date');
        
        if (dateColumns.length > 0 && numericColumns.length > 0) {
            recommendations.push('Time series visualization recommended (line chart)');
        } else if (numericColumns.length > 2) {
            recommendations.push('Multi-series bar chart or stacked chart recommended');
        } else if (numericColumns.length === 1) {
            recommendations.push('Pie chart or single-series bar chart recommended');
        }

        return recommendations;
    }

    displayCsvAnalysis(analysis) {
        const analysisContainer = document.createElement('div');
        analysisContainer.className = 'csv-analysis';
        analysisContainer.innerHTML = `
            <div class="analysis-header">
                <h4>📊 CSV Analysis Results</h4>
                <div class="analysis-stats">
                    <span class="stat">${analysis.rowCount} rows</span>
                    <span class="stat">${analysis.columnCount} columns</span>
                    <span class="stat">${Math.round(analysis.dataQuality.completeness)}% complete</span>
                </div>
            </div>
            
            <div class="columns-overview">
                <h5>Column Analysis:</h5>
                <div class="columns-grid">
                    ${analysis.columns.map(col => `
                        <div class="column-card">
                            <div class="column-header">
                                <span class="column-name">${col.name}</span>
                                <span class="column-type ${col.type}">${col.type}</span>
                            </div>
                            <div class="column-stats">
                                <div>Completeness: ${Math.round(col.completeness)}%</div>
                                <div>Unique values: ${col.uniqueValues}</div>
                                ${col.statistics.type === 'numeric' ? `
                                    <div>Range: ${col.statistics.min} - ${col.statistics.max}</div>
                                    <div>Average: ${col.statistics.mean}</div>
                                ` : ''}
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>

            ${analysis.recommendations.length > 0 ? `
                <div class="recommendations">
                    <h5>💡 Recommendations:</h5>
                    <ul>
                        ${analysis.recommendations.map(rec => `<li>${rec}</li>`).join('')}
                    </ul>
                </div>
            ` : ''}
        `;

        // Insert analysis before chart output
        const chartOutput = document.getElementById('chartOutput');
        const existingAnalysis = document.querySelector('.csv-analysis');
        if (existingAnalysis) {
            existingAnalysis.remove();
        }
        chartOutput.parentNode.insertBefore(analysisContainer, chartOutput);
    }

    showApiExamples() {
        const modal = document.createElement('div');
        modal.className = 'api-modal';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3>🔌 Connect to APIs</h3>
                    <button class="close-modal">&times;</button>
                </div>
                <div class="modal-body">
                    <div class="api-section">
                        <h4>Popular Data APIs</h4>
                        <div class="api-grid">
                            <div class="api-card" data-api="financial">
                                <div class="api-icon">📈</div>
                                <h5>Financial Data</h5>
                                <p>Stock prices, crypto, forex</p>
                                <small>Alpha Vantage, Yahoo Finance</small>
                            </div>
                            <div class="api-card" data-api="weather">
                                <div class="api-icon">🌤️</div>
                                <h5>Weather Data</h5>
                                <p>Temperature, forecasts, climate</p>
                                <small>OpenWeatherMap, WeatherAPI</small>
                            </div>
                            <div class="api-card" data-api="social">
                                <div class="api-icon">📱</div>
                                <h5>Social Media</h5>
                                <p>Posts, analytics, engagement</p>
                                <small>Twitter API, Instagram</small>
                            </div>
                            <div class="api-card" data-api="ecommerce">
                                <div class="api-icon">🛒</div>
                                <h5>E-commerce</h5>
                                <p>Sales, products, inventory</p>
                                <small>Shopify, WooCommerce</small>
                            </div>
                            <div class="api-card" data-api="analytics">
                                <div class="api-icon">📊</div>
                                <h5>Web Analytics</h5>
                                <p>Traffic, conversions, users</p>
                                <small>Google Analytics, Mixpanel</small>
                            </div>
                            <div class="api-card" data-api="custom">
                                <div class="api-icon">⚙️</div>
                                <h5>Custom API</h5>
                                <p>Your own REST endpoint</p>
                                <small>Any JSON API</small>
                            </div>
                        </div>
                    </div>

                    <div class="api-connection-form" style="display: none;">
                        <h4>Configure API Connection</h4>
                        <div class="form-group">
                            <label for="apiUrl">API Endpoint URL:</label>
                            <input type="url" id="apiUrl" placeholder="https://api.example.com/data">
                        </div>
                        <div class="form-group">
                            <label for="apiKey">API Key (optional):</label>
                            <input type="password" id="apiKey" placeholder="Your API key">
                        </div>
                        <div class="form-group">
                            <label for="apiHeaders">Custom Headers (JSON):</label>
                            <textarea id="apiHeaders" placeholder='{"Authorization": "Bearer token"}'></textarea>
                        </div>
                        <div class="form-actions">
                            <button id="testConnection" class="test-btn">Test Connection</button>
                            <button id="fetchData" class="fetch-btn">Fetch Data</button>
                        </div>
                        <div id="apiResponse" class="api-response"></div>
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(modal);

        // Bind modal events
        modal.querySelector('.close-modal').onclick = () => modal.remove();
        modal.onclick = (e) => {
            if (e.target === modal) modal.remove();
        };

        // Bind API card clicks
        modal.querySelectorAll('.api-card').forEach(card => {
            card.onclick = () => this.selectApiType(card.dataset.api, modal);
        });

        // Bind connection form events
        modal.querySelector('#testConnection').onclick = () => this.testApiConnection(modal);
        modal.querySelector('#fetchData').onclick = () => this.fetchApiData(modal);
    }

    selectApiType(apiType, modal) {
        const form = modal.querySelector('.api-connection-form');
        const urlInput = modal.querySelector('#apiUrl');
        
        // Show connection form
        form.style.display = 'block';
        
        // Pre-fill URL based on API type
        const apiExamples = {
            financial: 'https://api.exchangerate-api.com/v4/latest/USD',
            weather: 'https://api.openweathermap.org/data/2.5/weather?q=London&appid=YOUR_API_KEY',
            social: 'https://jsonplaceholder.typicode.com/posts',
            ecommerce: 'https://fakestoreapi.com/products',
            analytics: 'https://jsonplaceholder.typicode.com/users',
            custom: ''
        };
        
        urlInput.value = apiExamples[apiType] || '';
        
        // Highlight selected card
        modal.querySelectorAll('.api-card').forEach(card => card.classList.remove('selected'));
        modal.querySelector(`[data-api="${apiType}"]`).classList.add('selected');
    }

    async testApiConnection(modal) {
        const url = modal.querySelector('#apiUrl').value;
        const apiKey = modal.querySelector('#apiKey').value;
        const headers = modal.querySelector('#apiHeaders').value;
        const responseDiv = modal.querySelector('#apiResponse');
        
        if (!url) {
            this.showError('Please enter an API URL');
            return;
        }

        try {
            responseDiv.innerHTML = '<div class="loading">Testing connection...</div>';
            
            const requestOptions = {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json'
                }
            };

            // Add custom headers
            if (headers) {
                try {
                    const customHeaders = JSON.parse(headers);
                    Object.assign(requestOptions.headers, customHeaders);
                } catch (e) {
                    throw new Error('Invalid JSON in custom headers');
                }
            }

            // Add API key to headers if provided
            if (apiKey) {
                requestOptions.headers['Authorization'] = `Bearer ${apiKey}`;
            }

            const response = await fetch(url, requestOptions);
            const data = await response.json();

            if (response.ok) {
                responseDiv.innerHTML = `
                    <div class="connection-success">
                        <h5>✅ Connection Successful</h5>
                        <p>Status: ${response.status} ${response.statusText}</p>
                        <details>
                            <summary>Preview Data</summary>
                            <pre>${JSON.stringify(data, null, 2).substring(0, 1000)}${JSON.stringify(data).length > 1000 ? '...' : ''}</pre>
                        </details>
                    </div>
                `;
            } else {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
        } catch (error) {
            responseDiv.innerHTML = `
                <div class="connection-error">
                    <h5>❌ Connection Failed</h5>
                    <p>${error.message}</p>
                </div>
            `;
        }
    }

    async fetchApiData(modal) {
        const url = modal.querySelector('#apiUrl').value;
        const apiKey = modal.querySelector('#apiKey').value;
        const headers = modal.querySelector('#apiHeaders').value;
        
        if (!url) {
            this.showError('Please enter an API URL');
            return;
        }

        try {
            const requestOptions = {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json'
                }
            };

            if (headers) {
                const customHeaders = JSON.parse(headers);
                Object.assign(requestOptions.headers, customHeaders);
            }

            if (apiKey) {
                requestOptions.headers['Authorization'] = `Bearer ${apiKey}`;
            }

            const response = await fetch(url, requestOptions);
            const data = await response.json();

            if (response.ok) {
                // Convert API data to CSV format
                const csvData = this.convertApiDataToCsv(data);
                this.csvData.value = csvData;
                
                // Close modal
                modal.remove();
                
                // Show success and analyze
                this.showSuccess('API data fetched and converted to CSV!');
                this.analyzeCsv(csvData);
            } else {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
        } catch (error) {
            this.showError(`Failed to fetch API data: ${error.message}`);
        }
    }

    convertApiDataToCsv(data) {
        // Handle different API response structures
        let records = [];
        
        if (Array.isArray(data)) {
            records = data;
        } else if (data.data && Array.isArray(data.data)) {
            records = data.data;
        } else if (data.results && Array.isArray(data.results)) {
            records = data.results;
        } else if (typeof data === 'object' && data !== null) {
            // Convert single object to array
            records = [data];
        } else {
            throw new Error('Unable to convert API response to CSV format');
        }

        if (records.length === 0) {
            throw new Error('No data records found in API response');
        }

        // Get all unique keys from all records (to handle inconsistent objects)
        const allKeys = new Set();
        records.forEach(record => {
            if (typeof record === 'object' && record !== null) {
                Object.keys(record).forEach(key => allKeys.add(key));
            }
        });

        const headers = Array.from(allKeys);
        
        // Convert to CSV
        const csvRows = [headers.join(',')];
        
        records.forEach(record => {
            const row = headers.map(header => {
                const value = record[header];
                // Handle nested objects and arrays
                if (typeof value === 'object' && value !== null) {
                    return JSON.stringify(value).replace(/,/g, ';');
                }
                // Escape commas in string values
                if (typeof value === 'string' && value.includes(',')) {
                    return `"${value}"`;
                }
                return value || '';
            });
            csvRows.push(row.join(','));
        });

        return csvRows.join('\n');
    }

    async loadChartLibrary() {
        // Load Chart.js
        if (!window.Chart) {
            const script = document.createElement('script');
            script.src = 'https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.js';
            document.head.appendChild(script);

            await new Promise(resolve => {
                script.onload = resolve;
            });
        }
    }

    switchInputTab(activeTab) {
        document.querySelectorAll('.input-tab').forEach(tab => tab.classList.remove('active'));
        document.querySelectorAll('.input-content').forEach(content => content.classList.remove('active'));

        activeTab.classList.add('active');
        const targetId = activeTab.dataset.input + '-input';
        document.getElementById(targetId).classList.add('active');
    }

    insertSampleData() {
        const sampleData = `Month,Sales,Profit,Expenses
Jan,45000,12000,33000
Feb,52000,15000,37000
Mar,48000,13000,35000
Apr,61000,18000,43000
May,55000,16000,39000
Jun,67000,20000,47000`;

        this.csvData.value = sampleData;
    }

    async generateChart() {
        this.generateChartBtn.classList.add('loading');

        try {
            let data;
            const activeTab = document.querySelector('.input-tab.active').dataset.input;

            if (activeTab === 'csv') {
                data = this.parseCSVData(this.csvData.value.trim());
            } else {
                data = await this.fetchGoogleSheetsData(this.sheetsUrl.value.trim());
            }

            if (!data || data.length === 0) {
                throw new Error('No valid data found');
            }

            const chartType = this.chartType.value === 'auto' ? this.detectBestChartType(data) : this.chartType.value;
            await this.renderChart(data, chartType);

        } catch (error) {
            console.error('Chart generation error:', error);
            this.showError(error.message);
        } finally {
            this.generateChartBtn.classList.remove('loading');
        }
    }

    parseCSVData(csvText) {
        if (!csvText) throw new Error('Please provide CSV data');

        const lines = csvText.split('\n').filter(line => line.trim());
        if (lines.length < 2) throw new Error('CSV must have at least a header and one data row');

        const headers = lines[0].split(',').map(h => h.trim());
        const data = [];

        for (let i = 1; i < lines.length; i++) {
            const values = lines[i].split(',').map(v => v.trim());
            const row = {};

            headers.forEach((header, index) => {
                const value = values[index];
                // Try to parse as number, otherwise keep as string
                row[header] = isNaN(value) ? value : parseFloat(value);
            });

            data.push(row);
        }

        return { headers, data };
    }

    async fetchGoogleSheetsData(url) {
        if (!url) throw new Error('Please provide a Google Sheets URL');

        // Convert Google Sheets URL to CSV export URL
        const sheetId = this.extractSheetId(url);
        if (!sheetId) throw new Error('Invalid Google Sheets URL');

        const csvUrl = `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv`;

        try {
            const response = await fetch(`https://api.allorigins.win/get?url=${encodeURIComponent(csvUrl)}`);
            const result = await response.json();

            if (!result.contents) throw new Error('Unable to fetch sheet data');

            return this.parseCSVData(result.contents);
        } catch (error) {
            throw new Error('Failed to fetch Google Sheets data. Make sure the sheet is publicly viewable.');
        }
    }

    extractSheetId(url) {
        const match = url.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
        return match ? match[1] : null;
    }

    detectBestChartType(parsedData) {
        const { headers, data } = parsedData;
        const numericColumns = headers.filter(header =>
            data.every(row => typeof row[header] === 'number')
        );

        // If we have time-series data, use line chart
        const hasTimeColumn = headers.some(header =>
            header.toLowerCase().includes('date') ||
            header.toLowerCase().includes('time') ||
            header.toLowerCase().includes('month') ||
            header.toLowerCase().includes('day')
        );

        if (hasTimeColumn && numericColumns.length > 0) return 'line';

        // If we have one categorical and multiple numeric columns, use bar chart
        if (numericColumns.length > 1) return 'bar';

        // If we have one categorical and one numeric, could be pie or bar
        if (numericColumns.length === 1 && data.length <= 8) return 'pie';

        // Default to bar chart
        return 'bar';
    }

    async renderChart(parsedData, chartType) {
        const { headers, data } = parsedData;

        // Clear previous output
        this.chartOutput.innerHTML = '';

        // Find categorical and numeric columns
        const categoricalColumns = headers.filter(header =>
            data.some(row => typeof row[header] === 'string')
        );
        const numericColumns = headers.filter(header =>
            data.every(row => typeof row[header] === 'number')
        );

        if (numericColumns.length === 0) {
            throw new Error('No numeric data found for charting');
        }

        // Create chart container
        const chartContainer = document.createElement('div');
        chartContainer.className = 'chart-container';

        const chartTitle = document.createElement('h3');
        chartTitle.className = 'chart-title';
        chartTitle.textContent = `${this.getChartTypeLabel(chartType)} - Data Visualization`;

        const canvasWrapper = document.createElement('div');
        canvasWrapper.className = 'chart-wrapper';

        const canvas = document.createElement('canvas');
        canvas.id = 'generatedChart';

        canvasWrapper.appendChild(canvas);
        chartContainer.appendChild(chartTitle);
        chartContainer.appendChild(canvasWrapper);
        this.chartOutput.appendChild(chartContainer);

        // Prepare chart data
        const chartConfig = this.prepareChartConfig(data, headers, categoricalColumns, numericColumns, chartType);

        // Create chart
        new Chart(canvas, chartConfig);

        // Add download buttons
        this.addChartActions(chartContainer, canvas);
    }

    prepareChartConfig(data, headers, categoricalColumns, numericColumns, chartType) {
        const labelColumn = categoricalColumns[0] || headers[0];
        const labels = data.map(row => row[labelColumn]);

        const config = {
            type: chartType,
            data: {
                labels: labels,
                datasets: []
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'top',
                    }
                }
            }
        };

        // Generate colors
        const colors = this.generateColors(numericColumns.length);

        if (chartType === 'pie') {
            // For pie charts, use the first numeric column
            const dataColumn = numericColumns[0];
            config.data.datasets.push({
                label: dataColumn,
                data: data.map(row => row[dataColumn]),
                backgroundColor: colors,
                borderWidth: 2,
                borderColor: '#ffffff'
            });
        } else {
            // For other charts, create a dataset for each numeric column
            numericColumns.forEach((column, index) => {
                config.data.datasets.push({
                    label: column,
                    data: data.map(row => row[column]),
                    backgroundColor: colors[index] + '80',
                    borderColor: colors[index],
                    borderWidth: 2,
                    fill: chartType === 'area'
                });
            });
        }

        return config;
    }

    generateColors(count) {
        const baseColors = [
            '#3b82f6', '#ef4444', '#10b981', '#f59e0b',
            '#8b5cf6', '#06b6d4', '#84cc16', '#f97316',
            '#ec4899', '#6366f1', '#14b8a6', '#eab308'
        ];

        const colors = [];
        for (let i = 0; i < count; i++) {
            colors.push(baseColors[i % baseColors.length]);
        }
        return colors;
    }

    getChartTypeLabel(type) {
        const labels = {
            line: 'Line Chart',
            bar: 'Bar Chart',
            pie: 'Pie Chart',
            area: 'Area Chart',
            scatter: 'Scatter Plot'
        };
        return labels[type] || 'Chart';
    }

    addChartActions(container, canvas) {
        const actionsDiv = document.createElement('div');
        actionsDiv.style.cssText = `
            margin-top: 1rem;
            display: flex;
            gap: 1rem;
            justify-content: center;
            flex-wrap: wrap;
        `;

        const downloadBtn = document.createElement('button');
        downloadBtn.textContent = '📥 Download PNG';
        downloadBtn.className = 'download-btn';
        downloadBtn.onclick = () => this.downloadChart(canvas);

        const copyBtn = document.createElement('button');
        copyBtn.textContent = '📋 Copy Chart';
        copyBtn.className = 'download-btn';
        copyBtn.onclick = () => this.copyChart(canvas);

        actionsDiv.appendChild(downloadBtn);
        actionsDiv.appendChild(copyBtn);
        container.appendChild(actionsDiv);
    }

    downloadChart(canvas) {
        const link = document.createElement('a');
        link.download = 'chart.png';
        link.href = canvas.toDataURL();
        link.click();
    }

    async copyChart(canvas) {
        try {
            canvas.toBlob(async (blob) => {
                await navigator.clipboard.write([
                    new ClipboardItem({ 'image/png': blob })
                ]);
                this.showSuccess('Chart copied to clipboard!');
            });
        } catch (error) {
            this.showError('Failed to copy chart to clipboard');
        }
    }

    showError(message) {
        this.chartOutput.innerHTML = `
            <div style="text-align: center; padding: 2rem; color: #f87171;">
                <div style="font-size: 2rem; margin-bottom: 1rem;">❌</div>
                <h3>Error</h3>
                <p>${message}</p>
            </div>
        `;
    }

    showSuccess(message) {
        const toast = document.createElement('div');
        toast.className = 'toast toast-success show';
        toast.textContent = message;
        document.body.appendChild(toast);

        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new DataChartTool();
});