// app.js - Vue.js application: CRUD + search/filter/sort + dashboard charts

var API_URL = 'http://localhost:3000';

var typeChartInstance = null;
var difficultyChartInstance = null;

var app = new Vue({
    el: '#app',
    data: {
        // Data from backend
        workouts: [],
        stats: null,

        // Form state
        form: getEmptyForm(),
        editingId: null,

        // Feedback
        status: '',
        errors: [],

        // Search / filter / sort
        filters: {
            search: '',
            type: '',
            difficulty: '',
            sortBy: 'id',
            sortOrder: 'asc'
        }
    },

    computed: {
        // Returns workouts after applying filters and sorting
        filteredWorkouts: function () {
            var result = this.workouts.slice();
            var f = this.filters;

            // Search by name (case-insensitive)
            if (f.search && f.search.trim() !== '') {
                var q = f.search.toLowerCase();
                result = result.filter(function (w) {
                    return w.name.toLowerCase().indexOf(q) !== -1;
                });
            }

            // Filter by type
            if (f.type) {
                result = result.filter(function (w) { return w.type === f.type; });
            }

            // Filter by difficulty
            if (f.difficulty) {
                result = result.filter(function (w) { return w.difficulty === f.difficulty; });
            }

            // Sort
            result.sort(function (a, b) {
                var va = a[f.sortBy];
                var vb = b[f.sortBy];
                if (typeof va === 'string') {
                    return f.sortOrder === 'asc' ? va.localeCompare(vb) : vb.localeCompare(va);
                }
                return f.sortOrder === 'asc' ? va - vb : vb - va;
            });

            return result;
        }
    },

    created: function () {
        this.loadWorkouts();
        this.loadStats();
    },

    methods: {

        // ---------- READ ----------
        loadWorkouts: function () {
            var self = this;
            axios.get(API_URL + '/workouts')
                .then(function (response) {
                    self.workouts = response.data;
                })
                .catch(function (error) {
                    self.showError('Error loading workouts', [error.message]);
                });
        },

        loadStats: function () {
            var self = this;
            axios.get(API_URL + '/stats')
                .then(function (response) {
                    self.stats = response.data;
                    // Render charts after the DOM updates
                    self.$nextTick(function () { self.renderCharts(); });
                })
                .catch(function (error) {
                    console.error('Error loading stats:', error);
                });
        },

        // ---------- CREATE / UPDATE ----------
        saveWorkout: function () {
            var self = this;

            // Client-side validation
            if (!this.form.name || this.form.name.trim() === '') {
                this.showError('Validation failed', ['Name is required.']);
                return;
            }
            if (!this.form.date) {
                this.showError('Validation failed', ['Date is required.']);
                return;
            }

            if (this.editingId === null) {
                // CREATE (POST)
                axios.post(API_URL + '/workouts', this.form)
                    .then(function (response) {
                        self.showSuccess('Workout #' + response.data.id + ' added successfully.');
                        self.resetForm();
                        self.loadWorkouts();
                        self.loadStats();
                    })
                    .catch(function (error) { self.handleApiError(error); });
            } else {
                // UPDATE (PUT)
                axios.put(API_URL + '/workouts/' + this.editingId, this.form)
                    .then(function (response) {
                        self.showSuccess('Workout #' + response.data.id + ' updated successfully.');
                        self.resetForm();
                        self.loadWorkouts();
                        self.loadStats();
                    })
                    .catch(function (error) { self.handleApiError(error); });
            }
        },

        // ---------- EDIT ----------
        editWorkout: function (workout) {
            // Clone values into the form
            this.form = {
                name: workout.name,
                type: workout.type,
                difficulty: workout.difficulty,
                duration: workout.duration,
                calories: workout.calories,
                exercises: workout.exercises,
                equipment: workout.equipment,
                notes: workout.notes,
                date: workout.date
            };
            this.editingId = workout.id;
            this.showSuccess('Editing workout #' + workout.id + '. Make changes and click Update.');
            window.scrollTo({ top: document.querySelector('.form-section').offsetTop - 20, behavior: 'smooth' });
        },

        // ---------- DELETE ----------
        deleteWorkout: function (id) {
            if (!confirm('Are you sure you want to delete workout #' + id + '?')) return;

            var self = this;
            axios.delete(API_URL + '/workouts/' + id)
                .then(function () {
                    self.showSuccess('Workout #' + id + ' was deleted.');
                    if (self.editingId === id) self.resetForm();
                    self.loadWorkouts();
                    self.loadStats();
                })
                .catch(function (error) { self.handleApiError(error); });
        },

        // ---------- Helpers ----------
        resetForm: function () {
            this.form = getEmptyForm();
            this.editingId = null;
        },

        clearFilters: function () {
            this.filters = {
                search: '',
                type: '',
                difficulty: '',
                sortBy: 'id',
                sortOrder: 'asc'
            };
        },

        showSuccess: function (msg) {
            this.status = msg;
            this.errors = [];
        },

        showError: function (msg, errors) {
            this.status = msg;
            this.errors = errors || [];
        },

        handleApiError: function (error) {
            if (error.response && error.response.data) {
                this.showError(
                    error.response.data.error || 'API error',
                    error.response.data.details || []
                );
            } else {
                this.showError('Network error', [error.message]);
            }
        },

        // ---------- Charts ----------
        renderCharts: function () {
            if (!this.stats) return;

            // Pie chart - by type
            var typeCtx = document.getElementById('typeChart');
            if (typeCtx) {
                if (typeChartInstance) typeChartInstance.destroy();
                typeChartInstance = new Chart(typeCtx, {
                    type: 'doughnut',
                    data: {
                        labels: this.stats.byType.map(function (t) { return t.type; }),
                        datasets: [{
                            data: this.stats.byType.map(function (t) { return t.count; }),
                            backgroundColor: ['#e74c3c', '#3498db', '#9b59b6', '#e67e22']
                        }]
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: { legend: { position: 'bottom' } }
                    }
                });
            }

            // Bar chart - by difficulty
            var diffCtx = document.getElementById('difficultyChart');
            if (diffCtx) {
                if (difficultyChartInstance) difficultyChartInstance.destroy();
                difficultyChartInstance = new Chart(diffCtx, {
                    type: 'bar',
                    data: {
                        labels: this.stats.byDifficulty.map(function (d) { return d.difficulty; }),
                        datasets: [{
                            label: 'Number of workouts',
                            data: this.stats.byDifficulty.map(function (d) { return d.count; }),
                            backgroundColor: ['#2ecc71', '#f39c12', '#e74c3c']
                        }]
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: { legend: { display: false } },
                        scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } }
                    }
                });
            }
        }
    }
});

function getEmptyForm() {
    return {
        name: '',
        type: 'Strength',
        difficulty: 'Beginner',
        duration: 30,
        calories: 0,
        exercises: 0,
        equipment: '',
        notes: '',
        date: new Date().toISOString().split('T')[0]
    };
}
