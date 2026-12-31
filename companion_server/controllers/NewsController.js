const moment = require("moment");
const { postImageUrl, getImageUrl, deleteImage } = require("../helper/s3_bucket");
const News = require("../models/News");
const Notification = require("../models/NotificationModel");
const User = require("../models/UserModel");

const addNews = async (req, res, next) => {
    try {
        const data = await req.body;
        const { _id } = req.user;
        // console.log(data);
        // return;

        if (!data) return res.status(400).json({ error: 'something went wrong', statusCode: 400 });
        const newNews = await News.create({
            author: _id,
            content: data.news,
            imageUrl: data.image,
            s3Url: `https://companion-7656.s3.ap-south-1.amazonaws.com/${data.image}`,
            title: data.title,
            category: data.category,
            redirect: data.redirect,
            buttonText: data.button_text,
            buttonLink: data.button_link,
            tag: data.tag.length > 0 ? data.tag : null,
            startAge: data.startAge,
            endAge: data.endAge,
            city: data.city,
            classes: data.classes,
            gender: data.gender,
            reservationSpecific: data.reservationSpecific,
            ageCategory: data.ageCategory,
            classSpecific: data.classSpecific,
            carrierSpecific: data.carrierSpecific,
            citySpecific: data.citySpecific,
            genderSpecific: data.genderSpecific,
            schoolSpecific: data.schoolSpecific,
            expiresAt: data.expiresAt,
            hashTag: data.hashTag
        })

        const newNotification = await Notification.create({
            screen: 'NewsDetails',
            id: newNews._id,
            message: newNews.title,
            notificationType: 1,
            imageUrl: newNews.s3Url
        });



        let condition = {}


        condition['$and'] = [];
        condition['$and'].push({ fcmToken: { $exists: true, $ne: null } })

        // Handle category
        if (newNews.category && newNews.category !== '' && newNews.category != 'All') {
            condition['$and'].push({ category: { $regex: newNews.category, $options: 'i' } });
        }

        // Handle studyingIn
        if (newNews.studyingIn && newNews.studyingIn !== '') {
            condition['$and'].push({ studyingIn: { $regex: newNews.studyingIn, $options: 'i' } });
        }

        // Handle gender
        if (newNews.gender && newNews.gender !== '') {
            condition['$and'].push({ gender: { $regex: newNews.gender, $options: 'i' } });
        }

        // Handle loginType
        if (newNews.loginType && newNews.loginType !== '') {
            condition['$and'].push({ loginType: { $regex: newNews.loginType, $options: 'i' } });
        }

        // Handle city
        if (newNews.city && newNews.city !== '') {
            condition['$and'].push({
                $or: [
                    { schoolCity: { $regex: newNews.city, $options: 'i' } },
                    { collegeCity: { $regex: newNews.city, $options: 'i' } }
                ]
            });
        }

        // Handle tags
        if (newNews.tag && newNews.tag !== '') {
            condition['$and'].push({ listOfInterest: { $in: newNews.tag } });
        }

        // If $and is empty, delete it to avoid unnecessary queries
        if (condition['$and'].length === 0) {
            delete condition['$and'];
        }

        const usersFcmTokens = await User.find(condition).select('fcmToken');
        const fcmTokens = usersFcmTokens.map(user => user.fcmToken);
        // Prepare the update operation
        const update = {
            $push: {
                notifications: {
                    $each: [newNotification._id]
                }
            }
        };

        await User.updateMany({ fcmToken: { $in: fcmTokens } }, update);
        req.body["fcmTokens"] = fcmTokens;
        req.body["title"] = "📰 Breaking News: Unfold Now! 🚨";
        req.body["message"] = newNews.title;
        req.body["image"] = newNews.s3Url;
        req.body['screen'] = 'NewsDetails'
        req.body['id'] = newNews._id
        next();

    } catch (error) {
        console.log(error);
        res.status(404).json({ error: "Sorry unable to add news", statusCode: 404 })
    }

}

const getNews = async (req, res) => {
    try {
        const allNews = await News.find({ isDeleted: 1 }).populate('author').populate('tag').exec()
        if (allNews && allNews.length > 0) {
            return res.status(200).json(allNews)
        }
        return res.status(200).json([])
    } catch (error) {
        console.log(error)
        return res.status(400).json({ error: error, statusCode: 400 })
    }
}

const getImageUrlNew = async (req, res) => {
    try {
        const { url } = await req.body;
        const news = await News.findOne({ s3Url: url })
        if (news) {
            const newUrl = await getImageUrl(news.imageUrl);
            const updatedNews = await News.updateOne({ s3Url: url }, { $set: { s3Url: newUrl } });
            return res.status(200).json({ message: 'successfully updated', statusCode: 200 })
        }

    } catch (error) {
        console.log(error)
        return res.status(400).json({ error: error, statusCode: 400 })
    }
}


const editNews = async (req, res) => {
    try {
        const data = await req.body;
        const { _id } = req.user;
        const { id } = await req.params;
        let updatedNews = {};
        if (!data) return res.status(400).json({ error: 'nothing to update', statusCode: 400 });
        if (data.news) {
            updatedNews['content'] = data.news;
        }
        if (data.image) {
            updatedNews['imageUrl'] = data.image
            updatedNews['s3Url'] = `https://companion-7656.s3.ap-south-1.amazonaws.com/${data.image}`
        }
        if (data.title) {
            updatedNews['title'] = data.title
        }
        if (data.button_text) {
            updatedNews['buttonText'] = data.button_text
        }
        if (data.button_link) {
            updatedNews['buttonLink'] = data.button_link
        }
        updatedNews['tag'] = data.tag.length > 0 ? data.tag : null;
        updatedNews['category'] = data.category;
        updatedNews["startAge"] = data.startAge;
        updatedNews["endAge"] = data.endAge;
        updatedNews["city"] = data.city;
        updatedNews["classes"] = data.classes;
        updatedNews["gender"] = data.gender;
        updatedNews["reservationSpecific"] = data.reservationSpecific;
        updatedNews["ageCategory"] = data.ageCategory;
        updatedNews["classSpecific"] = data.classSpecific;
        updatedNews["carrierSpecific"] = data.carrierSpecific;
        updatedNews["citySpecific"] = data.citySpecific;
        updatedNews["genderSpecific"] = data.genderSpecific;
        updatedNews["schoolSpecific"] = data.schoolSpecific;
        updatedNews["expiresAt"] = data.expiresAt;
        updatedNews["redirect"] = data.redirect;
        updatedNews["hashTag"] = data.hashTag;
        // console.log(updatedNews.length)
        // console.log(data);
        if (id && Object.keys(updatedNews).length > 0) {
            const updatedData = await News.updateOne({ _id: id }, { $set: updatedNews });
            if (updatedData.s3Url) {
                await Notification.updateOne({ id: id }, { $set: { imageUrl: updatedData.s3Url } });
            }
            return res.status(200).json({ message: 'successfully updated' });
        }
        return res.status(400).json({ error: 'nothing to update', statusCode: 400 });
    } catch (error) {
        console.log(error);
        return res.status(400).json({ error: error, statusCode: 400 });
    }
}

const getParticularNews = async (req, res) => {
    try {
        const id = await req.params.id;
        if (id) {
            const news = await News.findById({ _id: id }).populate('author').populate('tag').exec();
            return res.status(200).json(news)
        }
        return res.status(400).json({ error: 'Id not found', statusCode: 400 });
    } catch (error) {
        console.log(error);
        return res.status(400).json({ error: error, statusCode: 400 });
    }
}

const deleteNews = async (req, res) => {
    try {
        const id = await req.params.id;
        if (id) {
            const oldNews = await News.findById(id);
            await oldNews.deleteOne();
            await deleteImage(oldNews.imageUrl);
            const allNews = await News.find({ isDeleted: 1 }).populate('author').exec();
            return res.status(200).json(allNews)
        }
        return res.status(400).json({ error: 'Id not found', statusCode: 400 });
    } catch (error) {
        console.log(error);
        return res.status(400).json({ error: error, statusCode: 400 })
    }
}

const convertOldNewsToNewNews = async (req, res) => {
    // try {
    //     const allNews = await News.find({ is_deleted: 1 });

    //     const fieldsArray = [
    //         "author",
    //         "title",
    //         "content",
    //         "image_url",
    //         "comments",
    //         "category",
    //         "redirect",
    //         "button_text",
    //         "button_link",
    //         "s3_url",
    //         "is_deleted",
    //         "created_at",
    //         "updated_at",
    //         "like_count",
    //     ];
    //     console.log(allNews.length);

    //     const toCamelCase = (str) => {
    //         return str.replace(/_([a-z])/g, (match, letter) => letter.toUpperCase());
    //     };

    //     allNews.map(async (ele) => {
    //         let newNews = {}
    //         // console.log(ele);

    //         if (ele._doc['is_deleted'] == 1) {
    //             fieldsArray.map(field => { if (ele._doc[field]) { newNews[toCamelCase(field)] = ele._doc[field] } })
    //         }
    //         await News.deleteOne({ _id: ele._doc._id })
    //         await News.create(newNews);
    //     })

    //     return res.status(200).json({ message: "nvnlnkl" })
    // } catch (error) {
    //     console.log(error);
    // }
}

const deleteExpiredNews = async (req, res) => {
    try {
        const currentDate = moment().format('YYYY-MM-DD'); // Current date in string format

        // Find all news items where the expiry date is less than today
        const expiredNews = await News.find({
            expiresAt: { $lt: currentDate },
        });

        if (!expiredNews.length) {
            console.log('No expired news items to delete.');
            return res.status(200).json({ message: 'No expired news items to delete.' });
        }

        for (const newsItem of expiredNews) {
            // Delete associated image from S3, if it exists
            if (newsItem.imageUrl) {
                const s3Result = await deleteImage(newsItem.imageUrl);

                if (s3Result) {
                    console.log(`Image deleted from S3: ${newsItem.s3Url}`);
                } else {
                    console.error(`Failed to delete image from S3: ${newsItem.s3Url}`);
                }
            }

            // Remove the news item from the database
            await News.findByIdAndDelete(newsItem._id);
            console.log(`Deleted news item: ${newsItem.title}`);
        }
        return res.status(200).json({ message: 'Expired News is Deleted Successfully' });
    } catch (error) {
        console.error(`Error while deleting expired news: ${error.message}`);
        return res.status(400).json({ error: `Error while deleting expired news: ${error.message}` });
    }
};


module.exports = { addNews, getNews, getImageUrlNew, getParticularNews, editNews, deleteNews, convertOldNewsToNewNews, deleteExpiredNews }