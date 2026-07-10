'use strict';
const fs = require('fs');
const csvParser = require('csv-parser');

/**
 * Parse a CSV file from disk and return array of row objects
 * @param {string} filePath - absolute path to CSV file
 * @returns {Promise<object[]>}
 */
const parseCSV = (filePath) => {
  return new Promise((resolve, reject) => {
    const results = [];
    fs.createReadStream(filePath)
      .pipe(csvParser())
      .on('data', (row) => results.push(row))
      .on('end', () => resolve(results))
      .on('error', (err) => reject(err));
  });
};

/**
 * Parse a CSV buffer (from multer memory storage)
 * @param {Buffer} buffer
 * @returns {Promise<object[]>}
 */
const parseCSVBuffer = (buffer) => {
  return new Promise((resolve, reject) => {
    const { Readable } = require('stream');
    const results = [];
    const stream = Readable.from(buffer.toString());
    stream
      .pipe(csvParser())
      .on('data', (row) => results.push(row))
      .on('end', () => resolve(results))
      .on('error', (err) => reject(err));
  });
};

module.exports = { parseCSV, parseCSVBuffer };
