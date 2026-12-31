const { calculateAge } = require("../helper/calculateAge");
const { prioritizeNews } = require("../helper/filterNews");
const sendNotificationToUser = require("../helper/notification");
const { postImage, deleteImage } = require("../helper/s3_bucket");
const AddressDetail = require("../models/AddressDetail");
const Comment = require("../models/Comments");
const Faqs = require("../models/FAQModel");
const News = require("../models/News");
const Notification = require("../models/NotificationModel");
const Reply = require("../models/ReplyModel");
const StudentDetail = require("../models/StudentDetail");
const Tag = require("../models/TagsModel");
const User = require("../models/UserModel");
const ViewLog = require("../models/ViewLog");
const uuidv4 = require('uuid').v4;

// user [get,update,updateProfileImage,googleLogin]
const userGoogleLogin = async (req, res) => {
    try {
        const data = await req.body;
        const { email, name, image, loginType } = await req.body;
        if (!data) return res.status(400).json({ error: 'No Data' })
        let user = await User.findOne({ email: email });
        // console.log(user)
        if (!user) {
            user = await User.create({
                name: name,
                email: email,
                profileImg: image,
                loggedIn: 2,
                loginType: loginType
            });

            const newNotification = await Notification.create({
                user: user._id,
                message: `Welcome, ${user.name} We're excited to have you as part of the Companion community, where educational awareness and the latest news come together for a better tomorrow.`,
                notificationType: 4,
                imageUrl: user.profileImg
            })

            user.notifications.push(newNotification._id)
            user = await user.save();
        }

        return res.status(200).json({ ...user._doc, token: user.getSignedJwtToken() })

    } catch (error) {
        console.log(error);
        return res.status(400).json({ error: error })
    }
}

const updateUserProfileInfo = async (req, res) => {
    try {
        const data = await req.body;
        const redis = req.redisCon;
        const keys = [
            'name',
            'mobileNumber',
            'schoolName',
            'schoolCity',
            'studentBelongsTo',
            'studyingIn',
            'percentageTenth',
            'percentageTwelfth',
            'passingYearTenth',
            'passingYearTwelfth',
            'collegeName',
            'collegeCity',
            'degreeName',
            'degreeBranch',
            'completionYear',
            'listOfInterest',
            'gender',
            'category',
            'dob',
            'fcmToken',
            'profileCompleted',
            'eduCollegeName',
            'eduCollegeCity'
        ]
        const { id } = req.params;
        let initialPercentage = 0;

        if (Object.keys(data).length === 0) {
            return res.status(400).json({ error: 'No Data to edit' });
        }

        if (!id) {
            return res.status(400).json({ error: 'Id not found' });
        }

        const user = await User.findById(id);
        if (!user) {
            return res.status(400).json({ error: 'User not found' });
        }

        keys.map(async (ele) => {
            if (data[ele]) {
                user[ele] = data[ele];
            }
            if (user[ele] && user[ele].length > 0) {
                initialPercentage += 1;
            }

            if (ele === 'listOfInterest' && data[ele]) {
                const totalTags = await Tag.countDocuments();
                const tagPerPage = 10;
                const totalPages = Math.ceil(totalTags / tagPerPage);
                const isEqualWithEquals = user[ele].every(id1 => data[ele].some(id2 => id1.equals(id2)));
                if (isEqualWithEquals) {
                    for (let i = 1; i <= totalPages; i++) {
                        const key = `all-tags-${i}-${user._id}`;
                        const redisData = await redis.get(key)
                        if (redisData) {
                            await redis.del(key);
                        }
                    }
                }
            }
        })

        user.profilePercentage = Math.floor((initialPercentage / keys.length) * 100);
        user.profileCompleted = 2;
        const updatedUser = await user.save();

        return res.status(200).json({ ...updatedUser._doc, token: updatedUser.getSignedJwtToken() });
    } catch (error) {
        return res.status(400).json({ error: error })
    }
}

const getUserDetails = async (req, res) => {
    try {
        const { id } = await req.params;
        if (!id) {
            return res.status(400).json({ error: error, statusCode: 400 });
        }
        const user = await User.findById(id);
        return res.status(200).json({ ...user._doc, token: user.getSignedJwtToken() });
    } catch (error) {
        return res.status(400).json({ error: error, statusCode: 400 });
    }
}

const updateProfileImage = async (req, res) => {
    try {
        const data = await req.body;
        const { id } = req.params;

        if (!id) {
            return res.status(400).json({ error: 'id not found' });
        }

        const user = await User.findById(id);
        if (!user) {
            return res.status(400).json({ error: 'user not found' });
        }

        if (!data.key) {
            return res.status(400).json({ error: 'image data not found' });
        }

        if (user.isEdited == 2) {
            const remainingPathWithRegExp = user.profileImg.replace(/^https?:\/\/[^\/]+\//, "");
            await deleteImage(remainingPathWithRegExp);
        }
        user.profileImg = data.key;
        user.isEdited = 2;

        const userModified = await user.save();
        if (userModified) return res.status(200).json({ ...userModified._doc, token: userModified.getSignedJwtToken() });
    } catch (error) {
        console.log(error);
        res.status(400).json({ error: error })
    }
}


// news [getAllNews, getSingleNews]
const userGetAllNews = async (req, res) => {
    try {
        const user = req.user;
        const { searched, tag, page } = await req.body;

        const limit = 10;
        const skip = (page - 1) * limit;
        // const regex = new RegExp(searched ?? '', 'i');
        let condition = {};
        let allNews = [];
        const stopWords = ['and', 'or', 'the', 'a', 'an', 'of', 'in', 'for', 'to', 'on', 'with'];

        if (tag === "" && !searched && searched == "") {
            const age = calculateAge(user.dob);

            allNews = await News.aggregate([
                {
                    $addFields: {
                        score: {
                            $add: [
                                {
                                    $cond: [
                                        {
                                            $and: [
                                                { $ifNull: ["$tag", false] }, // Check if `tag` exists
                                                {
                                                    $gt: [
                                                        {
                                                            $size: {
                                                                $setIntersection: [
                                                                    { $ifNull: ["$tag", []] }, // Tags in news
                                                                    user.listOfInterest,       // User's interests
                                                                ],
                                                            },
                                                        },
                                                        0,
                                                    ],
                                                },
                                            ],
                                        },
                                        1, // Add 3 points if condition is true
                                        0, // Add 0 points otherwise
                                    ],
                                },
                                {
                                    $cond: [
                                        { $eq: ["$gender", user.gender] },
                                        1,
                                        0,
                                    ],
                                },
                                {
                                    $cond: [
                                        { $eq: ["$category", user.category] },
                                        1,
                                        0,
                                    ],
                                },
                                {
                                    $cond: [
                                        { $eq: ["$city", user.schoolCity] },
                                        1,
                                        0,
                                    ],
                                },
                                {
                                    $cond: [
                                        { $eq: ["$city", user.collegeCity] },
                                        1,
                                        0,
                                    ],
                                },
                                {
                                    $cond: [
                                        {
                                            $and: [
                                                { $ifNull: ["$startAge", false] }, // Ensure startAge is not null
                                                { $ifNull: ["$endAge", false] },   // Ensure endAge is not null
                                                { $lte: ["$startAge", age] },      // startAge <= age
                                                { $gte: ["$endAge", age] },        // endAge >= age
                                            ],
                                        },
                                        1, // Add 1 point if age is within the range
                                        0, // Add 0 points otherwise
                                    ],
                                },
                                {
                                    $cond: [
                                        {
                                            $and: [
                                                { $ifNull: ["$schoolSpecific", false] },
                                                { $eq: ["$classes", user.studyingIn] },
                                            ],
                                        },
                                        1,
                                        0,
                                    ],
                                },
                                {
                                    $cond: [
                                        {
                                            $and: [
                                                { $not: ["$schoolSpecific"] },
                                                { $eq: [user.studentBelongsTo, "College"] },
                                            ],
                                        },
                                        1,
                                        0,
                                    ],
                                },
                                {
                                    $cond: [
                                        {
                                            $and: [
                                                { $ifNull: ["$created_at", false] },
                                                {
                                                    $or: [
                                                        {
                                                            $and: [
                                                                { $eq: ["$carrierSpecific", true] },
                                                                {
                                                                    $gt: [
                                                                        {
                                                                            $size: {
                                                                                $setIntersection: [
                                                                                    { $ifNull: ["$tag", []] }, // News tags
                                                                                    user.listOfInterest         // User's interests
                                                                                ]
                                                                            }
                                                                        },
                                                                        0 // Ensure there is at least one common tag
                                                                    ]
                                                                }
                                                            ]
                                                        },
                                                        {
                                                            $and: [
                                                                { $eq: ["$ageCategory", true] },
                                                                {
                                                                    $and: [
                                                                        { $ifNull: ["$startAge", false] },
                                                                        { $ifNull: ["$endAge", false] },
                                                                        { $lte: ["$startAge", user.age] },
                                                                        { $gte: ["$endAge", user.age] }
                                                                    ]
                                                                }
                                                            ]
                                                        },
                                                        {
                                                            $and: [
                                                                { $eq: ["$schoolSpecific", true] },
                                                                { $eq: ["$classes", user.studyingIn] }
                                                            ]
                                                        },
                                                        {
                                                            $and: [
                                                                { $eq: ["$citySpecific", true] },
                                                                { $eq: ["$city", user.schoolCity] }
                                                            ]
                                                        },
                                                        {
                                                            $and: [
                                                                { $eq: ["$classSpecific", true] },
                                                                { $eq: ["$classes", user.studyingIn] }
                                                            ]
                                                        },
                                                        {
                                                            $and: [
                                                                { $eq: ["$genderSpecific", true] },
                                                                { $eq: ["$gender", user.gender] }
                                                            ]
                                                        }
                                                    ]
                                                }
                                            ]
                                        },
                                        {
                                            $toLong: "$created_at" // Convert `created_at` to milliseconds
                                        },
                                        0,
                                    ]
                                },
                            ],
                        },
                    },

                },
                {
                    $sort: {
                        score: -1,       // First sort by score in descending order
                        created_at: -1,  // Then sort by created_at in descending order
                    },
                },
                { $skip: skip },  // Skip documents for previous pages
                { $limit: limit },
                {
                    $sample: { size: 10 } // Shuffle the top 10 news
                }
            ]).exec();

        } else if (tag !== '' && !searched && searched == "") {
            condition = {
                tag: tag,
            };
            allNews = await News.find(condition).populate('author').populate('tag').sort({ created_at: -1 }).skip(skip).limit(limit).exec();
        }

        if (searched && searched != "") {
            const filteredWords = searched.split(' ').filter(word => !stopWords.includes(word.toLowerCase()))
            const searchQuery = new RegExp(filteredWords.join(' ') ?? '', 'i');
            // const escapedQuery = escapeRegex(searchQuery);
            // console.log(searchQuery, filteredWords);

            condition = {
                $or: [
                    {
                        $text: {
                            $search: searchQuery
                        }
                    },
                    {
                        title: { $regex: searchQuery }
                    },
                    {
                        $and: [
                            { hashTag: { $exists: true, $ne: null } },
                            { hashTag: { $regex: searchQuery } }
                        ]
                    }
                ]
            }
            allNews = await News.find(condition).populate('author').populate('tag').sort({ created_at: -1 }).skip(skip).limit(limit).exec();
        }

        if (allNews) {
            // if (searched == '') {
            //     const cacheKey = `news:tag:${tag}:page:${page}`;
            //     await req.redisCon.set(cacheKey, JSON.stringify(prioritizeNewsData), 'Ex', (3600 * 24));
            // }
            return res.status(200).json({ news: allNews, message: "Successfully fetched", statusCode: 200 })
        }
        return res.status(400).json({ error: "Oops Something went wrong", statusCode: 400 })
    } catch (error) {
        console.log(error)
        return res.status(400).json({ error: error, statusCode: 400 })
    }
}

const getSingleNews = async (req, res) => {
    try {
        const { id } = await req.params;
        if (!id) {
            return res.status(400).json({ error: 'Id not found' });
        }

        const news = await News.findById(id).populate('author').populate('tag').populate({
            path: 'comments',
            populate: {
                path: 'user',
            },
        }).exec();

        if (!news) return res.status(400).json({ error: 'News Not Found' });

        await ViewLog.create({ newsId: news._id });

        return res.status(200).json(news)
    } catch (error) {
        return res.status(400).json({ error: error })
    }
}

// like news [update and remove both]
const userLikedNews = async (req, res) => {
    try {
        const user = req.user;
        const id = await req.params.id;
        if (!id) {
            return res.status(400).json({ message: 'id not found', statusCode: 400 });
        }
        if (id && user._id) {
            let userData = await User.findById(user._id);
            const news = await News.findById(id);

            if (!userData || !news) {
                return res.status(400).json({ message: 'News item or user not found', statusCode: 400 });
            }

            if (userData.likedNews.includes(id)) {

                // Notify all clients about the like
                req.io.emit('dislikeNews', { newsId: id });
                news.likeCount -= 1;
                userData.likedNews.pull(id);

                await news.save()
                userData = await userData.save()
            } else if (!userData.likedNews.includes(id)) {

                // Notify all clients about the like
                req.io.emit('newsLiked', { newsId: id });
                news.likeCount += 1;
                userData.likedNews.push(id);

                await news.save()
                userData = await userData.save()
            }

            return res.status(200).json({ ...userData._doc, token: userData.getSignedJwtToken() });
        }
    } catch (error) {
        console.log(error)
        return res.status(400).json({ error: error, statusCode: 400 })
    }
}

// bookmark news [update and remove both, getAllBookmarked news]
const bookmarkedNews = async (req, res) => {
    try {
        const { id } = await req.params;
        const userData = req.user;

        if (!userData._id || !id) {
            return res.status(400).json({ message: 'No user or news found' })
        }

        let user = await User.findById(userData._id);
        if (!user) { return res.status(400).json({ message: 'Invalid User' }) }
        if (user.bookmarkedNews.includes(id)) {
            user.bookmarkedNews.pull(id)
            user = await user.save()
        } else if (!user.bookmarkedNews.includes(id)) {
            user.bookmarkedNews.push(id)
            user = await user.save()
        }

        return res.status(200).json({ ...user._doc, token: user.getSignedJwtToken() })

    } catch (error) {
        console.log(error);
        return res.status(400).json({ error: error })
    }
}

const getAllBookmarkedNews = async (req, res) => {
    try {
        const user = req.user;
        const page = parseInt(req.params.page) || 1;
        const limit = 10;

        if (!user._id) {
            return res.status(400).json({ error: 'Invalid Token' })
        }

        const userData = await User.findById(user._id).populate({
            path: 'bookmarkedNews', populate: { path: 'tag' }, options: {
                limit: limit,
                skip: (page - 1) * limit,
            }
        }).exec();
        if (!userData) {
            return res.status(400).json({ error: 'No user found' });
        }
        const totalItems = userData.bookmarkedNews.length;
        return res.status(200).json({
            message: 'User found', data: userData.bookmarkedNews, pagination: {
                totalItems,
                currentPage: page,
                totalPages: Math.ceil(totalItems / limit),
                limit
            }
        });
    } catch (error) {
        console.log(error);
        return res.status(400).json({ error: error })
    }
}

// FAQ [addQuestion, add reply, get all question, get single question]
const userAskQuestion = async (req, res) => {
    try {
        const user = req.user;
        const { question } = await req.body;

        if (!user._id || !question) {
            return res.status(400).json({ error: 'comment or user or news not found', statusCode: 400 });
        }

        const newQuestion = await Faqs.create({
            question: question,
            user: user._id,
        })

        const NewNotification = await Notification.create({
            user: user._id,
            question: newQuestion._id,
            notificationType: 2,
        })

        if (NewNotification) {
            await sendQuestionNotification(req.io, req.onlineUsers, NewNotification, req.redisCon)
        }

        return res.status(200).json({ error: 'successfully posted your question', statusCode: 200 });
    } catch (error) {
        return res.status(400).json({ error: error, statusCode: 400 });
    }
}

const userLikedQuestion = async (req, res) => {
    try {
        const user = req.user;
        const { id } = await req.params;

        if (!user._id || !id) {
            return res.status(400).json({ error: 'liked by or user or news not found', statusCode: 400 });
        }

        const faq = await Faqs.findById(id);
        if (!faq) return res.status(400).json({ error: 'question not found' });

        if (faq.likedBy.includes(user._id)) {
            faq.likedBy.pull(user._id)
            faq.likes -= 1;
        } else if (!faq.likedBy.includes(user._id)) {
            faq.likedBy.push(user._id)
            faq.likes += 1;
        }

        await faq.save();
        return res.status(200).json({ message: 'question liked successfully' });

    } catch (error) {
        return res.status(400).json({ error: error })
    }
}

const userDeleteQuestion = async (req, res) => {
    try {
        const user = req.user;
        const { id } = await req.params;

        if (!id) return res.status(400).json({ error: 'question id not found' });

        const faq = await Faqs.findById(id);
        if (!faq) return res.status(400).json({ error: 'question not found' });


        if (!user._id.equals(faq.user)) return res.status(403).json({ error: 'Unauthorize to delete this question' })

        await Reply.deleteMany({ _id: { $in: faq.reply } });

        await faq.deleteOne();

        return res.status(200).json({ message: 'Successfully deleted question' })
    } catch (error) {
        return res.status(400).json({ error: error })
    }
}

const userFaqReply = async (req, res) => {
    try {
        const user = req.user;

        const { faqId, reply } = await req.body;

        if (!faqId || !user._id) {
            return res.status(400).json({ error: 'question not found', statusCode: 400 });
        }

        const postedQuestion = await Faqs.findById(faqId);

        if (postedQuestion) {
            if (reply && reply.length > 0) {
                const newReply = new Reply({
                    answer: reply,
                    user: user._id,
                    question: postedQuestion._id,
                })
                const savedReply = await newReply.save();

                await Notification.create({
                    user: user._id,
                    reply: savedReply._id,
                    notificationType: 3,
                })

                if (savedReply) {
                    postedQuestion.reply.push(savedReply)
                    await postedQuestion.save();

                    const question = await Faqs.findById(faqId).populate('user').populate({
                        path: 'reply',
                        options: { sort: { created_at: -1 } },
                        populate: {
                            path: 'user',
                        },
                    }).populate({
                        path: 'reply',
                        populate: {
                            path: 'replyLikedBy',
                        },
                    }).populate('likedBy').exec();

                    return res.status(200).json({ message: 'answered posted successfully', question: question, statusCode: 200 });
                }
                return res.status(400).json({ error: 'Something went wrong', statusCode: 400 })
            }

            return res.status(400).json({ error: 'Something went wrong', statusCode: 400 });
        }

        return res.status(400).json({ error: 'not found question', statusCode: 400 });

    } catch (error) {
        console.log(error)
        return res.status(400).json({ error: error, statusCode: 400 });
    }
}

const userGetAllQuestion = async (req, res) => {
    try {
        const user = req.user;
        const { faqPage, replyPage } = await req.params;

        const limit = 10;
        const skipFaq = ((faqPage || 1) - 1) * limit;
        const skipReply = ((replyPage || 1) - 1) * limit;

        const options = {
            sort: { created_at: -1 }, limit: limit,
            skip: skipReply
        }

        const allQuestion = await Faqs.find({ isDeleted: 1 }).populate('user').populate({
            path: 'reply',
            options,
            populate: {
                path: 'user',
            },
        }).populate({
            path: 'reply',
            options,
            populate: {
                path: 'user',
            },
        }).populate('likedBy').sort({ created_at: -1 }).limit(limit).skip(skipFaq).exec();

        return res.status(200).json({ error: 'successfully fetch all questions', allQuestions: allQuestion, statusCode: 200 });
    } catch (error) {
        console.log(error)
        return res.status(400).json({ error: error, statusCode: 400 });
    }
}

const getQuestion = async (req, res) => {
    try {
        const { id } = await req.params;

        if (!id) {
            return res.status(400).json({ error: 'Id not found' })
        }
        const question = await Faqs.findById(id).populate('user').populate({
            path: 'reply',
            options: { sort: { created_at: -1 } },
            populate: {
                path: 'user',
            },
        }).exec();

        return res.status(200).json(question)
    } catch (error) {
        return res.status(400).json({ error: error })
    }
}

const userReplyLike = async (req, res) => {
    try {
        const user = req.user;
        const { replyId } = await req.params;

        if (!replyId) {
            return res.status(400).json({ error: 'replyId not found', statusCode: 400 });
        }

        const reply = await Reply.findById(replyId);
        const postedQuestion = await Faqs.findById(reply.question);

        if (reply && postedQuestion) {
            if (user._id && !reply.replyLikedBy.includes(user._id)) {
                reply.replyLikedBy.push(user._id)
                reply.likes += 1;

                await reply.save();
                const question = await Faqs.findById(reply.question).populate('user').populate({
                    path: 'reply',
                    populate: {
                        path: 'user',
                    },
                }).populate({
                    path: 'reply',
                    populate: {
                        path: 'replyLikedBy',
                    },
                }).populate('likedBy').exec();
                return res.status(200).json({ message: 'successfully liked the post', question: question, statusCode: 200 });
            } else if (user._id && reply.replyLikedBy.includes(user._id)) {
                reply.replyLikedBy.pull(user._id)
                reply.likes -= 1;

                await reply.save();
                const question = await Faqs.findById(id).populate('user').populate({
                    path: 'reply',
                    populate: {
                        path: 'user',
                    },
                }).populate({
                    path: 'reply',
                    populate: {
                        path: 'replyLikedBy',
                    },
                }).populate('likedBy').exec();;
                return res.status(200).json({ message: 'successfully unLiked the post', question: question, statusCode: 200 });
            }
        }

    } catch (error) {
        console.log(error)
        return res.status(400).json({ error: error, statusCode: 400 });
    }
}

const userReplyDelete = async (req, res) => {
    try {
        const user = req.user;
        const { id } = await req.params;

        if (!id) return res.status(400).json({ error: 'id not found' });

        const reply = await Reply.findById(id);

        if (!reply) return res.status(400).json({ error: 'reply not found' });

        if (!user._id.equals(reply.user)) return res.status(403).json({ error: 'unauthorize to delete this reply' });

        await reply.deleteOne();
        return res.status(200).json({ message: 'reply deleted successfully' })
    } catch (error) {
        return res.status(400).json({ error: error })
    }
}

// Notifications [get all notification]

const allNotifications = async (req, res) => {
    try {
        const { page } = await req.params;
        const user = req.user;
        if (!page) return res.status(400).json({ error: 'page not found' });
        const limit = 10;
        const skip = (page - 1) * limit;

        const allNotification = await Notification.find({ _id: { $in: user.notifications } }).populate('user').sort({ created_at: -1 }).skip(skip).limit(limit).exec();
        if (!allNotification) return res.status(400).json({ error: 'notification not found' });
        return res.status(200).json(allNotification);
    } catch (error) {
        console.log(error);
        return res.status(400).json({ error: error })
    }
}

// till now not in use

const UserSaveProfile = async (req, res) => {
    try {
        const user = req.user;
        const data = await req.body;
        const { name, email, dob, category, interest, institute_name, degree, year, branch, branchName, college, country, states, city, stream } = await req.body;
        if (dob && category && interest && institute_name && college && user && country && states && city && name) {
            const studentData = new StudentDetail({
                student: user._id,
                category: category,
                dob: dob,
                interest: interest,
                institute_name: institute_name,
                branch: branch ?? null,
                branch_name: branchName ?? null,
                degree: degree ?? null,
                year: year ?? null,
                college: college ?? null,
                stream: stream ?? null,
            })
            const savedStudent = await studentData.save();
            if (savedStudent && country && states && city) {
                const studentAddressData = new AddressDetail({
                    student: user._id,
                    country: country,
                    state: states,
                    city: city
                })
                const saveAddressDetail = await studentAddressData.save();
                if (saveAddressDetail && savedStudent && name) {
                    const updatedUser = await User.findOneAndUpdate({ _id: user._id }, { $set: { student_details: savedStudent._id, address_details: studentAddressData._id, name: name.trim(), student_detail: 2 } })
                    if (updatedUser) {
                        const userData = await User.findOne({ _id: user._id }).populate('liked_news').populate('student_details').populate('address_details').exec();
                        if (userData) { return res.status(200).json({ message: 'successfully saved profile', userInfo: userData, statusCode: 200 }) }
                    }
                }
            }
            return res.status(400).json({ error: "Oops Something went wrong", statusCode: 400 })
        }
        return res.status(400).json({ error: "Oops Something went wrong", statusCode: 400 })
    } catch (error) {
        return res.status(400).json({ error: error, statusCode: 400 })
    }
}

const UserSaveComment = async (req, res) => {
    try {
        const user = req.user;
        const { comment, id } = await req.body;

        if (!user._id || !comment || !id) {
            return res.status(400).json({ message: 'comment or user or news not found', statusCode: 400 });
        }

        const news = await News.findById(id).populate('author').populate({
            path: 'comments',
            populate: {
                path: 'user',
            },
        });

        const newComment = new Comment({
            user: user._id,
            description: comment,
            news: id
        })
        const savedComment = await newComment.save();
        if (savedComment) {
            news.comments.push(savedComment._id);
            await news.save()
            const savedNews = await News.findById(id).populate('author').populate({
                path: 'comments',
                populate: {
                    path: 'user',
                },
            });
            if (savedNews)
                // console.log(savedNews)
                return res.status(200).json({ message: 'successfully saved comment', news: savedNews, statusCode: 200 })
        }
        return res.status(400).json({ error: 'something went wrong', statusCode: 400 })
    } catch (error) {
        console.log(error)
        return res.status(400).json({ error: error, statusCode: 400 })
    }
}

// for notification screen realtime
const sendReplyNotification = async (io, users, ids, notification, redisCon) => {
    try {
        let count = 0
        ids.map(ele => {
            if (count == 0) {
                sendNotificationToUser(io, users, ele, notification, redisCon)
                if (ele === ids[IdentityStore.length - 1]) count++;
            }
        })
    } catch (error) {
        console.log(error);
    }
}

const sendQuestionNotification = async (io, onlineUsers, notification, redisCon) => {
    try {
        const users = await User.find();

        if (!users && users.length === 0) {
            return
        }

        users.map(ele => {
            sendNotificationToUser(io, onlineUsers, ele._id, notification, redisCon)
        })
    } catch (error) {
        console.log(error);
    }
}

// filter users on the basis of filters applied
const filterUsers = async (req, res) => {
    try {
        const data = await req.body;
        let condition = {};
        // Check if request body is empty
        if (Object.keys(data).length === 0) {
            return res.status(400).json({ error: 'no body found' });
        }

        // Initialize $and if any conditions will be added
        if (data.city || data.tag || data.gender || data.category || data.studyingIn || data.loginType) {
            condition['$and'] = [];
        }

        // Handle category
        if (data.category && data.category !== '') {
            condition['$and'].push({ category: { $regex: data.category, $options: 'i' } });
        }

        // Handle studyingIn
        if (data.studyingIn && data.studyingIn !== '') {
            condition['$and'].push({ studyingIn: { $regex: data.studyingIn, $options: 'i' } });
        }

        // Handle gender
        if (data.gender && data.gender !== '') {
            condition['$and'].push({ gender: { $regex: data.gender, $options: 'i' } });
        }

        // Handle loginType
        if (data.loginType && data.loginType !== '') {
            condition['$and'].push({ loginType: { $regex: data.loginType, $options: 'i' } });
        }

        // Handle city
        if (data.city && data.city !== '') {
            condition['$and'].push({
                $or: [
                    { schoolCity: { $regex: data.city, $options: 'i' } },
                    { collegeCity: { $regex: data.city, $options: 'i' } }
                ]
            });
        }

        // Handle tags
        if (data.tag && data.tag !== '') {
            condition['$and'].push({ listOfInterest: { $in: [data.tag] } });
        }

        // If $and is empty, delete it to avoid unnecessary queries
        if (condition['$and'].length === 0) {
            delete condition['$and'];
        }

        // Find users based on the constructed condition
        const users = await User.find(condition);

        if (!users) return res.status(400).json({ error: 'No records found' })
        return res.status(200).json(users)

    } catch (error) {
        console.log(error);
        return res.status(400).json({ error: error })
    }
}

module.exports = { userGoogleLogin, userGetAllNews, UserSaveProfile, userLikedNews, UserSaveComment, userAskQuestion, userGetAllQuestion, userFaqReply, userReplyLike, getUserDetails, bookmarkedNews, getAllBookmarkedNews, getSingleNews, getQuestion, updateProfileImage, updateUserProfileInfo, userLikedQuestion, userDeleteQuestion, userReplyDelete, filterUsers, allNotifications }