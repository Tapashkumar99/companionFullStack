const mongoose = require('mongoose');

// this is testDb
// const dbName = 'companionTest'

// this is live db not for TaxSettings
const dbName = 'companion'

const dbConnection = async (uri) => {
    try {
        const connection = await mongoose.connect(uri, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
            dbName: dbName
        })
        return true
    } catch (e) {
        console.log("something went wrong", e)
        return false
    }
}

module.exports = dbConnection