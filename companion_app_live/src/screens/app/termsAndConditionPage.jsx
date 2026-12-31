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

const TermsAndConditionsScreen = () => {
  const navigation = useNavigation(); // Get the navigation instance

  const handleClose = () => {
    navigation.goBack(); // Handle the close button action (can be customized as needed)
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
          text={'Terms and Conditions'}></TranslatedText>
      </View>

      <ScrollView contentContainerStyle={styles.scrollViewContent}>
        <TranslatedText
          style={styles.sectionTitle}
          text={'Acceptance of Terms'}></TranslatedText>
        <TranslatedText
          style={styles.sectionText}
          text={`By accessing or using Companion, you acknowledge and agree to our Terms and Conditions, as well as our Privacy Policy. If you do not agree with these terms, we kindly request that you refrain from using the app.`}></TranslatedText>

        <TranslatedText
          style={styles.sectionTitle}
          text={'Eligibility'}></TranslatedText>
        <TranslatedText
          style={styles.sectionText}
          text={
            'Companion is designed for students. By using the app, you confirm that:'
          }></TranslatedText>
        <TranslatedText
          style={styles.sectionText}
          text={
            '- You are a student or have a legitimate interest in student-related news.\n- The information you provide, such as your name, school/college details, and interests, is accurate and up to date.'
          }></TranslatedText>

        <TranslatedText
          style={styles.sectionTitle}
          text={'User Accounts and Registration'}></TranslatedText>
        <TranslatedText
          style={styles.sectionText}
          text={
            'To use certain features of Companion , you may need to register an account. You agree to:'
          }></TranslatedText>
        <TranslatedText
          style={styles.sectionText}
          text={
            '- Provide accurate, current, and complete information during registration.\n- Keep your account details secure and confidential.'
          }></TranslatedText>

        <TranslatedText
          style={styles.sectionTitle}
          text={'User Responsibilities'}></TranslatedText>
        <TranslatedText
          style={styles.sectionText}
          text={'As a user of Companion, you agree to:'}></TranslatedText>
        <TranslatedText
          style={styles.sectionText}
          text={
            '- Use the app solely for personal, non-commercial purposes.\n- Refrain from posting or sharing inappropriate, offensive, or illegal content.\n- Respect the intellectual property rights of Companion and any third parties.'
          }></TranslatedText>

        <TranslatedText
          style={styles.sectionTitle}
          text={'Content and Intellectual Property'}></TranslatedText>
        <TranslatedText
          style={styles.sectionText}
          text={
            'All content, features, and services provided by Companion are owned by us or our content providers. You may not copy, reproduce, distribute, or create derivative works from any content in the app without explicit permission.'
          }></TranslatedText>

        <TranslatedText
          style={styles.sectionTitle}
          text={'Personalized News and Recommendations'}></TranslatedText>
        <TranslatedText
          style={styles.sectionText}
          text={
            'Our app delivers personalized news and recommendations based on the profile details and interests you provide. While we strive to offer accurate and relevant content, Companion does not guarantee the accuracy, completeness, or timeliness of any news or information shared.'
          }></TranslatedText>

        <TranslatedText
          style={styles.sectionTitle}
          text={'Third-Party Links and Services'}></TranslatedText>
        <TranslatedText
          style={styles.sectionText}
          text={
            'Companion may contain links to third-party websites or services. These links are provided for your convenience, and we are not responsible for the content, privacy policies, or practices of any third-party services.'
          }></TranslatedText>

        <TranslatedText
          style={styles.sectionTitle}
          text={'Account Termination'}></TranslatedText>
        <TranslatedText
          style={styles.sectionText}
          text={
            'We reserve the right to suspend or terminate your account at our discretion, especially if:'
          }></TranslatedText>
        <TranslatedText
          style={styles.sectionText}
          text={
            '- You violate any of these Terms and Conditions.\n- You engage in any activity that harms the Companion platform or its users.'
          }></TranslatedText>

        <TranslatedText
          style={styles.sectionTitle}
          text={'Limitation of Liability'}></TranslatedText>
        <TranslatedText
          style={styles.sectionText}
          text={
            'Companion is provided "as is," and we do not guarantee uninterrupted service or error-free functionality. In no event shall Companion be held liable for any indirect, incidental, or consequential damages arising from the use of our app.'
          }></TranslatedText>

        <TranslatedText
          style={styles.sectionTitle}
          text={'Changes to the Terms'}></TranslatedText>
        <TranslatedText
          style={styles.sectionText}
          text={
            'We may update these Terms and Conditions from time to time. Continued use of the app after such changes indicates your acceptance of the updated terms.'
          }></TranslatedText>

        <TranslatedText
          style={styles.sectionTitle}
          text={'Governing Law'}></TranslatedText>
        <TranslatedText
          style={styles.sectionText}
          text={
            'These Terms and Conditions shall be governed by and construed in accordance with the laws of Indore Jurisdiction. Any disputes arising from these terms will be resolved in the courts of Indore.'
          }></TranslatedText>

        <TranslatedText
          style={styles.sectionTitle}
          text={'Contact Us'}></TranslatedText>
        <TranslatedText
          style={styles.sectionText}
          text={
            'If you have any questions or concerns regarding these Terms and Conditions, please contact us at '
          }
          extraText={
            <Text style={styles.bold}>your.companions.co@gmail.com</Text>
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

export default TermsAndConditionsScreen;
