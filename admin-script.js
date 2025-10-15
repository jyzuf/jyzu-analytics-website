// Admin Dashboard JavaScript

let planChart, dailyChart;
let currentLimit = 10;

document.addEventListener('DOMContentLoaded', function() {
    initializeAdminDashboard();
});

async function initializeAdminDashboard() {
    showLoading();
    
    try {
        // Load all data
        await Promise.all([
            loadStatistics(),
            loadSignupsTable(),
            loadCharts(),
            loadAnalytics()
        ]);
        
        // Set up event listeners
        setupEventListeners();
        
        // Auto-refresh every 30 seconds
        setInterval(loadStatistics, 30000);
        
    } catch (error) {
        console.error('Error initializing admin dashboard:', error);
        showNotification('Failed to load dashboard data', 'error');
    } finally {
        hideLoading();
    }
}

function setupEventListeners() {
    // Refresh button
    document.getElementById('refresh-btn').addEventListener('click', async () => {
        showLoading();
        try {
            await loadStatistics();
            await loadSignupsTable();
            await loadCharts();
            await loadAnalytics();
            showNotification('Data refreshed successfully', 'success');
        } catch (error) {
            showNotification('Failed to refresh data', 'error');
        } finally {
            hideLoading();
        }
    });

    // Limit selector
    document.getElementById('limit-select').addEventListener('change', (e) => {
        currentLimit = parseInt(e.target.value);
        loadSignupsTable();
    });

    // Export button
    document.getElementById('export-btn').addEventListener('click', exportData);

    // Modal close button
    document.querySelector('.close-btn').addEventListener('click', closeModal);
    document.getElementById('email-modal').addEventListener('click', (e) => {
        if (e.target.id === 'email-modal') {
            closeModal();
        }
    });
}

async function loadStatistics() {
    try {
        const response = await fetch('/api/admin/analytics');
        const data = await response.json();
        
        if (response.ok) {
            updateStatisticsDisplay(data);
        }
    } catch (error) {
        console.error('Error loading statistics:', error);
    }
}

function updateStatisticsDisplay(data) {
    // Update main stats
    const totalClicks = data.totalClicks[0]?.count || 0;
    const uniqueVisitors = data.uniqueVisitors[0]?.count || 0;
    const revenueEstimate = totalClicks * 5; // €5 per signup
    const conversionRate = uniqueVisitors > 0 ? ((totalClicks / uniqueVisitors) * 100).toFixed(1) : 0;

    document.getElementById('total-clicks-admin').textContent = totalClicks;
    document.getElementById('unique-visitors-admin').textContent = uniqueVisitors;
    document.getElementById('revenue-estimate').textContent = `€${revenueEstimate}`;
    document.getElementById('conversion-rate').textContent = `${conversionRate}%`;

    // Update last update time
    document.getElementById('last-update').textContent = new Date().toLocaleString();
}

async function loadSignupsTable() {
    try {
        const response = await fetch(`/api/admin/signups?limit=${currentLimit}`);
        const signups = await response.json();
        
        if (response.ok) {
            populateSignupsTable(signups);
        }
    } catch (error) {
        console.error('Error loading signups:', error);
    }
}

function populateSignupsTable(signups) {
    const tbody = document.getElementById('signups-tbody');
    tbody.innerHTML = '';

    if (signups.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; padding: 2rem; color: var(--text-light);">No signups yet</td></tr>';
        return;
    }

    signups.forEach(signup => {
        const row = document.createElement('tr');
        
        const emailCell = document.createElement('td');
        emailCell.className = 'email-cell';
        emailCell.textContent = signup.email || '-';
        
        const planCell = document.createElement('td');
        planCell.innerHTML = `<span class="plan-cell">${signup.plan || 'N/A'}</span>`;
        
        const instagramCell = document.createElement('td');
        instagramCell.className = 'instagram-cell';
        instagramCell.textContent = signup.instagram || '-';
        
        const ipCell = document.createElement('td');
        ipCell.className = 'ip-cell';
        ipCell.textContent = signup.ip_address || '-';
        
        const dateCell = document.createElement('td');
        dateCell.className = 'date-cell';
        dateCell.textContent = new Date(signup.timestamp).toLocaleString();
        
        const actionCell = document.createElement('td');
        const actionBtn = document.createElement('button');
        actionBtn.className = 'action-btn';
        actionBtn.textContent = 'View';
        actionBtn.addEventListener('click', () => showEmailDetails(signup));
        actionCell.appendChild(actionBtn);
        
        row.appendChild(emailCell);
        row.appendChild(planCell);
        row.appendChild(instagramCell);
        row.appendChild(ipCell);
        row.appendChild(dateCell);
        row.appendChild(actionCell);
        
        tbody.appendChild(row);
    });
}

async function loadCharts() {
    try {
        const response = await fetch('/api/admin/analytics');
        const data = await response.json();
        
        if (response.ok) {
            createPlanChart(data.planDistribution);
            createDailyChart(data.dailySignups);
        }
    } catch (error) {
        console.error('Error loading charts:', error);
    }
}

function createPlanChart(planData) {
    const ctx = document.getElementById('plan-chart').getContext('2d');
    
    if (planChart) {
        planChart.destroy();
    }

    const labels = planData.map(item => item.plan);
    const counts = planData.map(item => item.count);
    
    planChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                data: counts,
                backgroundColor: [
                    '#FF8C42',
                    '#FF69B4',
                    '#9370DB',
                    '#20B2AA',
                    '#32CD32'
                ],
                borderWidth: 2,
                borderColor: '#fff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            aspectRatio: 1,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        padding: 15,
                        usePointStyle: true,
                        font: {
                            size: 12
                        }
                    }
                }
            }
        }
    });
}

function createDailyChart(dailyData) {
    const ctx = document.getElementById('daily-chart').getContext('2d');
    
    if (dailyChart) {
        dailyChart.destroy();
    }

    // Reverse to show chronological order
    const reversedData = dailyData.reverse();
    const labels = reversedData.map(item => new Date(item.date).toLocaleDateString());
    const counts = reversedData.map(item => item.count);
    
    dailyChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Daily Signups',
                data: counts,
                borderColor: '#FF8C42',
                backgroundColor: 'rgba(255, 140, 66, 0.1)',
                borderWidth: 3,
                fill: true,
                tension: 0.4,
                pointBackgroundColor: '#FF8C42',
                pointBorderColor: '#fff',
                pointBorderWidth: 2,
                pointRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            aspectRatio: 2,
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        stepSize: 1
                    }
                },
                x: {
                    ticks: {
                        maxTicksLimit: 7,
                        font: {
                            size: 10
                        }
                    }
                }
            },
            plugins: {
                legend: {
                    display: false
                }
            }
        }
    });
}

async function loadAnalytics() {
    try {
        const response = await fetch('/api/admin/analytics');
        const data = await response.json();
        
        if (response.ok) {
            populateTopPlans(data.planDistribution);
            populateSignupTrends(data.dailySignups);
        }
    } catch (error) {
        console.error('Error loading analytics:', error);
    }
}

function populateTopPlans(planData) {
    const container = document.getElementById('top-plans');
    container.innerHTML = '';

    if (planData.length === 0) {
        container.innerHTML = '<p style="color: var(--text-light); text-align: center;">No data available</p>';
        return;
    }

    planData.slice(0, 5).forEach((plan, index) => {
        const item = document.createElement('div');
        item.className = 'status-item';
        
        const label = document.createElement('span');
        label.className = 'status-label';
        label.textContent = `${index + 1}. ${plan.plan}`;
        
        const value = document.createElement('span');
        value.className = 'status-value';
        value.textContent = `${plan.count} signups`;
        
        item.appendChild(label);
        item.appendChild(value);
        container.appendChild(item);
    });
}

function populateSignupTrends(dailyData) {
    const container = document.getElementById('signup-trends');
    container.innerHTML = '';

    if (dailyData.length === 0) {
        container.innerHTML = '<p style="color: var(--text-light); text-align: center;">No data available</p>';
        return;
    }

    const today = dailyData[0]?.count || 0;
    const yesterday = dailyData[1]?.count || 0;
    const weekTotal = dailyData.slice(0, 7).reduce((sum, day) => sum + day.count, 0);
    
    const trends = [
        { label: 'Today', value: `${today} signups` },
        { label: 'Yesterday', value: `${yesterday} signups` },
        { label: 'This Week', value: `${weekTotal} signups` },
        { label: 'Growth', value: yesterday > 0 ? `${((today - yesterday) / yesterday * 100).toFixed(1)}%` : 'N/A' }
    ];

    trends.forEach(trend => {
        const item = document.createElement('div');
        item.className = 'status-item';
        
        const label = document.createElement('span');
        label.className = 'status-label';
        label.textContent = trend.label;
        
        const value = document.createElement('span');
        value.className = 'status-value';
        value.textContent = trend.value;
        
        item.appendChild(label);
        item.appendChild(value);
        container.appendChild(item);
    });
}

function showEmailDetails(signup) {
    const modal = document.getElementById('email-modal');
    const details = document.getElementById('email-details');
    
    details.innerHTML = `
        <div style="margin-bottom: 1rem;">
            <strong>Email:</strong> ${signup.email || 'N/A'}<br>
            <strong>Plan:</strong> ${signup.plan || 'N/A'}<br>
            <strong>Instagram:</strong> ${signup.instagram || 'N/A'}<br>
            <strong>IP Address:</strong> ${signup.ip_address || 'N/A'}<br>
            <strong>User Agent:</strong> ${signup.user_agent || 'N/A'}<br>
            <strong>Timestamp:</strong> ${new Date(signup.timestamp).toLocaleString()}
        </div>
    `;
    
    modal.classList.add('active');
}

function closeModal() {
    document.getElementById('email-modal').classList.remove('active');
}

function exportData() {
    window.open('/api/admin/export', '_blank');
}

function showLoading() {
    document.getElementById('loading-overlay').classList.add('active');
}

function hideLoading() {
    document.getElementById('loading-overlay').classList.remove('active');
}

function showNotification(message, type = 'success') {
    // Remove existing notifications
    const existingNotifications = document.querySelectorAll('.notification');
    existingNotifications.forEach(notification => notification.remove());
    
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: ${type === 'success' ? '#28a745' : '#dc3545'};
        color: white;
        padding: 15px 20px;
        border-radius: 10px;
        box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
        z-index: 10000;
        transform: translateX(100%);
        transition: transform 0.3s ease;
        max-width: 300px;
        font-weight: 500;
    `;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    // Animate in
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 100);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        notification.style.transform = 'translateX(100%)';
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 5000);
}
