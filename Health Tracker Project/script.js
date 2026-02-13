// Health Tracker Application
class HealthTracker {
    constructor() {
        this.data = this.loadData();
        this.init();
    }

    init() {
        // Detect current page and initialize accordingly
        const currentPage = this.getCurrentPage();
        
        if (currentPage === 'dashboard') {
            this.updateDashboard();
            this.setupChart();
        } else if (currentPage === 'history') {
            this.updateHistory();
            // Setup history filter
            const filter = document.getElementById('history-filter');
            if (filter) {
                filter.addEventListener('change', () => {
                    this.updateHistory();
                });
            }
        }
        // Track page doesn't need special initialization
    }

    getCurrentPage() {
        const path = window.location.pathname;
        if (path.includes('dashboard.html') || path.includes('dashboard')) {
            return 'dashboard';
        } else if (path.includes('track.html') || path.includes('track')) {
            return 'track';
        } else if (path.includes('history.html') || path.includes('history')) {
            return 'history';
        }
        // Default to dashboard if index.html
        return 'dashboard';
    }

    loadData() {
        const saved = localStorage.getItem('healthTrackerData');
        return saved ? JSON.parse(saved) : {};
    }

    saveData() {
        localStorage.setItem('healthTrackerData', JSON.stringify(this.data));
    }

    getTodayKey() {
        return new Date().toISOString().split('T')[0];
    }

    getTodayData() {
        const today = this.getTodayKey();
        if (!this.data[today]) {
            this.data[today] = {
                water: 0,
                steps: 0,
                calories: 0,
                weight: null,
                exercises: [],
                sleep: null,
                mood: null
            };
        }
        return this.data[today];
    }

    // Navigation is now handled by HTML links, no JavaScript needed

    updateDashboard() {
        const today = this.getTodayData();
        
        document.getElementById('water-stat').textContent = today.water || 0;
        document.getElementById('steps-stat').textContent = today.steps || 0;
        document.getElementById('calories-stat').textContent = today.calories || 0;
        document.getElementById('weight-stat').textContent = today.weight ? `${today.weight} kg` : '--';
    }

    trackWater() {
        const input = document.getElementById('water-input');
        const amount = parseInt(input.value) || 1;
        const today = this.getTodayData();
        today.water = (today.water || 0) + amount;
        this.saveData();
        this.updateDashboard();
        input.value = 1;
        this.showNotification(`Added ${amount} glass${amount > 1 ? 'es' : ''} of water! 💧`);
    }

    trackSteps() {
        const input = document.getElementById('steps-input');
        const steps = parseInt(input.value);
        if (!steps || steps <= 0) {
            alert('Please enter a valid number of steps');
            return;
        }
        const today = this.getTodayData();
        today.steps = (today.steps || 0) + steps;
        this.saveData();
        this.updateDashboard();
        input.value = '';
        this.showNotification(`Added ${steps} steps! 👣`);
    }

    trackCalories() {
        const input = document.getElementById('calories-input');
        const calories = parseInt(input.value);
        if (!calories || calories <= 0) {
            alert('Please enter a valid number of calories');
            return;
        }
        const today = this.getTodayData();
        today.calories = (today.calories || 0) + calories;
        this.saveData();
        this.updateDashboard();
        input.value = '';
        this.showNotification(`Added ${calories} calories! 🔥`);
    }

    trackWeight() {
        const input = document.getElementById('weight-input');
        const weight = parseFloat(input.value);
        if (!weight || weight <= 0) {
            alert('Please enter a valid weight');
            return;
        }
        const today = this.getTodayData();
        today.weight = weight;
        this.saveData();
        this.updateDashboard();
        input.value = '';
        this.showNotification(`Weight recorded: ${weight} kg ⚖️`);
    }

    trackExercise() {
        const nameInput = document.getElementById('exercise-name');
        const durationInput = document.getElementById('exercise-duration');
        const name = nameInput.value.trim();
        const duration = parseInt(durationInput.value);

        if (!name || !duration || duration <= 0) {
            alert('Please enter exercise name and duration');
            return;
        }

        const today = this.getTodayData();
        if (!today.exercises) {
            today.exercises = [];
        }
        today.exercises.push({ name, duration, timestamp: new Date().toISOString() });
        this.saveData();
        nameInput.value = '';
        durationInput.value = '';
        this.showNotification(`Exercise logged: ${name} for ${duration} minutes! 🏃`);
    }

    trackSleep() {
        const input = document.getElementById('sleep-hours');
        const hours = parseFloat(input.value);
        if (!hours || hours <= 0 || hours > 24) {
            alert('Please enter a valid number of hours (0-24)');
            return;
        }
        const today = this.getTodayData();
        today.sleep = hours;
        this.saveData();
        input.value = '';
        this.showNotification(`Sleep recorded: ${hours} hours 😴`);
    }

    trackMood(mood) {
        const today = this.getTodayData();
        today.mood = mood;
        this.saveData();
        this.showNotification(`Mood recorded: ${mood}`);
    }

    updateHistory() {
        const filter = document.getElementById('history-filter').value;
        const historyList = document.getElementById('history-list');
        historyList.innerHTML = '';

        const sortedDates = Object.keys(this.data).sort((a, b) => new Date(b) - new Date(a));
        
        if (sortedDates.length === 0) {
            historyList.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-icon">📊</div>
                    <p>No health records yet. Start tracking your health!</p>
                </div>
            `;
            return;
        }

        sortedDates.forEach(date => {
            const dayData = this.data[date];
            const dateObj = new Date(date);
            const formattedDate = dateObj.toLocaleDateString('en-US', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
            });

            // Water
            if ((filter === 'all' || filter === 'water') && dayData.water > 0) {
                this.addHistoryItem(historyList, '💧', 'Water', `${dayData.water} glasses`, formattedDate, date, 'water');
            }

            // Steps
            if ((filter === 'all' || filter === 'steps') && dayData.steps > 0) {
                this.addHistoryItem(historyList, '👣', 'Steps', `${dayData.steps} steps`, formattedDate, date, 'steps');
            }

            // Calories
            if ((filter === 'all' || filter === 'calories') && dayData.calories > 0) {
                this.addHistoryItem(historyList, '🔥', 'Calories', `${dayData.calories} kcal`, formattedDate, date, 'calories');
            }

            // Weight
            if ((filter === 'all' || filter === 'weight') && dayData.weight) {
                this.addHistoryItem(historyList, '⚖️', 'Weight', `${dayData.weight} kg`, formattedDate, date, 'weight');
            }

            // Exercises
            if ((filter === 'all' || filter === 'exercise') && dayData.exercises && dayData.exercises.length > 0) {
                dayData.exercises.forEach((exercise, index) => {
                    const time = new Date(exercise.timestamp).toLocaleTimeString('en-US', { 
                        hour: '2-digit', 
                        minute: '2-digit' 
                    });
                    this.addHistoryItem(
                        historyList, 
                        '🏃', 
                        exercise.name, 
                        `${exercise.duration} min`, 
                        `${formattedDate} at ${time}`, 
                        date, 
                        'exercise',
                        index
                    );
                });
            }

            // Sleep
            if ((filter === 'all' || filter === 'sleep') && dayData.sleep) {
                this.addHistoryItem(historyList, '😴', 'Sleep', `${dayData.sleep} hours`, formattedDate, date, 'sleep');
            }

            // Mood
            if ((filter === 'all' || filter === 'mood') && dayData.mood) {
                this.addHistoryItem(historyList, dayData.mood, 'Mood', dayData.mood, formattedDate, date, 'mood');
            }
        });
    }

    addHistoryItem(container, icon, title, value, date, dateKey, type, index = null) {
        const item = document.createElement('div');
        item.className = 'history-item';
        item.innerHTML = `
            <div class="history-item-content">
                <div class="history-icon">${icon}</div>
                <div class="history-details">
                    <h4>${title}</h4>
                    <p>${date}</p>
                </div>
            </div>
            <div style="display: flex; align-items: center; gap: 15px;">
                <span class="history-value">${value}</span>
                <button class="delete-btn" onclick="healthTracker.deleteRecord('${dateKey}', '${type}', ${index !== null ? index : 'null'})">Delete</button>
            </div>
        `;
        container.appendChild(item);
    }

    deleteRecord(dateKey, type, index) {
        if (!confirm('Are you sure you want to delete this record?')) {
            return;
        }

        if (!this.data[dateKey]) {
            return;
        }

        if (type === 'exercise' && index !== null) {
            this.data[dateKey].exercises.splice(index, 1);
            if (this.data[dateKey].exercises.length === 0) {
                this.data[dateKey].exercises = [];
            }
        } else {
            this.data[dateKey][type] = type === 'exercises' ? [] : null;
        }

        // Remove date entry if empty
        const isEmpty = Object.values(this.data[dateKey]).every(val => 
            val === null || val === 0 || (Array.isArray(val) && val.length === 0)
        );
        if (isEmpty) {
            delete this.data[dateKey];
        }

        this.saveData();
        this.updateHistory();
        this.updateDashboard();
    }

    setupChart() {
        const ctx = document.getElementById('weeklyChart');
        if (!ctx) return;

        const last7Days = [];
        const waterData = [];
        const stepsData = [];
        const caloriesData = [];

        for (let i = 6; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            const dateKey = date.toISOString().split('T')[0];
            const dayData = this.data[dateKey] || {};
            
            last7Days.push(date.toLocaleDateString('en-US', { weekday: 'short' }));
            waterData.push(dayData.water || 0);
            stepsData.push(dayData.steps || 0);
            caloriesData.push(dayData.calories || 0);
        }

        new Chart(ctx, {
            type: 'line',
            data: {
                labels: last7Days,
                datasets: [
                    {
                        label: 'Water (glasses)',
                        data: waterData,
                        borderColor: '#0f766e',
                        backgroundColor: 'rgba(15, 118, 110, 0.08)',
                        tension: 0.4,
                        fill: true
                    },
                    {
                        label: 'Steps',
                        data: stepsData,
                        borderColor: '#14b8a6',
                        backgroundColor: 'rgba(20, 184, 166, 0.08)',
                        tension: 0.4,
                        fill: true,
                        yAxisID: 'y1'
                    },
                    {
                        label: 'Calories',
                        data: caloriesData,
                        borderColor: '#f59e0b',
                        backgroundColor: 'rgba(245, 158, 11, 0.08)',
                        tension: 0.4,
                        fill: true,
                        yAxisID: 'y1'
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        display: true,
                        position: 'top'
                    },
                    title: {
                        display: true,
                        text: 'Last 7 Days Overview'
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        title: {
                            display: true,
                            text: 'Water (glasses)'
                        }
                    },
                    y1: {
                        type: 'linear',
                        display: true,
                        position: 'right',
                        beginAtZero: true,
                        title: {
                            display: true,
                            text: 'Steps & Calories'
                        },
                        grid: {
                            drawOnChartArea: false
                        }
                    }
                }
            }
        });
    }

    showNotification(message) {
        // Simple notification - could be enhanced with a toast library
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #0f766e;
            color: white;
            padding: 15px 25px;
            border-radius: 10px;
            box-shadow: 0 10px 25px rgba(15, 118, 110, 0.25);
            z-index: 1000;
            animation: slideIn 0.3s ease;
        `;
        notification.textContent = message;
        document.body.appendChild(notification);

        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }
}

// Helper functions for button clicks
function addWater(change) {
    const input = document.getElementById('water-input');
    const current = parseInt(input.value) || 1;
    const newValue = Math.max(1, Math.min(10, current + change));
    input.value = newValue;
}

function trackWater() {
    healthTracker.trackWater();
}

function trackSteps() {
    healthTracker.trackSteps();
}

function trackCalories() {
    healthTracker.trackCalories();
}

function trackWeight() {
    healthTracker.trackWeight();
}

function trackExercise() {
    healthTracker.trackExercise();
}

function trackSleep() {
    healthTracker.trackSleep();
}

function trackMood(mood) {
    healthTracker.trackMood(mood);
}

// Initialize app
let healthTracker;
document.addEventListener('DOMContentLoaded', () => {
    healthTracker = new HealthTracker();

    // Add CSS animation for notifications
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from {
                transform: translateX(400px);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
        @keyframes slideOut {
            from {
                transform: translateX(0);
                opacity: 1;
            }
            to {
                transform: translateX(400px);
                opacity: 0;
            }
        }
    `;
    document.head.appendChild(style);
});
