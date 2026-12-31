const News = require("../models/News");
const { calculateAge } = require("./calculateAge");

exports.filterNewsForUser = async (user, page) => {
    const userAge = calculateAge(user.dob);
    const educationLevel = user.educationLevel;
    const interests = user.interests;
    const gender = user.gender;
    const category = user.category;
    const location = user.location;

    // Find news that matches user criteria
    const news = await News.find({
        // Check if the news tags or fields match user details
        $and: [
            { $or: [{ "tags": { $in: [educationLevel] } }, { "tags": { $in: interests } }] },
            { $or: [{ "category": { $in: [category] } }, { "gender": { $in: [gender] } }, { "location": location }] }
        ]
    });

    return news;
};

exports.prioritizeNews = (user, newsItems) => {
    return newsItems.map(news => {
        let score = 0;
        const age = calculateAge(user.dob);

        // Add points based on matching criteria
        if (news.tag && news.tag.some(tag => user.listOfInterest.some(interest => interest.equals(tag._id)))) {
            score += 3;
        }
        if (news.gender && news.gender === user.gender) score += 1;
        if (news.category && news.category === user.category) score += 1;
        if (news.city && news.city === user.schoolCity) score += 4;
        if (news.city && news.city === user.collegeCity) score += 4;
        if (news.endAge && news.endAge >= age) score += 1;
        if (news.startAge && news.startAge <= age) score += 1;
        if (news.schoolSpecific && news.classes && news.classes === user.studyingIn) score += 2
        if (!news.schoolSpecific && user.studentBelongsTo === 'College') score += 2
        // Return the news with its score
        return { news, score };
    })
        .sort((a, b) => b.score - a.score)   // Sort by score, highest first
        .map(item => item.news);             // Return sorted news items
};