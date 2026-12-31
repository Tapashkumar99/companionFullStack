const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const NotificationSchema = new Schema({
    user: { type: Schema.Types.ObjectId, ref: 'User' },
    id: { type: String },
    screen: { type: String },
    notificationType: { type: Number, default: 1 }, // default 1: general notification, 2: notification for questions asked 3:and 4 for only him notification for reply given
    message: { type: String },
    isDeleted: { type: Number, default: 1 },
    imageUrl: { type: String }
}, {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
})

const Notification = mongoose.model('Notifications', NotificationSchema);
module.exports = Notification