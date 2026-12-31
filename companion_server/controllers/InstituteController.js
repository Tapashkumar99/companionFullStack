const institute = require("../models/instituteModel");

// Add a new college
exports.addCollege = async (req, res) => {
    try {
        const newCollege = new institute({
            name: req.body.name,
            city: req.body.city
        });

        await newCollege.save();
        res.status(201).json({ message: 'College added successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// Add multiple colleges
exports.addManyColleges = async (req, res) => {
    try {
        const { colleges } = req.body; // Expecting an array of colleges

        if (!Array.isArray(colleges)) {
            return res.status(400).json({ error: 'colleges must be an array' });
        }

        const newColleges = await institute.insertMany(colleges); // insertMany is used to add multiple entries
        res.status(201).json({ message: 'Colleges added successfully', newColleges });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// Get all colleges
exports.getAllColleges = async (req, res) => {
    try {
        const colleges = await institute.find();
        res.json(colleges);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// Get a specific college by ID
exports.getCollegeById = async (req, res) => {
    try {
        const college = await institute.findById(req.params.id);
        if (!college) {
            return res.status(404).json({ error: 'College not found' });
        }
        res.json(college);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// Update a college by ID
exports.updateCollegeById = async (req, res) => {
    try {
        const college = await institute.findByIdAndUpdate(req.params.id, req.body, { new: true });
        if (!college) {
            return res.status(404).json({ error: 'College not found' });
        }
        res.json({ message: 'College updated successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// Delete a college by ID
exports.deleteCollegeById = async (req, res) => {
    try {
        const college = await institute.findByIdAndDelete(req.params.id);
        if (!college) {
            return res.status(404).json({ error: 'College not found' });
        }
        res.json({ message: 'College deleted successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal server error' });
    }
};
