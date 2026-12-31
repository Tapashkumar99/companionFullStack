const { sendFCMMessage } = require("../helper/firebaseAdmin");

const pushNotification = async (req, res) => {
    try {
        const { fcmTokens, message, title, image, screen, id } = await req.body;
        // console.log(fcmTokens, message, title, image, screen, id.toString());

        if (fcmTokens.length === 0 || message === '' || title === '') return res.status(400).json({ error: 'fcmTokens or message or title not found' });
        const payload = {
            title: title,
            body: message,
            imageUrl: image ?? 'https://companion-s3-bucket.s3.ap-south-1.amazonaws.com/news/d918d3fa-f3ab-45f4-aa8c-baaf399ddc7f.png',
            screen: screen ?? null,
            id: id ? id.toString() : null
        }
        await sendFCMMessage(fcmTokens, payload, res);
        return res.status(200).json({ message: 'notification sent successfully' })
    } catch (error) {
        res.status(400)
    }
}

module.exports = { pushNotification }