const News = require("../models/News");

const createIndexIfNotExist = async (content) => {
    const indexes = await News.collection.indexes(); // Get all indexes
    const existingIndex = indexes.find(index => index.name === 'content.1.summary_text'); // Find index by name

    if (existingIndex) {
        console.log('Index already exists');
    } else {
        // Create the index if it doesn't exist
        await News.collection.createIndex(
            { 'content.1.summary': 'text' },
            { name: 'content.1.summary_text' } // Assign a name to the index
        );
        console.log('Index created');
    }
};