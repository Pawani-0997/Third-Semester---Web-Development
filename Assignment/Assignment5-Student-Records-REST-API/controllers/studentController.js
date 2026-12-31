const mongoose = require('mongoose');
const Student = require('../models/Student');

exports.createStudent = async (req, res) => {
  try {
    const student = await Student.create(req.body);
    res.status(201).json({ message: 'Student created successfully.', student });
  } catch (error) {
    if (error.code === 11000) return res.status(400).json({ message: 'A student with this email already exists.' });
    if (error.name === 'ValidationError') return res.status(400).json({ message: error.message });
    res.status(500).json({ message: 'Unable to create student.', error: error.message });
  }
};

exports.getStudents = async (req, res) => {
  try {
    const filter = {};
    if (req.query.minAge !== undefined) {
      const minAge = Number(req.query.minAge);
      if (!Number.isFinite(minAge)) return res.status(400).json({ message: 'minAge must be a valid number.' });
      filter.age = { $gte: minAge };
    }
    const students = await Student.find(filter).sort({ createdAt: -1 });
    res.json(students);
  } catch (error) { res.status(500).json({ message: 'Unable to fetch students.', error: error.message }); }
};

exports.getStudentById = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid student ID.' });
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ message: 'Student not found.' });
    res.json(student);
  } catch (error) { res.status(500).json({ message: 'Unable to fetch student.', error: error.message }); }
};

exports.updateStudent = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid student ID.' });
    const student = await Student.findByIdAndUpdate(req.params.id, { $set: req.body }, {
      new: true, runValidators: true, context: 'query'
    });
    if (!student) return res.status(404).json({ message: 'Student not found.' });
    res.json({ message: 'Student updated successfully.', student });
  } catch (error) {
    if (error.code === 11000) return res.status(400).json({ message: 'A student with this email already exists.' });
    if (error.name === 'ValidationError') return res.status(400).json({ message: error.message });
    res.status(500).json({ message: 'Unable to update student.', error: error.message });
  }
};

exports.deleteStudent = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid student ID.' });
    const student = await Student.findByIdAndDelete(req.params.id);
    if (!student) return res.status(404).json({ message: 'Student not found.' });
    res.json({ message: 'Student deleted successfully.', student });
  } catch (error) { res.status(500).json({ message: 'Unable to delete student.', error: error.message }); }
};
