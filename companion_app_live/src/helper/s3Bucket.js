import AWS from 'aws-sdk';
import { AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY } from '@env';

const s3 = new AWS.S3({
    accessKeyId: AWS_ACCESS_KEY_ID,
    secretAccessKey: AWS_SECRET_ACCESS_KEY,

    region: 'ap-south-1' // Replace with your desired region
});

export const uploadImage = async (imageUri, key, contentType) => {
    try {
        // console.log(AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY);

        const res = await fetch(imageUri); // Fetch the file from the URI
        const blob = await res.blob();
        const response = await s3.upload({
            Bucket: 'companion-7656',
            Key: key,
            Body: blob,
            ContentType: contentType,
            ACL: 'public-read',
        }).promise();

        // console.log('Image uploaded successfully:', response.Location);
        return response.Location;
    } catch (error) {
        console.error('Error uploading image:', error);
    }
};