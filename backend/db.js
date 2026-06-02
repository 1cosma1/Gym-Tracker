// db.js - SQLite database layer using sql.js (pure JS, no native deps)
var initSqlJs = require('sql.js');
var fs = require('fs');
var path = require('path');

var DB_FILE = path.join(__dirname, 'workouts.db');
var db = null;
var SQL = null;

// Saves the in-memory database to disk
function persist() {
    if (!db) return;
    var data = db.export();
    fs.writeFileSync(DB_FILE, Buffer.from(data));
}

// Initialize the database: load from disk if it exists, otherwise create + seed
async function initDb() {
    SQL = await initSqlJs();

    if (fs.existsSync(DB_FILE)) {
        // Load existing database file
        var fileBuffer = fs.readFileSync(DB_FILE);
        db = new SQL.Database(fileBuffer);
        console.log('Database loaded from ' + DB_FILE);
    } else {
        // Create new in-memory database
        db = new SQL.Database();
        console.log('Creating new database at ' + DB_FILE);
    }

    // Create the workouts table if it doesn't exist
    db.run(`
        CREATE TABLE IF NOT EXISTS workouts (
            id          INTEGER PRIMARY KEY AUTOINCREMENT,
            name        TEXT NOT NULL,
            type        TEXT NOT NULL,
            difficulty  TEXT NOT NULL,
            duration    INTEGER NOT NULL,
            calories    INTEGER NOT NULL,
            exercises   INTEGER NOT NULL,
            equipment   TEXT,
            notes       TEXT,
            date        TEXT NOT NULL
        )
    `);

    // Seed if empty
    var countResult = db.exec('SELECT COUNT(*) as count FROM workouts');
    var count = countResult[0].values[0][0];
    if (count === 0) {
        console.log('Seeding database with initial workouts...');
        var seedData = [
            ['Push Day A', 'Strength', 'Intermediate', 60, 450, 6, 'Barbell, Dumbbells, Bench', 'Focus on chest and triceps. Warm up properly.', '2026-05-19'],
            ['Morning Run', 'Cardio', 'Beginner', 30, 300, 1, 'Running shoes', 'Easy pace, 5km route around the park.', '2026-05-18'],
            ['Full Body HIIT', 'HIIT', 'Advanced', 25, 380, 8, 'None (bodyweight)', '40s work / 20s rest. 3 rounds.', '2026-05-17'],
            ['Yoga Flow', 'Flexibility', 'Beginner', 45, 180, 12, 'Mat', 'Relaxing flow, focus on breathing.', '2026-05-16'],
            ['Leg Day', 'Strength', 'Advanced', 75, 550, 7, 'Squat rack, Barbell', 'Heavy squats and deadlifts. Stretch after.', '2026-05-15']
        ];
        var stmt = db.prepare(`
            INSERT INTO workouts (name, type, difficulty, duration, calories, exercises, equipment, notes, date)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);
        seedData.forEach(function (row) { stmt.run(row); });
        stmt.free();
        persist();
    }

    console.log('Database ready.');
}

// Convert the result of db.exec() into an array of plain objects
function rowsFromExec(execResult) {
    if (!execResult || execResult.length === 0) return [];
    var columns = execResult[0].columns;
    return execResult[0].values.map(function (row) {
        var obj = {};
        columns.forEach(function (col, i) { obj[col] = row[i]; });
        return obj;
    });
}

// ---------- CRUD operations ----------

function getAll() {
    var result = db.exec('SELECT * FROM workouts ORDER BY id ASC');
    return rowsFromExec(result);
}

function getById(id) {
    var stmt = db.prepare('SELECT * FROM workouts WHERE id = ?');
    stmt.bind([id]);
    if (stmt.step()) {
        var row = stmt.getAsObject();
        stmt.free();
        return row;
    }
    stmt.free();
    return null;
}

function create(workout) {
    var stmt = db.prepare(`
        INSERT INTO workouts (name, type, difficulty, duration, calories, exercises, equipment, notes, date)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    stmt.run([
        workout.name,
        workout.type,
        workout.difficulty,
        workout.duration,
        workout.calories,
        workout.exercises,
        workout.equipment || '',
        workout.notes || '',
        workout.date
    ]);
    stmt.free();

    // Get the id of the row we just inserted
    var idResult = db.exec('SELECT last_insert_rowid() as id');
    var newId = idResult[0].values[0][0];

    persist();
    return getById(newId);
}

function update(id, workout) {
    var existing = getById(id);
    if (!existing) return null;

    var stmt = db.prepare(`
        UPDATE workouts
        SET name = ?, type = ?, difficulty = ?, duration = ?, calories = ?,
            exercises = ?, equipment = ?, notes = ?, date = ?
        WHERE id = ?
    `);
    stmt.run([
        workout.name !== undefined ? workout.name : existing.name,
        workout.type !== undefined ? workout.type : existing.type,
        workout.difficulty !== undefined ? workout.difficulty : existing.difficulty,
        workout.duration !== undefined ? workout.duration : existing.duration,
        workout.calories !== undefined ? workout.calories : existing.calories,
        workout.exercises !== undefined ? workout.exercises : existing.exercises,
        workout.equipment !== undefined ? workout.equipment : existing.equipment,
        workout.notes !== undefined ? workout.notes : existing.notes,
        workout.date !== undefined ? workout.date : existing.date,
        id
    ]);
    stmt.free();
    persist();
    return getById(id);
}

function remove(id) {
    var existing = getById(id);
    if (!existing) return null;
    var stmt = db.prepare('DELETE FROM workouts WHERE id = ?');
    stmt.run([id]);
    stmt.free();
    persist();
    return existing;
}

// ---------- Statistics queries ----------

function getStats() {
    var totalsResult = db.exec(`
        SELECT
            COUNT(*) as totalWorkouts,
            COALESCE(SUM(duration), 0) as totalMinutes,
            COALESCE(SUM(calories), 0) as totalCalories,
            COALESCE(SUM(exercises), 0) as totalExercises,
            COALESCE(ROUND(AVG(duration), 1), 0) as avgDuration,
            COALESCE(ROUND(AVG(calories), 1), 0) as avgCalories
        FROM workouts
    `);
    var totals = rowsFromExec(totalsResult)[0] || {};

    var byTypeResult = db.exec(`
        SELECT type, COUNT(*) as count, SUM(calories) as totalCalories
        FROM workouts
        GROUP BY type
        ORDER BY count DESC
    `);
    var byType = rowsFromExec(byTypeResult);

    var byDifficultyResult = db.exec(`
        SELECT difficulty, COUNT(*) as count
        FROM workouts
        GROUP BY difficulty
    `);
    var byDifficulty = rowsFromExec(byDifficultyResult);

    return {
        totals: totals,
        byType: byType,
        byDifficulty: byDifficulty
    };
}

// ---------- Exports ----------

exports.initDb = initDb;
exports.getAll = getAll;
exports.getById = getById;
exports.create = create;
exports.update = update;
exports.remove = remove;
exports.getStats = getStats;
