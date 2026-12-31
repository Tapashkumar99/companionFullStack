const { S3Client, GetObjectCommand, PutObjectAclCommand, PutObjectCommand, DeleteObjectCommand } = require('@aws-sdk/client-s3')
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner')

require('dotenv').config()

const s3Client = new S3Client({
    region: 'ap-south-1',
    credentials: {
        accessKeyId: process.env.S3_ACCESS_KEY,
        secretAccessKey: process.env.S3_SECURITY_KEY
    }
})

const getImageUrl = async (key) => {
    const command = new GetObjectCommand({
        Bucket: 'companion-7656',
        Key: key
    })
    const url = await getSignedUrl(s3Client, command)
    return url;
}

const postImageUrl = async (fileName, contentType) => {
    const command = new PutObjectCommand({
        Bucket: 'companion-7656',
        Key: `news/${fileName}`,
        ContentType: contentType,
        ACL: 'public-read',
    })
    const url = await getSignedUrl(s3Client, command)
    return url;
}

const postImage = async (data, key) => {
    const command = {
        Bucket: 'companion-7656',
        Key: key,
        Body: data,
        ACL: 'public-read' // Set ACL to 'public-read'
    };

    try {
        const data = await s3Client.send(new PutObjectCommand(command))
        return data
    } catch (error) {
        return false;
    }
}

const deleteImage = async (key) => {
    const deleteParams = {
        Bucket: 'companion-7656',
        Key: key
    };

    try {
        const data = await s3Client.send(new DeleteObjectCommand(deleteParams))
        return data
    } catch (error) {
        return false
    }
}

// const changeImageUrl = async (fileName, contentType) => {
//     try {
//         const command = new PutObjectAclCommand({
//             Bucket: 'companion-7656',
//             Key: `news/${fileName}`,
//             ContentType: contentType,
//             ACL: 'public-read',
//         })
//         const publicUrl = await s3Client.send(command)
//         console.log(publicUrl)
//         return publicUrl;
//     } catch (error) {
//         console.log(error)
//     }
// }


module.exports = { s3Client, getImageUrl, postImageUrl, postImage, deleteImage }