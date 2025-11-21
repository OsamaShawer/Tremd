/**
 * ASDS 6381 - Homework 3 Solutions
 * Interactive JavaScript Application
 * 
 * Features:
 * - Load and display JSON data
 * - Create interactive charts with Chart.js
 * - Handle collapsible panels
 * - Generate dynamic tables
 * - Copy code to clipboard
 */

// ============================================================================
// Global Variables
// ============================================================================

let analysisData = null;
const charts = {};

// ============================================================================
// Initialization
// ============================================================================

document.addEventListener('DOMContentLoaded', async () => {
    console.log('Initializing ASDS 6381 HW3 Solutions...');
    
    // Set generation date
    updateDateFields();
    
    // Initialize mobile menu
    initializeMobileMenu();
    
    // Load analysis data
    await loadAnalysisData();
    
    // Populate content
    if (analysisData) {
        populateDataTables();
        populateModels();
        populateTimeTransformTable();
        populateBestModelsSummary();
        await loadPythonScript();
    }
    
    // Initialize all panels as expanded by default
    expandAllPanels();
    
    // Add window resize handler for charts
    handleWindowResize();
    
    console.log('Initialization complete!');
});

// ============================================================================
// Data Loading
// ============================================================================

async function loadAnalysisData() {
    try {
        // Try timestamped file first, then fallback to standard name
        let response;
        try {
            response = await fetch('../ASDS6381_HW3_Solutions_20251121_145748.json');
        } catch {
            response = await fetch('../ASDS6381_HW3_Solutions.json');
        }
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        analysisData = await response.json();
        console.log('Analysis data loaded successfully:', analysisData);
    } catch (error) {
        console.error('Error loading analysis data:', error);
        showError('Failed to load analysis data. Please ensure ASDS6381_HW3_Solutions.json exists.');
        // Use fallback data for demonstration
        analysisData = createFallbackData();
    }
}

async function loadPythonScript() {
    try {
        const response = await fetch('../advanced_analysis.py');
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const script = await response.text();
        document.getElementById('python-code').textContent = script;
    } catch (error) {
        console.error('Error loading Python script:', error);
        document.getElementById('python-code').textContent = '# Error loading script\n# Please check that advanced_analysis.py exists in the parent directory.';
    }
}

// ============================================================================
// UI Population Functions
// ============================================================================

function updateDateFields() {
    const now = new Date();
    const dateString = now.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
    document.getElementById('generation-date').textContent = dateString;
    document.getElementById('footer-date').textContent = dateString;
}

function populateDataTables() {
    // Question 1 Data Table
    const q1Data = analysisData.question1.data;
    const q1TableBody = document.querySelector('#q1-data-table tbody');
    q1TableBody.innerHTML = '';
    
    for (let i = 0; i < q1Data.t.length; i++) {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${q1Data.t[i]}</td>
            <td>${formatNumber(q1Data.x_t[i])}</td>
        `;
        q1TableBody.appendChild(row);
    }
    
    // Question 2 Data Table
    const q2Data = analysisData.question2.data;
    const q2TableBody = document.querySelector('#q2-data-table tbody');
    q2TableBody.innerHTML = '';
    
    for (let i = 0; i < q2Data.t.length; i++) {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${q2Data.t[i]}</td>
            <td>${formatNumber(q2Data.m_t[i])}</td>
            <td>${formatNumber(q2Data.s_t[i])}</td>
            <td>${formatNumber(q2Data.x_t[i])}</td>
        `;
        q2TableBody.appendChild(row);
    }
}

function populateModels() {
    // Question 1 Models
    populateModel('q1', 'linear', analysisData.question1.linear, analysisData.question1.data);
    populateModel('q1', 'quadratic', analysisData.question1.quadratic, analysisData.question1.data);
    populateModel('q1', 'cubic', analysisData.question1.cubic, analysisData.question1.data);
    populateComparison('q1', analysisData.question1);
    
    // Question 2 Models
    populateModel('q2', 'linear', analysisData.question2.linear, analysisData.question2.data);
    populateModel('q2', 'quadratic', analysisData.question2.quadratic, analysisData.question2.data);
    populateModel('q2', 'cubic', analysisData.question2.cubic, analysisData.question2.data);
    populateComparison('q2', analysisData.question2);
}

function populateModel(question, modelType, results, data) {
    const prefix = `${question}-${modelType}`;
    
    // Equation
    document.getElementById(`${prefix}-equation`).innerHTML = `
        <strong>Model Equation:</strong><br>
        ${formatEquation(results.equation)}
    `;
    
    // Statistics
    const statsHtml = `
        <div class="stat-item">
            <span class="stat-label">R²</span>
            <span class="stat-value">${formatNumber(results.r_squared, 6)}</span>
        </div>
        <div class="stat-item">
            <span class="stat-label">Adjusted R²</span>
            <span class="stat-value">${formatNumber(results.adj_r_squared, 6)}</span>
        </div>
        <div class="stat-item">
            <span class="stat-label">SSE (RSS)</span>
            <span class="stat-value">${formatNumber(results.SSE, 4)}</span>
        </div>
        <div class="stat-item">
            <span class="stat-label">AIC</span>
            <span class="stat-value">${formatNumber(results.AIC, 2)}</span>
        </div>
        <div class="stat-item">
            <span class="stat-label">BIC</span>
            <span class="stat-value">${formatNumber(results.BIC, 2)}</span>
        </div>
        <div class="stat-item">
            <span class="stat-label">F-statistic</span>
            <span class="stat-value">${formatNumber(results.f_statistic, 4)}</span>
        </div>
    `;
    document.getElementById(`${prefix}-stats`).innerHTML = statsHtml;
    
    // Coefficients table
    const coeffTable = createCoefficientsTable(results.coefficients);
    document.getElementById(`${prefix}-coefficients`).innerHTML = coeffTable;
    
    // Charts
    createFittedValuesChart(prefix, results, data);
    createResidualsChart(prefix, results);
}

function createCoefficientsTable(coefficients) {
    let html = `
        <table class="data-table">
            <thead>
                <tr>
                    <th>Parameter</th>
                    <th>Coefficient</th>
                    <th>Std Error</th>
                    <th>t-statistic</th>
                    <th>p-value</th>
                    <th>Significant</th>
                </tr>
            </thead>
            <tbody>
    `;
    
    coefficients.forEach(coef => {
        const sigMarker = coef.significant ? 
            '<span class="significance-marker">***</span>' : 
            '';
        html += `
            <tr>
                <td><strong>${escapeHtml(coef.parameter)}</strong></td>
                <td>${formatNumber(coef.coefficient, 6)}</td>
                <td>${formatNumber(coef.std_error, 6)}</td>
                <td>${formatNumber(coef.t_statistic, 4)}</td>
                <td>${formatNumber(coef.p_value, 6)}</td>
                <td>${sigMarker} ${coef.significant ? 'Yes' : 'No'}</td>
            </tr>
        `;
    });
    
    html += '</tbody></table>';
    return html;
}

function populateComparison(question, questionData) {
    const { linear, quadratic, cubic } = questionData;
    
    const models = [
        { name: 'Linear', data: linear },
        { name: 'Quadratic', data: quadratic },
        { name: 'Cubic', data: cubic }
    ];
    
    // Find best model by Adjusted R²
    const bestModel = models.reduce((best, current) => 
        current.data.adj_r_squared > best.data.adj_r_squared ? current : best
    );
    
    // Find best by AIC (lower is better)
    const bestByAIC = models.reduce((best, current) =>
        current.data.AIC < best.data.AIC ? current : best
    );
    
    let html = `
        <div class="table-container">
            <table class="data-table">
                <thead>
                    <tr>
                        <th>Model</th>
                        <th>Parameters</th>
                        <th>SSE (RSS)</th>
                        <th>R²</th>
                        <th>Adjusted R²</th>
                        <th>AIC</th>
                        <th>BIC</th>
                    </tr>
                </thead>
                <tbody>
    `;
    
    models.forEach(model => {
        const isBestAdjR2 = model.name === bestModel.name;
        const isBestAIC = model.name === bestByAIC.name;
        const badge = (isBestAdjR2 || isBestAIC) ? 
            '<span class="best-model-badge">BEST</span>' : '';
        
        html += `
            <tr>
                <td><strong>${model.name}</strong> ${badge}</td>
                <td>${model.data.n_parameters}</td>
                <td>${formatNumber(model.data.SSE, 4)}</td>
                <td>${formatNumber(model.data.r_squared, 6)}</td>
                <td>${formatNumber(model.data.adj_r_squared, 6)}</td>
                <td>${formatNumber(model.data.AIC, 2)}</td>
                <td>${formatNumber(model.data.BIC, 2)}</td>
            </tr>
        `;
    });
    
    html += `
                </tbody>
            </table>
        </div>
        
        <div class="info-box" style="margin-top: 1.5rem;">
            <h4>🏆 Best Model Selection</h4>
            <p><strong>By Adjusted R² (highest):</strong> ${bestModel.name} Model 
               (Adj R² = ${formatNumber(bestModel.data.adj_r_squared, 6)})</p>
            <p><strong>By AIC (lowest):</strong> ${bestByAIC.name} Model 
               (AIC = ${formatNumber(bestByAIC.data.AIC, 2)})</p>
            
            <h4 style="margin-top: 1rem;">Interpretation</h4>
            <p>${getModelInterpretation(bestModel, models)}</p>
            
            <h4 style="margin-top: 1rem;">Coefficient Significance (p < 0.05)</h4>
            ${getSignificanceSummary(models)}
        </div>
    `;
    
    document.getElementById(`${question}-comparison-content`).innerHTML = html;
}

function getModelInterpretation(bestModel, models) {
    const r2Diff = bestModel.data.r_squared - models[0].data.r_squared;
    const adjR2Diff = bestModel.data.adj_r_squared - models[0].data.adj_r_squared;
    
    if (bestModel.name === 'Linear') {
        return 'The linear model provides the best balance of fit and complexity. ' +
               'Higher-order terms do not significantly improve the model fit.';
    } else if (bestModel.name === 'Quadratic') {
        return `The quadratic model provides a significantly better fit than the linear model ` +
               `(Δ Adj R² = ${formatNumber(adjR2Diff, 6)}), capturing curvature in the trend. ` +
               `The quadratic term is statistically significant.`;
    } else {
        return `The cubic model provides the best fit (Δ Adj R² = ${formatNumber(adjR2Diff, 6)} ` +
               `compared to linear), capturing non-linear patterns in the data. However, consider ` +
               `whether the additional complexity is justified for your application.`;
    }
}

function getSignificanceSummary(models) {
    let html = '<ul style="margin-left: 1.5rem; margin-bottom: 0;">';
    
    models.forEach(model => {
        const sigCoeffs = model.data.coefficients.filter(c => c.significant);
        const sigNames = sigCoeffs.map(c => c.parameter.split(' ')[0]).join(', ');
        html += `<li><strong>${model.name}:</strong> ${sigNames || 'None'}</li>`;
    });
    
    html += '</ul>';
    return html;
}

function populateTimeTransformTable() {
    const years = [1920, 1921, 1922, 1923, 1924, 1925, 1926, 1927, 1928, 1929];
    const tbody = document.getElementById('time-transform-table');
    tbody.innerHTML = '';
    
    years.forEach((year, index) => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${year}</td>
            <td>${index}</td>
        `;
        tbody.appendChild(row);
    });
}

function populateBestModelsSummary() {
    const q1Best = getBestModel(analysisData.question1);
    const q2Best = getBestModel(analysisData.question2);
    
    const html = `
        <div style="margin-bottom: 1rem;">
            <strong>Question 1:</strong><br>
            <span style="color: var(--secondary-color); font-weight: 600;">${q1Best.name} Model</span><br>
            <small>Adj R² = ${formatNumber(q1Best.data.adj_r_squared, 6)}</small>
        </div>
        <div>
            <strong>Question 2:</strong><br>
            <span style="color: var(--secondary-color); font-weight: 600;">${q2Best.name} Model</span><br>
            <small>Adj R² = ${formatNumber(q2Best.data.adj_r_squared, 6)}</small>
        </div>
    `;
    
    document.getElementById('best-models-summary').innerHTML = html;
}

function getBestModel(questionData) {
    const models = [
        { name: 'Linear', data: questionData.linear },
        { name: 'Quadratic', data: questionData.quadratic },
        { name: 'Cubic', data: questionData.cubic }
    ];
    
    return models.reduce((best, current) =>
        current.data.adj_r_squared > best.data.adj_r_squared ? current : best
    );
}

// ============================================================================
// Chart Creation Functions
// ============================================================================

function createFittedValuesChart(prefix, results, data) {
    const ctx = document.getElementById(`${prefix}-chart`);
    if (!ctx) return;
    
    // Destroy existing chart if it exists
    if (charts[`${prefix}-fitted`]) {
        charts[`${prefix}-fitted`].destroy();
    }
    
    const years = results.t_original;
    
    charts[`${prefix}-fitted`] = new Chart(ctx, {
        type: 'line',
        data: {
            labels: years,
            datasets: [
                {
                    label: 'Observed Values',
                    data: results.y_observed,
                    borderColor: 'rgb(59, 130, 246)',
                    backgroundColor: 'rgba(59, 130, 246, 0.1)',
                    pointRadius: window.innerWidth < 640 ? 3 : 5,
                    pointHoverRadius: window.innerWidth < 640 ? 5 : 7,
                    borderWidth: window.innerWidth < 640 ? 1.5 : 2
                },
                {
                    label: 'Fitted Values',
                    data: results.fitted_values,
                    borderColor: 'rgb(239, 68, 68)',
                    backgroundColor: 'rgba(239, 68, 68, 0.1)',
                    pointRadius: window.innerWidth < 640 ? 2.5 : 4,
                    pointHoverRadius: window.innerWidth < 640 ? 4 : 6,
                    borderWidth: window.innerWidth < 640 ? 1.5 : 2,
                    borderDash: [5, 5]
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            devicePixelRatio: window.devicePixelRatio || 1,
            plugins: {
                title: {
                    display: true,
                    text: 'Observed vs Fitted Values',
                    font: {
                        size: window.innerWidth < 640 ? 12 : 16,
                        weight: 'bold'
                    }
                },
                legend: {
                    display: true,
                    position: 'top',
                    labels: {
                        font: {
                            size: window.innerWidth < 640 ? 10 : 12
                        },
                        padding: window.innerWidth < 640 ? 8 : 10
                    }
                },
                tooltip: {
                    mode: 'index',
                    intersect: false,
                    callbacks: {
                        label: function(context) {
                            return context.dataset.label + ': ' + formatNumber(context.parsed.y, 4);
                        }
                    }
                }
            },
            scales: {
                x: {
                    title: {
                        display: window.innerWidth >= 640,
                        text: 'Year',
                        font: {
                            size: window.innerWidth < 640 ? 10 : 14,
                            weight: 'bold'
                        }
                    },
                    ticks: {
                        font: {
                            size: window.innerWidth < 640 ? 9 : 11
                        }
                    },
                    grid: {
                        display: true,
                        color: 'rgba(0, 0, 0, 0.05)'
                    }
                },
                y: {
                    title: {
                        display: window.innerWidth >= 640,
                        text: 'Value',
                        font: {
                            size: window.innerWidth < 640 ? 10 : 14,
                            weight: 'bold'
                        }
                    },
                    ticks: {
                        font: {
                            size: window.innerWidth < 640 ? 9 : 11
                        }
                    },
                    grid: {
                        display: true,
                        color: 'rgba(0, 0, 0, 0.05)'
                    }
                }
            },
            interaction: {
                mode: 'nearest',
                axis: 'x',
                intersect: false
            }
        }
    });
}

function createResidualsChart(prefix, results) {
    const ctx = document.getElementById(`${prefix}-residuals`);
    if (!ctx) return;
    
    // Destroy existing chart if it exists
    if (charts[`${prefix}-residuals`]) {
        charts[`${prefix}-residuals`].destroy();
    }
    
    const years = results.t_original;
    
    // Create zero line data
    const zeroLine = new Array(years.length).fill(0);
    
    charts[`${prefix}-residuals`] = new Chart(ctx, {
        type: 'line',
        data: {
            labels: years,
            datasets: [
                {
                    label: 'Residuals',
                    data: results.residuals,
                    borderColor: 'rgb(16, 185, 129)',
                    backgroundColor: 'rgba(16, 185, 129, 0.2)',
                    pointRadius: window.innerWidth < 640 ? 3 : 5,
                    pointHoverRadius: window.innerWidth < 640 ? 5 : 7,
                    borderWidth: window.innerWidth < 640 ? 1.5 : 2,
                    fill: true
                },
                {
                    label: 'Zero Line',
                    data: zeroLine,
                    borderColor: 'rgba(0, 0, 0, 0.3)',
                    borderWidth: 1,
                    borderDash: [5, 5],
                    pointRadius: 0,
                    fill: false
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            devicePixelRatio: window.devicePixelRatio || 1,
            plugins: {
                title: {
                    display: true,
                    text: 'Residual Plot',
                    font: {
                        size: window.innerWidth < 640 ? 12 : 16,
                        weight: 'bold'
                    }
                },
                legend: {
                    display: true,
                    position: 'top',
                    labels: {
                        font: {
                            size: window.innerWidth < 640 ? 10 : 12
                        },
                        padding: window.innerWidth < 640 ? 8 : 10
                    }
                },
                tooltip: {
                    mode: 'index',
                    intersect: false,
                    callbacks: {
                        label: function(context) {
                            if (context.dataset.label === 'Zero Line') return null;
                            return 'Residual: ' + formatNumber(context.parsed.y, 6);
                        }
                    }
                }
            },
            scales: {
                x: {
                    title: {
                        display: window.innerWidth >= 640,
                        text: 'Year',
                        font: {
                            size: window.innerWidth < 640 ? 10 : 14,
                            weight: 'bold'
                        }
                    },
                    ticks: {
                        font: {
                            size: window.innerWidth < 640 ? 9 : 11
                        }
                    },
                    grid: {
                        display: true,
                        color: 'rgba(0, 0, 0, 0.05)'
                    }
                },
                y: {
                    title: {
                        display: window.innerWidth >= 640,
                        text: 'Residual',
                        font: {
                            size: window.innerWidth < 640 ? 10 : 14,
                            weight: 'bold'
                        }
                    },
                    ticks: {
                        font: {
                            size: window.innerWidth < 640 ? 9 : 11
                        }
                    },
                    grid: {
                        display: true,
                        color: 'rgba(0, 0, 0, 0.05)'
                    }
                }
            }
        }
    });
}

// ============================================================================
// Mobile Menu Functions
// ============================================================================

function initializeMobileMenu() {
    const menuToggle = document.getElementById('mobileMenuToggle');
    const navList = document.getElementById('navList');
    const navLinks = document.querySelectorAll('.nav-link');
    
    if (!menuToggle || !navList) return;
    
    // Toggle menu on button click
    menuToggle.addEventListener('click', () => {
        const isExpanded = menuToggle.getAttribute('aria-expanded') === 'true';
        menuToggle.setAttribute('aria-expanded', !isExpanded);
        navList.classList.toggle('active');
    });
    
    // Close menu when clicking a link
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            menuToggle.setAttribute('aria-expanded', 'false');
            navList.classList.remove('active');
        });
    });
    
    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
        if (!menuToggle.contains(e.target) && !navList.contains(e.target)) {
            menuToggle.setAttribute('aria-expanded', 'false');
            navList.classList.remove('active');
        }
    });
    
    // Close menu on escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            menuToggle.setAttribute('aria-expanded', 'false');
            navList.classList.remove('active');
        }
    });
}

// ============================================================================
// Responsive Chart Handler
// ============================================================================

function handleWindowResize() {
    let resizeTimeout;
    
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(() => {
            // Trigger chart resize
            Object.values(charts).forEach(chart => {
                if (chart && typeof chart.resize === 'function') {
                    chart.resize();
                }
            });
        }, 250);
    });
}

// ============================================================================
// UI Interaction Functions
// ============================================================================

function togglePanel(panelId) {
    const panel = document.getElementById(panelId);
    const header = panel.previousElementSibling;
    
    if (panel.classList.contains('expanded')) {
        panel.classList.remove('expanded');
        header.setAttribute('aria-expanded', 'false');
    } else {
        panel.classList.add('expanded');
        header.setAttribute('aria-expanded', 'true');
    }
}

function expandAllPanels() {
    const allDetails = document.querySelectorAll('.model-details');
    allDetails.forEach(detail => {
        detail.classList.add('expanded');
        if (detail.previousElementSibling) {
            detail.previousElementSibling.setAttribute('aria-expanded', 'true');
        }
    });
}

function copyCode(elementId) {
    const codeElement = document.getElementById(elementId);
    const code = codeElement.textContent;
    
    navigator.clipboard.writeText(code).then(() => {
        // Show feedback
        const button = event.target;
        const originalText = button.textContent;
        button.textContent = '✓ Copied!';
        button.style.backgroundColor = 'var(--secondary-color)';
        
        setTimeout(() => {
            button.textContent = originalText;
            button.style.backgroundColor = '';
        }, 2000);
    }).catch(err => {
        console.error('Failed to copy code:', err);
        alert('Failed to copy code to clipboard');
    });
}

// ============================================================================
// Utility Functions
// ============================================================================

function formatNumber(num, decimals = 2) {
    if (num === null || num === undefined) return 'N/A';
    if (typeof num !== 'number') return num;
    return num.toFixed(decimals);
}

function formatEquation(equation) {
    // Replace variable names with HTML subscripts/superscripts
    return equation
        .replace(/m̂_t/g, 'm&#x0302;<sub>t</sub>')
        .replace(/\^2/g, '²')
        .replace(/\^3/g, '³')
        .replace(/\*/g, '×');
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function showError(message) {
    console.error(message);
    const errorDiv = document.createElement('div');
    errorDiv.className = 'info-box';
    errorDiv.style.backgroundColor = '#fee2e2';
    errorDiv.style.borderColor = 'var(--danger-color)';
    errorDiv.innerHTML = `
        <h4 style="color: var(--danger-color);">⚠️ Error</h4>
        <p>${escapeHtml(message)}</p>
    `;
    document.querySelector('.content-area').prepend(errorDiv);
}

// ============================================================================
// Fallback Data (for when JSON file is not available)
// ============================================================================

function createFallbackData() {
    // Create minimal fallback data structure
    console.warn('Using fallback data - JSON file not found');
    
    return {
        metadata: {
            generated_by: 'Cursor AI',
            timestamp: new Date().toISOString(),
            analysis_type: 'OLS Trend Modeling',
            course: 'ASDS 6381',
            assignment: 'Homework 3'
        },
        question1: {
            data: {
                t: [1920, 1921, 1922, 1923, 1924, 1925, 1926, 1927, 1928, 1929],
                x_t: [40.00, 40.05, 40.40, 41.35, 43.20, 46.25, 50.80, 57.15, 65.60, 76.45]
            },
            linear: createFallbackModel(1),
            quadratic: createFallbackModel(2),
            cubic: createFallbackModel(3)
        },
        question2: {
            data: {
                t: [1920, 1921, 1922, 1923, 1924, 1925, 1926, 1927, 1928, 1929],
                m_t: [0, 0.05, 0.4, 1.35, 3.2, 6.25, 10.8, 17.15, 25.6, 36.45],
                s_t: [40, 20, 40, 20, 40, 20, 40, 20, 40, 20],
                x_t: [40.00, 20.05, 40.40, 21.35, 43.20, 26.25, 50.80, 37.15, 65.60, 56.45]
            },
            linear: createFallbackModel(1),
            quadratic: createFallbackModel(2),
            cubic: createFallbackModel(3)
        }
    };
}

function createFallbackModel(degree) {
    const years = [1920, 1921, 1922, 1923, 1924, 1925, 1926, 1927, 1928, 1929];
    const n = years.length;
    
    // Generate dummy data
    return {
        degree: degree,
        model_type: ['Linear', 'Quadratic', 'Cubic'][degree-1],
        transformation: {
            method: 'year_to_index',
            formula: 't_index = t_year - 1920',
            original_years: years,
            transformed_values: Array.from({length: n}, (_, i) => i)
        },
        t_original: years,
        t_transformed: Array.from({length: n}, (_, i) => i),
        y_observed: Array.from({length: n}, () => Math.random() * 50 + 20),
        fitted_values: Array.from({length: n}, () => Math.random() * 50 + 20),
        residuals: Array.from({length: n}, () => (Math.random() - 0.5) * 5),
        coefficients: Array.from({length: degree + 1}, (_, i) => ({
            parameter: i === 0 ? 'β₀ (Intercept)' : `β${i} (t${i > 1 ? ''.repeat(i) : ''})`,
            coefficient: Math.random() * 10,
            std_error: Math.random() * 2,
            t_statistic: Math.random() * 5,
            p_value: Math.random() * 0.1,
            conf_int_lower: Math.random() * 5,
            conf_int_upper: Math.random() * 15,
            significant: Math.random() > 0.3
        })),
        equation: 'm̂_t = (fallback data)',
        n_observations: n,
        n_parameters: degree + 1,
        degrees_of_freedom: n - degree - 1,
        TSS: 1000,
        ESS: 900,
        RSS: 100,
        SSE: 100,
        MSE: 100 / (n - degree - 1),
        RMSE: Math.sqrt(100 / (n - degree - 1)),
        r_squared: 0.9,
        adj_r_squared: 0.88,
        AIC: 50 + degree * 2,
        BIC: 55 + degree * 3,
        f_statistic: 50,
        f_pvalue: 0.0001,
        summary_text: 'Fallback data - please run Python script to generate actual results'
    };
}

// ============================================================================
// Make functions globally accessible for onclick handlers
// ============================================================================

window.togglePanel = togglePanel;
window.copyCode = copyCode;

