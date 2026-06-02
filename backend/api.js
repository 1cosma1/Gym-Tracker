// api.js - Express application configuration
var express = require('express');
var cors = require('cors');
var bodyParser = require('body-parser');

var app = express();

// Enable CORS so the frontend (different port) can call the backend
app.use(cors());

// Parse JSON and URL-encoded bodies in requests
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

exports.app = app;
