// validation.js - Server-side input validation
var VALID_TYPES = ['Strength', 'Cardio', 'Flexibility', 'HIIT'];
var VALID_DIFFICULTIES = ['Beginner', 'Intermediate', 'Advanced'];

// Validates a workout payload. Returns { valid: bool, errors: [strings] }
function validateWorkout(workout, isPartial) {
    var errors = [];

    // For PUT requests we accept partial updates; for POST we require all fields
    if (!isPartial) {
        if (!workout.name || typeof workout.name !== 'string' || workout.name.trim() === '') {
            errors.push('Field "name" is required and must be a non-empty string.');
        }
        if (!workout.type) {
            errors.push('Field "type" is required.');
        }
        if (!workout.difficulty) {
            errors.push('Field "difficulty" is required.');
        }
        if (workout.duration === undefined || workout.duration === null) {
            errors.push('Field "duration" is required.');
        }
        if (!workout.date) {
            errors.push('Field "date" is required (format: YYYY-MM-DD).');
        }
    }

    // For both POST and PUT, validate the values that ARE present
    if (workout.type !== undefined && VALID_TYPES.indexOf(workout.type) === -1) {
        errors.push('Field "type" must be one of: ' + VALID_TYPES.join(', '));
    }
    if (workout.difficulty !== undefined && VALID_DIFFICULTIES.indexOf(workout.difficulty) === -1) {
        errors.push('Field "difficulty" must be one of: ' + VALID_DIFFICULTIES.join(', '));
    }
    if (workout.duration !== undefined && (isNaN(workout.duration) || workout.duration < 0 || workout.duration > 1000)) {
        errors.push('Field "duration" must be a number between 0 and 1000 (minutes).');
    }
    if (workout.calories !== undefined && (isNaN(workout.calories) || workout.calories < 0)) {
        errors.push('Field "calories" must be a non-negative number.');
    }
    if (workout.exercises !== undefined && (isNaN(workout.exercises) || workout.exercises < 0 || workout.exercises > 100)) {
        errors.push('Field "exercises" must be a number between 0 and 100.');
    }
    if (workout.date !== undefined && !/^\d{4}-\d{2}-\d{2}$/.test(workout.date)) {
        errors.push('Field "date" must be in format YYYY-MM-DD.');
    }

    return {
        valid: errors.length === 0,
        errors: errors
    };
}

exports.validateWorkout = validateWorkout;
exports.VALID_TYPES = VALID_TYPES;
exports.VALID_DIFFICULTIES = VALID_DIFFICULTIES;
