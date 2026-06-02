// run.js - Main server file with CRUD routes + statistics for workouts
var api = require('./api.js').app;
var db = require('./db.js');
var validation = require('./validation.js');

// ---------- Routes ----------

// Root route - simple status endpoint
api.get('/', function (request, response) {
    response.json({
        message: 'Gym Workout Tracker - backend running',
        endpoints: [
            'GET    /workouts',
            'GET    /workouts/:id',
            'POST   /workouts',
            'PUT    /workouts/:id',
            'DELETE /workouts/:id',
            'GET    /stats'
        ]
    });
});

// READ all workouts
api.get('/workouts', function (request, response) {
    try {
        var workouts = db.getAll();
        response.json(workouts);
    } catch (err) {
        response.status(500).json({ error: 'Database error: ' + err.message });
    }
});

// READ one workout by id
api.get('/workouts/:id', function (request, response) {
    var id = parseInt(request.params.id);
    if (isNaN(id)) {
        return response.status(400).json({ error: 'Invalid id - must be a number.' });
    }

    var workout = db.getById(id);
    if (workout) {
        response.json(workout);
    } else {
        response.status(404).json({ error: 'Workout with id ' + id + ' not found.' });
    }
});

// CREATE a new workout
api.post('/workouts', function (request, response) {
    var check = validation.validateWorkout(request.body, false);
    if (!check.valid) {
        return response.status(400).json({ error: 'Validation failed', details: check.errors });
    }

    try {
        var created = db.create(request.body);
        response.status(201).json(created);
    } catch (err) {
        response.status(500).json({ error: 'Database error: ' + err.message });
    }
});

// UPDATE an existing workout by id
api.put('/workouts/:id', function (request, response) {
    var id = parseInt(request.params.id);
    if (isNaN(id)) {
        return response.status(400).json({ error: 'Invalid id - must be a number.' });
    }

    // For PUT we allow partial updates
    var check = validation.validateWorkout(request.body, true);
    if (!check.valid) {
        return response.status(400).json({ error: 'Validation failed', details: check.errors });
    }

    try {
        var updated = db.update(id, request.body);
        if (updated === null) {
            return response.status(404).json({ error: 'Workout with id ' + id + ' not found.' });
        }
        response.json(updated);
    } catch (err) {
        response.status(500).json({ error: 'Database error: ' + err.message });
    }
});

// DELETE a workout by id
api.delete('/workouts/:id', function (request, response) {
    var id = parseInt(request.params.id);
    if (isNaN(id)) {
        return response.status(400).json({ error: 'Invalid id - must be a number.' });
    }

    try {
        var deleted = db.remove(id);
        if (deleted === null) {
            return response.status(404).json({ error: 'Workout with id ' + id + ' not found.' });
        }
        response.json({ message: 'Workout deleted', workout: deleted });
    } catch (err) {
        response.status(500).json({ error: 'Database error: ' + err.message });
    }
});

// STATS - aggregated data for the dashboard
api.get('/stats', function (request, response) {
    try {
        var stats = db.getStats();
        response.json(stats);
    } catch (err) {
        response.status(500).json({ error: 'Database error: ' + err.message });
    }
});

// Start the server only after the database is initialized
var PORT = 3000;
db.initDb().then(function () {
    api.listen(PORT, function () {
        console.log('===========================================');
        console.log('  Gym Tracker backend running on port ' + PORT);
        console.log('  Try: http://localhost:' + PORT + '/workouts');
        console.log('===========================================');
    });
}).catch(function (err) {
    console.error('Failed to initialize database:', err);
    process.exit(1);
});
