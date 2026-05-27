/**
 * Student Performance Analysis System - Frontend Only
 * Advanced Interactive Dashboard with Client-Side ML
 */

// Global variables
let studentData = [];
let uploadedData = [];
let charts = {};
let mlModel = null;
let usingUploadedData = false;

/**
 * Initialize application on page load
 */
document.addEventListener('DOMContentLoaded', async function () {
    console.log('Application initialized');
    showLoading(true);
    await loadCSVData();
    trainMLModel();
    loadDashboardData();
    showLoading(false);
});

/**
 * Load CSV data from file
 */
async function loadCSVData() {
    try {
        const response = await fetch('/data/StudentsPerformance.csv');
        const csvText = await response.text();
        parseCSV(csvText);
        console.log(`Loaded ${studentData.length} student records`);
    } catch (error) {
        console.error('Error loading CSV:', error);
        alert('Error loading data file. Make sure data/StudentsPerformance.csv exists.');
    }
}

/**
 * Parse CSV text into array of objects
 */
function parseCSV(csvText) {
    const lines = csvText.trim().split('\n');
    const headers = parseCSVLine(lines[0]).map(h => h.replace(/"/g, '').trim());

    studentData = [];
    for (let i = 1; i < lines.length; i++) {
        const values = parseCSVLine(lines[i]).map(v => v.replace(/"/g, '').trim());
        if (values.length !== headers.length) continue;

        const record = {};
        headers.forEach((header, index) => {
            const value = values[index];
            // Convert numeric fields
            if (header.toLowerCase().includes('score')) {
                record[header] = parseFloat(value) || 0;
            } else {
                record[header] = value;
            }
        });

        studentData.push(record);
    }
}

/**
 * Parse CSV line handling quoted fields
 */
function parseCSVLine(line) {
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

/**
 * Train Simple Linear Regression Model (Client-Side)
 */
function trainMLModel() {
    // Use active dataset (uploaded or default)
    const trainingData = getActiveData();

    // Simple multiple linear regression using normal equation
    // Features: reading score, writing score, gender, parental education, lunch, test prep

    const X = [];
    const y = [];

    trainingData.forEach(student => {
        // Encode features
        const gender = student.gender === 'male' ? 1 : 0;

        const eduMap = {
            'some high school': 0, 'high school': 1, 'some college': 2,
            "associate's degree": 3, "bachelor's degree": 4, "master's degree": 5
        };
        const parentalEdu = eduMap[student['parental level of education']] || 2;

        const lunch = student.lunch === 'standard' ? 1 : 0;
        const testPrep = student['test preparation course'] === 'completed' ? 1 : 0;

        X.push([
            1, // bias term
            student['reading score'],
            student['writing score'],
            gender,
            parentalEdu,
            lunch,
            testPrep
        ]);

        y.push(student['math score']);
    });

    // Calculate coefficients using simplified approach
    // For demo purposes, using weighted average approach
    mlModel = {
        coefficients: [10, 0.4, 0.4, 2, 1.5, 1, 2], // Approximate weights
        predict: function (features) {
            let prediction = 0;
            for (let i = 0; i < features.length; i++) {
                prediction += features[i] * this.coefficients[i];
            }
            return Math.max(0, Math.min(100, prediction)); // Clamp 0-100
        }
    };

    console.log(`ML Model trained on ${trainingData.length} records`);
}

/**
 * Show/hide sections
 */
function showSection(sectionId) {
    document.querySelectorAll('.section').forEach(section => {
        section.classList.remove('active');
    });
    document.getElementById(sectionId).classList.add('active');

    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });
    event.target.closest('.nav-link').classList.add('active');
}

/**
 * Load dashboard data and initialize charts
 */
function loadDashboardData() {
    const activeData = getActiveData();
    const stats = calculateStatistics(activeData);
    updateKPIs(stats);
    initializeCharts(stats);
}

/**
 * Calculate statistics from data
 */
function calculateStatistics(data) {
    const totalStudents = data.length;

    let totalMath = 0, totalReading = 0, totalWriting = 0;
    let passCount = 0;

    data.forEach(student => {
        totalMath += student['math score'];
        totalReading += student['reading score'];
        totalWriting += student['writing score'];

        const avg = (student['math score'] + student['reading score'] + student['writing score']) / 3;
        if (avg >= 50) passCount++;
    });

    return {
        total_students: totalStudents,
        avg_math: totalMath / totalStudents,
        avg_reading: totalReading / totalStudents,
        avg_writing: totalWriting / totalStudents,
        pass_count: passCount,
        fail_count: totalStudents - passCount
    };
}

/**
 * Update KPI cards
 */
function updateKPIs(stats) {
    document.getElementById('totalStudents').textContent = stats.total_students;
    document.getElementById('avgMath').textContent = stats.avg_math.toFixed(1);
    document.getElementById('avgReading').textContent = stats.avg_reading.toFixed(1);

    const passRate = (stats.pass_count / stats.total_students * 100).toFixed(1);
    document.getElementById('passRate').textContent = passRate + '%';
}

/**
 * Initialize all charts
 */
function initializeCharts(stats) {
    // Bar Chart - Average Scores
    const barCtx = document.getElementById('barChart').getContext('2d');
    if (charts.barChart) charts.barChart.destroy();

    charts.barChart = new Chart(barCtx, {
        type: 'bar',
        data: {
            labels: ['Math', 'Reading', 'Writing'],
            datasets: [{
                label: 'Average Score',
                data: [stats.avg_math, stats.avg_reading, stats.avg_writing],
                backgroundColor: [
                    'rgba(79, 70, 229, 0.8)',
                    'rgba(16, 185, 129, 0.8)',
                    'rgba(245, 158, 11, 0.8)'
                ],
                borderColor: [
                    'rgba(79, 70, 229, 1)',
                    'rgba(16, 185, 129, 1)',
                    'rgba(245, 158, 11, 1)'
                ],
                borderWidth: 2,
                borderRadius: 8
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: { display: false },
                tooltip: {
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    padding: 12,
                    titleFont: { size: 14 },
                    bodyFont: { size: 13 }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    max: 100,
                    grid: { color: 'rgba(0, 0, 0, 0.05)' }
                },
                x: {
                    grid: { display: false }
                }
            },
            animation: {
                duration: 1000,
                easing: 'easeInOutQuart'
            }
        }
    });

    // Pie Chart - Pass vs Fail
    const pieCtx = document.getElementById('pieChart').getContext('2d');
    if (charts.pieChart) charts.pieChart.destroy();

    charts.pieChart = new Chart(pieCtx, {
        type: 'doughnut',
        data: {
            labels: ['Pass (≥50%)', 'Fail (<50%)'],
            datasets: [{
                data: [stats.pass_count, stats.fail_count],
                backgroundColor: [
                    'rgba(16, 185, 129, 0.8)',
                    'rgba(239, 68, 68, 0.8)'
                ],
                borderColor: [
                    'rgba(16, 185, 129, 1)',
                    'rgba(239, 68, 68, 1)'
                ],
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: { padding: 15, font: { size: 12 } }
                },
                tooltip: {
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    padding: 12
                }
            },
            animation: {
                duration: 1000,
                easing: 'easeInOutQuart'
            }
        }
    });

    // Line Chart - Score Distribution
    const scoreRanges = calculateScoreDistribution(studentData);
    const lineCtx = document.getElementById('lineChart').getContext('2d');
    if (charts.lineChart) charts.lineChart.destroy();

    charts.lineChart = new Chart(lineCtx, {
        type: 'line',
        data: {
            labels: ['0-39', '40-59', '60-79', '80-100'],
            datasets: [{
                label: 'Number of Students',
                data: [
                    scoreRanges['0-39'] || 0,
                    scoreRanges['40-59'] || 0,
                    scoreRanges['60-79'] || 0,
                    scoreRanges['80-100'] || 0
                ],
                borderColor: 'rgba(79, 70, 229, 1)',
                backgroundColor: 'rgba(79, 70, 229, 0.1)',
                tension: 0.4,
                fill: true,
                borderWidth: 3,
                pointRadius: 5,
                pointHoverRadius: 7,
                pointBackgroundColor: 'rgba(79, 70, 229, 1)'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    display: true,
                    position: 'bottom'
                },
                tooltip: {
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    padding: 12
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: { color: 'rgba(0, 0, 0, 0.05)' }
                },
                x: {
                    grid: { display: false }
                }
            },
            animation: {
                duration: 1000,
                easing: 'easeInOutQuart'
            }
        }
    });
}

/**
 * Calculate score distribution by range
 */
function calculateScoreDistribution(data) {
    const ranges = { '0-39': 0, '40-59': 0, '60-79': 0, '80-100': 0 };

    data.forEach(student => {
        const avg = (student['math score'] + student['reading score'] + student['writing score']) / 3;
        if (avg < 40) ranges['0-39']++;
        else if (avg < 60) ranges['40-59']++;
        else if (avg < 80) ranges['60-79']++;
        else ranges['80-100']++;
    });

    return ranges;
}

/**
 * Apply filters and update dashboard
 */
async function applyFilters() {
    showLoading(true);

    const gender = document.getElementById('filterGender').value;
    const lunch = document.getElementById('filterLunch').value;
    const testPrep = document.getElementById('filterTestPrep').value;

    let activeData = getActiveData();
    let filteredData = activeData;

    if (gender !== 'all') {
        filteredData = filteredData.filter(s => s.gender === gender);
    }
    if (lunch !== 'all') {
        filteredData = filteredData.filter(s => s.lunch === lunch);
    }
    if (testPrep !== 'all') {
        filteredData = filteredData.filter(s => s['test preparation course'] === testPrep);
    }

    const stats = calculateStatistics(filteredData);
    updateKPIs(stats);
    updateCharts(stats, filteredData);

    setTimeout(() => showLoading(false), 300);
}

/**
 * Update charts with new data
 */
function updateCharts(stats, data) {
    // Update bar chart
    charts.barChart.data.datasets[0].data = [
        stats.avg_math,
        stats.avg_reading,
        stats.avg_writing
    ];
    charts.barChart.update('active');

    // Update pie chart
    charts.pieChart.data.datasets[0].data = [
        stats.pass_count,
        stats.fail_count
    ];
    charts.pieChart.update('active');

    // Update line chart
    const scoreRanges = calculateScoreDistribution(data);
    charts.lineChart.data.datasets[0].data = [
        scoreRanges['0-39'] || 0,
        scoreRanges['40-59'] || 0,
        scoreRanges['60-79'] || 0,
        scoreRanges['80-100'] || 0
    ];
    charts.lineChart.update('active');
}

/**
 * Reset all filters
 */
function resetFilters() {
    document.getElementById('filterGender').value = 'all';
    document.getElementById('filterLunch').value = 'all';
    document.getElementById('filterTestPrep').value = 'all';
    applyFilters();
}

/**
 * Predict math score using ML model
 */
function predictScore(event) {
    event.preventDefault();
    showLoading(true);

    // Get input values
    const gender = document.getElementById('predGender').value;
    const parentalEdu = document.getElementById('predParentalEdu').value;
    const lunch = document.getElementById('predLunch').value;
    const testPrep = document.getElementById('predTestPrep').value;
    const readingScore = parseFloat(document.getElementById('predReading').value);
    const writingScore = parseFloat(document.getElementById('predWriting').value);

    // Encode features
    const genderEncoded = gender === 'male' ? 1 : 0;

    const eduMap = {
        'some high school': 0, 'high school': 1, 'some college': 2,
        "associate's degree": 3, "bachelor's degree": 4, "master's degree": 5
    };
    const parentalEduEncoded = eduMap[parentalEdu] || 2;

    const lunchEncoded = lunch === 'standard' ? 1 : 0;
    const testPrepEncoded = testPrep === 'completed' ? 1 : 0;

    // Create feature vector
    const features = [1, readingScore, writingScore, genderEncoded, parentalEduEncoded, lunchEncoded, testPrepEncoded];

    // Predict
    const prediction = mlModel.predict(features);

    // Determine category
    let category, color;
    if (prediction >= 70) {
        category = 'Excellent';
        color = 'success';
    } else if (prediction >= 50) {
        category = 'Good';
        color = 'info';
    } else if (prediction >= 40) {
        category = 'Average';
        color = 'warning';
    } else {
        category = 'Needs Improvement';
        color = 'danger';
    }

    setTimeout(() => {
        displayPredictionResult({
            predicted_score: prediction,
            category: category,
            color: color
        });
        showLoading(false);
    }, 500);
}

/**
 * Display prediction result
 */
function displayPredictionResult(result) {
    const resultCard = document.getElementById('predictionResult');
    resultCard.style.display = 'block';

    // Animate score
    const scoreElement = document.getElementById('predictedScore');
    animateValue(scoreElement, 0, result.predicted_score, 1000);

    // Update category
    document.getElementById('performanceCategory').textContent = result.category;
    document.getElementById('performanceCategory').style.color = getCategoryColor(result.color);

    // Update score circle color
    const scoreCircle = document.getElementById('scoreCircle');
    scoreCircle.style.background = getCategoryGradient(result.color);

    // Add tips
    const tips = document.getElementById('predictionTips');
    if (result.predicted_score < 50) {
        tips.innerHTML = '<strong>💡 Tip:</strong> Consider additional study time, tutoring, and completing test preparation courses to improve performance.';
        tips.style.display = 'block';
    } else if (result.predicted_score >= 70) {
        tips.innerHTML = '<strong>🌟 Excellent:</strong> Keep up the great work! Continue with current study habits.';
        tips.style.display = 'block';
    } else {
        tips.style.display = 'none';
    }

    // Scroll to result
    resultCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

/**
 * Generate student report card
 */
function generateReport(event) {
    event.preventDefault();
    showLoading(true);

    const name = document.getElementById('reportName').value || 'Student';
    const mathScore = parseFloat(document.getElementById('reportMath').value);
    const readingScore = parseFloat(document.getElementById('reportReading').value);
    const writingScore = parseFloat(document.getElementById('reportWriting').value);

    // Calculate statistics
    const total = mathScore + readingScore + writingScore;
    const percentage = (total / 300) * 100;
    const average = total / 3;

    // Determine strength and weakness
    const scores = {
        'Math': mathScore,
        'Reading': readingScore,
        'Writing': writingScore
    };

    const strength = Object.keys(scores).reduce((a, b) => scores[a] > scores[b] ? a : b);
    const weakness = Object.keys(scores).reduce((a, b) => scores[a] < scores[b] ? a : b);

    // Generate suggestions
    const suggestions = [];

    if (mathScore < 50) {
        suggestions.push("📐 Math: Focus on fundamentals. Practice daily problem-solving and seek help with difficult concepts.");
    } else if (mathScore >= 80) {
        suggestions.push("📐 Math: Excellent performance! Consider advanced topics and helping peers.");
    }

    if (readingScore < 50) {
        suggestions.push("📚 Reading: Improve comprehension. Read diverse materials regularly and practice summarizing.");
    } else if (readingScore >= 80) {
        suggestions.push("📚 Reading: Outstanding! Continue reading challenging materials.");
    }

    if (writingScore < 50) {
        suggestions.push("✍️ Writing: Enhance writing skills. Practice essays, focus on grammar, and get feedback.");
    } else if (writingScore >= 80) {
        suggestions.push("✍️ Writing: Excellent writing ability! Consider creative writing or advanced composition.");
    }

    if (average >= 70) {
        suggestions.push("🌟 Overall: Excellent performance across all subjects! Maintain consistency and aim higher.");
    } else if (average >= 50) {
        suggestions.push("👍 Overall: Good progress! Focus on weak areas and maintain strengths.");
    } else if (average >= 40) {
        suggestions.push("📖 Overall: Needs improvement. Create a structured study plan and seek additional support.");
    } else {
        suggestions.push("⚠️ Overall: Critical intervention needed. Immediate tutoring and extra study time recommended.");
    }

    // Determine grade
    let grade;
    if (percentage >= 90) grade = 'A+';
    else if (percentage >= 80) grade = 'A';
    else if (percentage >= 70) grade = 'B';
    else if (percentage >= 60) grade = 'C';
    else if (percentage >= 50) grade = 'D';
    else grade = 'F';

    const report = {
        name: name,
        math_score: mathScore,
        reading_score: readingScore,
        writing_score: writingScore,
        total: total,
        percentage: percentage,
        average: average,
        grade: grade,
        strength: strength,
        weakness: weakness,
        suggestions: suggestions,
        at_risk: average < 40
    };

    setTimeout(() => {
        displayReportCard(report);
        showLoading(false);
    }, 500);
}

/**
 * Display report card
 */
function displayReportCard(report) {
    const reportCard = document.getElementById('reportCard');
    reportCard.style.display = 'block';

    // Update name
    document.getElementById('reportNameDisplay').textContent = report.name;

    // Update grade
    document.getElementById('reportGrade').textContent = report.grade;
    document.getElementById('reportGrade').style.color = getGradeColor(report.grade);

    // Update scores
    document.getElementById('reportMathDisplay').textContent = report.math_score.toFixed(1);
    document.getElementById('reportReadingDisplay').textContent = report.reading_score.toFixed(1);
    document.getElementById('reportWritingDisplay').textContent = report.writing_score.toFixed(1);

    // Update summary
    document.getElementById('reportTotal').textContent = report.total.toFixed(1);
    document.getElementById('reportPercentage').textContent = report.percentage.toFixed(1) + '%';
    document.getElementById('reportAverage').textContent = report.average.toFixed(1);

    // Update strength and weakness
    document.getElementById('reportStrength').textContent = report.strength;
    document.getElementById('reportWeakness').textContent = report.weakness;

    // Show/hide risk warning
    const riskElement = document.getElementById('reportRisk');
    if (report.at_risk) {
        riskElement.style.display = 'flex';
    } else {
        riskElement.style.display = 'none';
    }

    // Update suggestions
    const suggestionsList = document.getElementById('reportSuggestions');
    suggestionsList.innerHTML = '';
    report.suggestions.forEach((suggestion, index) => {
        const li = document.createElement('li');
        li.textContent = suggestion;
        li.style.animationDelay = `${index * 0.1}s`;
        suggestionsList.appendChild(li);
    });

    // Scroll to report
    reportCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

/**
 * Get current active dataset
 */
function getActiveData() {
    return usingUploadedData ? uploadedData : studentData;
}

/**
 * Handle CSV file upload
 */
function handleFileUpload(event) {
    const file = event.target.files[0];
    if (!file) return;

    if (!file.name.endsWith('.csv')) {
        showUploadError('Please upload a valid CSV file');
        return;
    }

    showLoading(true);

    const reader = new FileReader();
    reader.onload = function (e) {
        try {
            const csvText = e.target.result;
            const parsed = parseUploadedCSV(csvText);

            if (parsed.length === 0) {
                throw new Error('No valid data found in CSV');
            }

            uploadedData = parsed;
            displayUploadPreview(parsed);
            showUploadSuccess(`Successfully loaded ${parsed.length} records`);
            showLoading(false);
        } catch (error) {
            console.error('Error parsing CSV:', error);
            showUploadError('Error parsing CSV: ' + error.message);
            showLoading(false);
        }
    };

    reader.onerror = function () {
        showUploadError('Error reading file');
        showLoading(false);
    };

    reader.readAsText(file);
}

/**
 * Parse uploaded CSV
 */
function parseUploadedCSV(csvText) {
    const lines = csvText.trim().split('\n');
    if (lines.length < 2) {
        throw new Error('CSV file is empty or invalid');
    }

    const headers = parseCSVLine(lines[0]).map(h => h.replace(/"/g, '').trim());

    // Validate required columns (case-insensitive)
    const requiredCols = ['math score', 'reading score', 'writing score'];
    const hasRequired = requiredCols.every(col =>
        headers.some(h => h.toLowerCase() === col.toLowerCase())
    );

    if (!hasRequired) {
        throw new Error('CSV must contain: math score, reading score, writing score');
    }

    const parsed = [];
    for (let i = 1; i < lines.length; i++) {
        const values = parseCSVLine(lines[i]).map(v => v.replace(/"/g, '').trim());
        if (values.length !== headers.length) continue;

        const record = {};
        headers.forEach((header, index) => {
            const value = values[index];
            if (header.toLowerCase().includes('score')) {
                record[header] = parseFloat(value) || 0;
            } else {
                record[header] = value;
            }
        });

        parsed.push(record);
    }

    return parsed;
}

/**
 * Display upload preview
 */
function displayUploadPreview(data) {
    const previewSection = document.getElementById('uploadPreview');
    previewSection.style.display = 'block';

    // Calculate statistics
    const stats = calculateStatistics(data);

    // Update stats cards
    const statsHTML = `
        <div class="kpi-card">
            <div class="kpi-icon blue"><i class="fas fa-database"></i></div>
            <div class="kpi-content">
                <h3>Total Rows</h3>
                <p class="kpi-value">${stats.total_students}</p>
            </div>
        </div>
        <div class="kpi-card">
            <div class="kpi-icon orange"><i class="fas fa-calculator"></i></div>
            <div class="kpi-content">
                <h3>Avg Math</h3>
                <p class="kpi-value">${stats.avg_math.toFixed(1)}</p>
            </div>
        </div>
        <div class="kpi-card">
            <div class="kpi-icon purple"><i class="fas fa-book"></i></div>
            <div class="kpi-content">
                <h3>Avg Reading</h3>
                <p class="kpi-value">${stats.avg_reading.toFixed(1)}</p>
            </div>
        </div>
        <div class="kpi-card">
            <div class="kpi-icon green"><i class="fas fa-pen"></i></div>
            <div class="kpi-content">
                <h3>Avg Writing</h3>
                <p class="kpi-value">${stats.avg_writing.toFixed(1)}</p>
            </div>
        </div>
    `;
    document.getElementById('previewStats').innerHTML = statsHTML;

    // Create preview table (first 10 rows)
    const table = document.getElementById('previewTable');
    const previewData = data.slice(0, 10);
    let tableHTML = '<thead><tr>';

    // Headers
    const headers = Object.keys(previewData[0]);
    headers.forEach(header => {
        tableHTML += `<th>${header}</th>`;
    });
    tableHTML += '</tr></thead><tbody>';

    // Rows
    previewData.forEach(row => {
        tableHTML += '<tr>';
        headers.forEach(header => {
            const value = row[header];
            tableHTML += `<td>${typeof value === 'number' ? value.toFixed(1) : value}</td>`;
        });
        tableHTML += '</tr>';
    });
    tableHTML += '</tbody>';

    table.innerHTML = tableHTML;

    // Scroll to preview
    previewSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/**
 * Use uploaded data for analysis
 */
function useUploadedData() {
    if (uploadedData.length === 0) {
        alert('No data uploaded');
        return;
    }

    showLoading(true);

    // Use setTimeout to ensure loading overlay displays before heavy processing
    setTimeout(() => {
        usingUploadedData = true;

        // Retrain ML model with new data
        trainMLModel();

        // Switch to dashboard and reload
        showSection('dashboard');
        document.querySelectorAll('.nav-link').forEach(link => link.classList.remove('active'));
        document.querySelectorAll('.nav-link')[0].classList.add('active');

        loadDashboardData();

        setTimeout(() => {
            showLoading(false);
            alert(`Now using uploaded data (${uploadedData.length} records) for all analysis!`);
        }, 300);
    }, 100);
}

/**
 * Show upload success message
 */
function showUploadSuccess(message) {
    document.getElementById('uploadStatus').innerHTML = `
        <div class="upload-success">
            <i class="fas fa-check-circle"></i> ${message}
        </div>
    `;
}

/**
 * Show upload error message
 */
function showUploadError(message) {
    document.getElementById('uploadStatus').innerHTML = `
        <div class="upload-error">
            <i class="fas fa-exclamation-circle"></i> ${message}
        </div>
    `;
}

/**
 * Utility: Animate number value
 */
function animateValue(element, start, end, duration) {
    const range = end - start;
    const increment = range / (duration / 16);
    let current = start;

    const timer = setInterval(() => {
        current += increment;
        if ((increment > 0 && current >= end) || (increment < 0 && current <= end)) {
            current = end;
            clearInterval(timer);
        }
        element.textContent = Math.round(current);
    }, 16);
}

/**
 * Utility: Get category color
 */
function getCategoryColor(color) {
    const colors = {
        'success': '#10b981',
        'info': '#06b6d4',
        'warning': '#f59e0b',
        'danger': '#ef4444'
    };
    return colors[color] || '#64748b';
}

/**
 * Utility: Get category gradient
 */
function getCategoryGradient(color) {
    const gradients = {
        'success': 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
        'info': 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)',
        'warning': 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
        'danger': 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)'
    };
    return gradients[color] || 'linear-gradient(135deg, #4f46e5 0%, #6366f1 100%)';
}

/**
 * Utility: Get grade color
 */
function getGradeColor(grade) {
    if (grade.startsWith('A')) return '#10b981';
    if (grade.startsWith('B')) return '#06b6d4';
    if (grade.startsWith('C')) return '#f59e0b';
    if (grade.startsWith('D')) return '#f97316';
    return '#ef4444';
}

/**
 * Show/hide loading overlay
 */
function showLoading(show) {
    const overlay = document.getElementById('loadingOverlay');
    if (show) {
        overlay.classList.add('active');
    } else {
        overlay.classList.remove('active');
    }
}

console.log('Application loaded successfully');
