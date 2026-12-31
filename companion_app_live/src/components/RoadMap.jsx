import React from 'react';
import {View, Text, StyleSheet, ScrollView} from 'react-native';
import {FontFamily, FontSize} from '../GlobalStyles';
import TranslatedText from './TranslatedText';

const timelineData = [
  {
    year: 'Year X (10th)',
    title: 'Completed 10th Grade',
    description:
      'Focused on core subjects like Mathematics, Science, and English. Built a strong foundation for future studies.',
    color: '#FFA500', // Orange
  },
  {
    year: 'Year Y (12th)',
    title: 'Completed 12th Grade',
    description:
      'Specialized in Science (PCM/PCB) to pursue engineering. Developed an interest in computers and technology.',
    color: '#00BFFF', // Blue
  },
  {
    year: 'Year Z (Diploma)',
    title: 'Diploma in Engineering',
    description:
      'Gained practical knowledge in core engineering subjects. Worked on mini-projects and developed problem-solving skills.',
    color: '#FF69B4', // Pink
  },
  {
    year: 'Year A (B.Tech)',
    title: 'Bachelor of Technology (BTech)',
    description:
      'Majored in Information Technology. Completed various projects in programming, web development, and algorithms.',
    color: '#32CD32', // Green
  },
  {
    year: 'Year B (Internship)',
    title: 'Software Engineering Internship',
    description:
      'Worked as an intern in a software company, learning hands-on skills in JavaScript, React, and API development.',
    color: '#9400D3', // Purple
  },
  {
    year: 'Year C (First Job)',
    title: 'First Job as Software Engineer',
    description:
      'Landed a job as a Software Engineer, where I built full-stack applications using Java, React, and cloud technologies.',
    color: '#FF4500', // Red-Orange
  },
  {
    year: 'Year D (Current)',
    title: 'Software Engineer at a Leading Company',
    description:
      'Currently working on challenging projects in AI, cloud infrastructure, and mobile app development.',
    color: '#87CEEB', // Sky Blue
  },
];

const RoadMap = () => {
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <TranslatedText style={styles.header}>CAREER TIMELINE</TranslatedText>
      {timelineData?.reverse().map((item, index) => (
        <View key={index} style={styles.timelineItem}>
          {/* Circle with the step number */}
          <View style={styles.circleContainer}>
            <View
              style={[
                styles.circle,
                {borderColor: item.color, borderWidth: 4},
              ]}>
              <TranslatedText style={[styles.circleText, {color: item.color}]}>
                {index + 1}{' '}
              </TranslatedText>
            </View>

            {index !== timelineData.length - 1 && (
              <View style={styles.verticalLine} />
            )}
          </View>

          {/* Event Information */}
          <View style={styles.content}>
            <View style={styles.title}>
              <TranslatedText
                style={{
                  ...styles.titleBold,
                  backgroundColor: item.color,
                  padding: 1,
                  paddingLeft: 8,
                }}>
                {item.title}{' '}
              </TranslatedText>
              <TranslatedText style={styles.year}>{item?.year}</TranslatedText>
            </View>
            <TranslatedText style={styles.description}>
              {translateText(item.description)}
            </TranslatedText>
          </View>
        </View>
      ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {},
  header: {
    fontSize: FontSize.fs_16,
    fontFamily: FontFamily.poppinsMedium,
    textAlign: 'left',
    marginBottom: 10,
    color: '#333',
    borderBottomColor: '#e0e0e0',
    borderBottomWidth: 1,
  },
  subheader: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 30,
    color: '#666',
  },
  timelineItem: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
  },
  circleContainer: {
    alignItems: 'center',
    marginRight: 20,
  },
  circle: {
    width: 50,
    height: 50,
    borderRadius: 99,
    justifyContent: 'center',
    alignItems: 'center',
  },
  circleText: {
    fontSize: 25,
    fontFamily: FontFamily.poppinsMedium,
  },
  verticalLine: {
    width: 2,
    backgroundColor: '#e0e0e0',
    flex: 1,
  },
  content: {
    flex: 1,
    marginBottom: 10,
    padding: 8,
    backgroundColor: '#f8f8f8',
  },
  year: {
    fontSize: 16,
    color: '#333',
    fontFamily: FontFamily.poppinsMedium,
    marginBottom: 2,
  },
  title: {
    fontSize: 16,
    color: '#333',
    fontFamily: FontFamily.poppinsMedium,
    marginBottom: 2,
  },
  titleBold: {
    fontFamily: FontFamily.poppinsMedium,
    borderRadius: 5,
    color: '#fff',
    marginBottom: 2,
  },
  description: {
    fontSize: 14,
    color: '#666',
    fontFamily: FontFamily.poppinsRegular,
  },
});

export default RoadMap;
