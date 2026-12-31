import {StyleSheet, Text, View, Image, TouchableOpacity} from 'react-native';
import React, {useState} from 'react';
import {Color, FontFamily, FontSize} from '../GlobalStyles';
import {navigate} from '../services/NavigationService';
import {Routes} from '../Navigation/Routes';
import {timeAgo} from '../helper/timeAgo';
import LazyLoadingImage from './LazyLoadingImage';
import TranslatedText from './TranslatedText';

const NewsChlid = ({news}) => {
  return (
    <TouchableOpacity
      style={styles.newsCard}
      onPress={() =>
        navigate(Routes.NewsDetails, {newsId: news._id, routeFrom: 'newsComp'})
      }>
      <LazyLoadingImage
        source={{
          uri: `https://companion-7656.s3.ap-south-1.amazonaws.com/${news.imageUrl}`,
        }} // Replace with actual image URL
        style={styles.newsImage}
      />
      <View style={styles.newsContent}>
        <TranslatedText
          style={styles.newsTitle}
          numberOfLines={3}
          text={news.title}></TranslatedText>
        <View style={styles.newsMeta}>
          <TranslatedText
            style={styles.newsTag}
            text={news.tag?.label ?? 'Trending'}></TranslatedText>
          <TranslatedText
            style={styles.newsDate}
            text={timeAgo(news.created_at)}></TranslatedText>
        </View>
      </View>
    </TouchableOpacity>
  );
};

export default NewsChlid;

const styles = StyleSheet.create({
  newsCard: {
    flexDirection: 'row',
    backgroundColor: '#fff', // White background for news card
    borderRadius: 10,
    marginBottom: 8,
    padding: 10,
  },
  newsImage: {
    width: 120, // Adjust the image size accordingly
    height: 80,
    borderRadius: 8,
  },
  newsContent: {
    flex: 1,
    marginLeft: 10,
    justifyContent: 'center',
  },
  newsTitle: {
    fontSize: FontSize.fs_12,
    fontFamily: FontFamily.poppinsRegular,
    marginBottom: 5,
    color: Color.black,
  },
  newsMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  newsTag: {
    fontSize: FontSize.fs_12, // Smaller font size for tag
    fontFamily: FontFamily.poppinsRegular, // Tag font family
    color: 'orange', // Trending tag color (you can adjust)
  },
  newsDate: {
    fontSize: FontSize.fs_12, // Smaller font size for date
    fontFamily: FontFamily.poppinsRegular, // Date font family
    color: '#888', // Grey color for the date
  },
});
