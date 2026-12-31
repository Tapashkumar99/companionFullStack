const { default: mongoose } = require("mongoose");


const viewLogSchema = new mongoose.Schema({
    newsId: mongoose.Schema.Types.ObjectId,
    viewTime: { type: Date, default: Date.now },
});

module.exports = mongoose.model('ViewLog', viewLogSchema);
