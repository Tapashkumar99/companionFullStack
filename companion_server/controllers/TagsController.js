const News = require("../models/News");
const Tag = require("../models/TagsModel")
const User = require("../models/UserModel");

const getAllTags = async (req, res) => {
    try {
        const redis = req.redisCon;
        const page = await req.params.page;
        const limit = 10;
        const user = req.user;
        const skip = (page - 1) * limit;
        const key = `all-tags-${page}-${user._id}`;
        let allTags = [];
        // Initiate Redis and MongoDB queries concurrently
        const redisDataPromise = redis.get(key);
        const dbQueryPromise = Tag.aggregate([
            {
                $addFields: {
                    priority: {
                        $cond: [
                            { $in: ['$_id', user.listOfInterest] }, // Check if tag is in user's listOfInterest
                            1, // High priority
                            0  // Low priority
                        ]
                    }
                }
            },
            { $sort: { priority: -1, label: 1 } }, // Sort by priority (desc) and label (asc)
            { $skip: skip }, // Pagination: Skip documents
            { $limit: limit } // Pagination: Limit results
        ]);

        const redisData = await redisDataPromise;

        if (redisData) {
            allTags = JSON.parse(redisData);
        } else {
            allTags = await dbQueryPromise;
            redis.set(key, JSON.stringify(allTags), 'EX', (3600 * 24)); // Cache with expiration (24 hour)
        }

        return res.status(200).json(allTags);
    } catch (error) {
        return res.status(400).json({ errorMessage: error, statusCode: 400 })
    }
}

const saveTag = async (req, res) => {
    try {
        const data = await req.body;
        if (!data.label || !data.value) {
            return res.status(400).json({ errorMessage: 'No label or Value Found', statusCode: 400 })
        }
        const newTag = new Tag(data);
        await newTag.save()

        // Invalidate Redis cache for all tags
        const redis = req.redisCon;
        invalidateTagsCache(redis)

        return res.status(200).json({ message: 'successfully saved tags', statusCode: 200 })
    } catch (error) {
        return res.status(400).json({ error: error })
    }
}

const updateTag = async (req, res) => {
    try {
        const data = await req.body;
        const id = await req.params.id;

        if (!id || !data) return res.status(400).json({ error: 'id or data not found' });

        const tag = await Tag.findById(id);
        if (!tag) return res.status(400).json({ error: 'tag not found' })
        if (data.label) {
            tag.label = data.label;
        }

        if (data.value) {
            tag.value = data.value;
        }

        await tag.save();

        // Invalidate Redis cache for all tags
        const redis = req.redisCon;
        invalidateTagsCache(redis)

        return res.status(200).json({ message: "tag updated successfully" })
    } catch (error) {
        return res.status(400).json({ error: error })
    }
}

const deleteTag = async (req, res) => {
    try {
        const id = await req.params.id;

        if (!id) return res.status(400).json({ error: 'id not found' });

        const tag = await Tag.findById(id);
        if (!tag) return res.status(400).json({ error: 'tag not found' })

        deleteTagsFromAll(tag._id)
        await tag.deleteOne();

        invalidateTagsCache(req.redisCon)
        return res.status(200).json({ message: "tag updated successfully" })
    } catch (error) {
        return res.status(400).json({ error: error })
    }
}

const invalidateTagsCache = async (redis) => {
    const totalTags = await Tag.countDocuments();
    const totalPages = Math.ceil(totalTags / 10); // Adjust page size if necessary

    for (let i = 1; i <= totalPages; i++) {
        await redis.del(`all-tags-${i}`);
    }
};

const deleteTagsFromAll = async (tag) => {
    try {
        if (tag) {
            // Logic to delete a specific tag (if provided)
            await User.updateMany(
                { listOfInterest: tag },
                { $pull: { listOfInterest: tag } }
            );
            await News.updateMany(
                { tag: tag },
                { $pull: { tag: tag } }
            );
            console.log(`Tag ${tag} removed from all users and news.`);
        } else {
            // Fetch all required data
            const allUsers = await User.find().where({
                listOfInterest: { $exists: true, $ne: [] }
            }).select('listOfInterest').lean();
            const allNews = await News.find({
                tag: { $exists: true, $ne: null }
            }).select('tag').lean();
            const allTags = await Tag.find().select('_id').lean();

            // console.log(allUsers, allNews, allTags);


            // Extract valid tag IDs
            const validTagIds = new Set(allTags.map((tag) => String(tag._id)));

            // Remove invalid tags from allUsers and allNews
            const userUpdatePromises = allUsers.map((user) => {
                const filteredInterests = user.listOfInterest.filter((tagId) =>
                    validTagIds.has(String(tagId))
                );
                return User.updateOne(
                    { _id: user._id },
                    { listOfInterest: filteredInterests }
                );
            });

            const newsUpdatePromises = allNews.map((news) => {
                const filteredTags = news.tag.filter((tagId) =>
                    validTagIds.has(String(tagId))
                );
                return News.updateOne(
                    { _id: news._id },
                    { tag: filteredTags }
                );
            });

            console.log("executed");


            // Execute updates in parallel
            await Promise.all([...userUpdatePromises, ...newsUpdatePromises]);

            console.log('Invalid tags removed from all users and news.');
        }
    } catch (error) {
        console.error('Error while deleting tags:', error);
    }
};

module.exports = { getAllTags, saveTag, updateTag, deleteTag }