import React from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
} from 'react-native';
import {useNavigation} from '@react-navigation/native'; // Import useNavigation hook
import Icon from 'react-native-vector-icons/Ionicons'; // If you're using Ionicons for the arrow icon
import {Color} from '../../GlobalStyles'; // Assuming you have a global Color file
import TranslatedText from '../../components/TranslatedText';

const PrivacyPolicyScreen = () => {
  const navigation = useNavigation(); // Get the navigation instance

  const handleClose = () => {
    navigation.goBack(); // Handle the close button action
  };

  return (
    <View style={styles.container}>
      {/* Go Back Arrow */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" size={24} color={Color.black} />
        </TouchableOpacity>
        <TranslatedText
          style={styles.heading}
          text={'Privacy Policy'}></TranslatedText>
      </View>

      <ScrollView contentContainerStyle={styles.scrollViewContent}>
        <TranslatedText
          style={styles.sectionTitle}
          text={'Information We Collect'}></TranslatedText>
        <TranslatedText
          style={styles.sectionText}
          text={
            'To provide personalized news and updates, we may collect the following details from you:'
          }></TranslatedText>
        <TranslatedText
          style={styles.sectionText}
          text={
            '- Name \n- Class \n- School Name/College Name \n- Course and Year \n- Interests (e.g., sports, events, scholarships, etc.)'
          }></TranslatedText>

        <TranslatedText
          style={styles.sectionTitle}
          text={'How We Use Your Information'}></TranslatedText>
        <TranslatedText
          style={styles.sectionText}
          text={'We collect your information to:'}></TranslatedText>
        <TranslatedText
          style={styles.sectionText}
          text={
            '- Deliver personalized news based on your educational profile and interests\n- Provide relevant updates, such as local events, scholarship opportunities, and educational news\n- Enhance your user experience by curating content that matches your interests and academic profile'
          }></TranslatedText>

        <TranslatedText
          style={styles.sectionTitle}
          text={'Data Sharing and Security'}></TranslatedText>
        <TranslatedText
          style={styles.sectionText}
          text={
            'Your information is only used within Companion to enhance your experience. We do not sell or share your data with third parties without your explicit consent, except as required by law. We implement industry-standard security measures to protect your data from unauthorized access.'
          }></TranslatedText>

        <TranslatedText
          style={styles.sectionTitle}
          text={'User Control'}></TranslatedText>
        <TranslatedText
          style={styles.sectionText}
          text={
            'You have the right to access, modify, or delete your personal information within the app. If you wish to stop receiving personalized content or delete your profile, you can contact us or adjust the settings in the app.'
          }></TranslatedText>

        <TranslatedText
          style={styles.sectionTitle}
          text={'Third-Party Links'}></TranslatedText>
        <TranslatedText
          style={styles.sectionText}
          text={
            'Our app may contain links to external websites. Please note that we are not responsible for the privacy practices of these websites.'
          }></TranslatedText>

        <TranslatedText
          style={styles.sectionTitle}
          text={'Changes to this Policy'}></TranslatedText>
        <TranslatedText
          style={styles.sectionText}
          text={
            'We may update this Privacy Policy periodically to reflect changes in our practices. We encourage you to review this page regularly to stay informed.'
          }></TranslatedText>

        <TranslatedText
          style={styles.sectionTitle}
          text={'Contact Us'}></TranslatedText>
        <TranslatedText
          style={styles.sectionText}
          text={
            'If you have any questions or concerns about this Privacy Policy, please reach out to us at'
          }></TranslatedText>
      </ScrollView>

      {/* Close Button */}
      <View style={styles.buttonContainer}>
        <TouchableOpacity style={styles.closeButton} onPress={handleClose}>
          <TranslatedText
            style={styles.buttonText}
            text={'Close'}></TranslatedText>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollViewContent: {
    padding: 20,
    backgroundColor: Color.colorDimgray,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    backgroundColor: Color.white, // Adjust based on your design
  },
  heading: {
    fontSize: 24,
    fontWeight: 'bold',
    marginLeft: 20, // Add spacing to align title away from the arrow
    color: Color.black,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 20,
    marginBottom: 5,
    color: Color.black,
  },
  sectionText: {
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 10,
    color: Color.black,
  },
  bold: {
    fontWeight: 'bold',
  },
  buttonContainer: {
    padding: 20,
    backgroundColor: Color.white, // Adjust to match your app design
    alignItems: 'center',
  },
  closeButton: {
    backgroundColor: '#007BFF', // Primary blue color
    paddingVertical: 15,
    paddingHorizontal: 40,
    borderRadius: 5,
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});

export default PrivacyPolicyScreen;
