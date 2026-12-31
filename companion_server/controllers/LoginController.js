const { HttpStatusCode } = require("axios");
const User = require("../models/UserModel");
const nodemailer = require('nodemailer')
const fs = require('fs');
const path = require('path');
const ejs = require('ejs');
require('dotenv').config();

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL, // Your email
        pass: process.env.EMAIL_PASSWD, // Your email password or app-specific password
    },
});

function sendVerificationLink(email, id) {
    try {
        // Load the HTML template
        const templatePath = path.join(__dirname.replace('controllers', 'templates'), 'verify_email.ejs');
        const template = fs.readFileSync(templatePath, 'utf-8');

        // Render the template with EJS, replacing placeholders with data
        const renderedHtml = ejs.render(template, { email, id });

        const mailOptions = {
            from: process.env.EMAIL,
            to: process.env.EMAIL_TO_SEND,
            subject: 'Please Verify this Email',
            html: renderedHtml,
        };
        return transporter.sendMail(mailOptions);
    } catch (error) {
        console.log(error);
        return error;
    }

}

const login = async (req, res) => {
    try {
        const { email, name, image } = await req.body;
        if (!email) await res.status(400).json({ error: "email not found" })
        const user = await User.findOne({ email: email });

        if (user) {
            if (user.loggedIn == 2) {
                sendVerificationLink(user.email, user._id);
            }
            return res.status(200).json({ ...user._doc, token: user.getSignedJwtToken() })
        } else {
            const newUser = await User.create({
                name: name,
                email: email,
                role: 2,
                profileImg: image,
                loggedIn: 2
            });

            sendVerificationLink(newUser.email, newUser._id);
            return res.status(200).json({ ...newUser._doc, token: newUser.getSignedJwtToken() });
        }
    } catch (error) {
        console.log(error);
        return res.status(400).json({ error: error })
    }
}

const verifyEmail = async (req, res) => {
    try {
        const id = await req.params.id;
        if (id) {
            const savedUser = await User.findByIdAndUpdate({ _id: id }, { $set: { loggedIn: 1 } });
            return res.status(200).json({ message: 'successfully', statusCode: 200 });
        }
        return res.status(400).json({ message: 'id not found', statusCode: 400 })
    } catch (error) {
        return res.status(400).json({ errorMessage: error, statusCode: 400 });
    }
}

module.exports = { login, verifyEmail }