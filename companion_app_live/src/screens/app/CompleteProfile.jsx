import {StyleSheet, Text, View, TouchableOpacity} from 'react-native';
import React, {useState} from 'react';
import EditProfileComp from '../../components/EditProfileComp';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {FontSize, Color, FontFamily} from '../../GlobalStyles';
import TranslatedText from '../../components/TranslatedText';

const CompleteProfile = () => {
  const [page, setPage] = useState(1);
  return (
    <View style={{backgroundColor: '#f8f8f8', flex: 1, padding: 16}}>
      {page === 1 && (
        <>
          <View style={{display: 'flex', flexDirection: 'row'}}>
            {/* <Ionicons
              name="arrow-back"
              size={26}
              color="#888888"
              onPress={() => {}}
            /> */}
            <TranslatedText
              style={styles.title}
              text={'COMPLETE YOUR PROFILE'}></TranslatedText>
          </View>

          <TranslatedText
            style={styles.subtitle}
            text={
              'Please Answer These Question To Complete Your Profile'
            }></TranslatedText>

          <EditProfileComp setPage={setPage} page={page} />
        </>
      )}
      {page === 2 && (
        <>
          <View style={{display: 'flex', flexDirection: 'row'}}>
            <Ionicons
              name="arrow-back"
              size={26}
              color="#888888"
              onPress={() => {
                setPage(1);
              }}
            />
            <TranslatedText
              style={styles.title}
              text={'COMPLETE YOUR PROFILE'}></TranslatedText>
          </View>

          <TranslatedText
            style={styles.subtitle}
            text={
              'Please Answer These Question To Complete Your Profile'
            }></TranslatedText>

          <EditProfileComp setPage={setPage} page={page} />
        </>
      )}
      {page === 3 && (
        <>
          <View style={{display: 'flex', flexDirection: 'row'}}>
            <Ionicons
              name="arrow-back"
              size={26}
              color="#888888"
              onPress={() => {
                setPage(2);
              }}
            />
            <TranslatedText
              style={styles.title}
              text={'CHOOSE INTEREST NEWS'}></TranslatedText>
          </View>

          <TranslatedText
            style={styles.subtitle}
            text={
              'Get better recommendations by selecting your interests in your career'
            }></TranslatedText>

          <EditProfileComp setPage={setPage} page={page} />
        </>
      )}
    </View>
  );
};

export default CompleteProfile;

const styles = StyleSheet.create({
  title: {
    fontSize: FontSize.fs_22,
    color: Color.black,
    fontFamily: FontFamily.poppinsMedium,
    marginLeft: 16,
    marginBottom: 20,
  },
  subtitle: {
    fontSize: FontSize.fs_14,
    color: Color.black,
    fontFamily: FontFamily.poppinsRegular,
    borderLeftWidth: 4,
    borderLeftColor: Color.primaryBlue,
    paddingLeft: 16,
    marginLeft: 4,
  },
});
