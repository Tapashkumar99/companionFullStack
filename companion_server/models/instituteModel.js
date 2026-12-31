const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const InstituteSchema = new Schema({
    name: { type: String },
    city: { type: String }
}, {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
    unique: [
        { fields: ['name', 'city'], message: 'Name and city combination already exists.' }
    ]
})

const institute = mongoose.model('institutes', InstituteSchema);
module.exports = institute