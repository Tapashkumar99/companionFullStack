import React, {useEffect, useState} from 'react';
import {View, Text, Image, StyleSheet, TouchableOpacity} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons'; // For other icons
import {Color, FontFamily, FontSize} from '../../GlobalStyles';
import {useSelector} from 'react-redux';
import BookmarkedNews from '../app/BookmarkedNews';
import Settings from '../../components/Settings';
import {navigate} from '../../services/NavigationService';
import {Routes} from '../../Navigation/Routes';
import LazyLoadingImage from '../../components/LazyLoadingImage';
import TranslatedText from '../../components/TranslatedText';

const ProfileScreen = () => {
  const {userInfo, token, tags} = useSelector(state => state.user);
  const [navs, setNavs] = useState([
    'About',
    'Bookmarks',
    'Replies',
    'Settings',
  ]);
  const [activeBtn, setActiveBtn] = useState('About');
  const [aboutData, setAboutData] = useState({
    profileSummary: '',
    education: null,
    interest: null,
  });

  // const handleAppShare = async () => {};

  useEffect(() => {
    // console.log(userInfo);

    switch (userInfo?.loginType) {
      case 'Educator':
        setAboutData(prev => ({
          ...prev,
          profileSummary: `${userInfo.name} is currently professor at ${userInfo.eduCollegeName}, ${userInfo.eduCollegeCity}`,
          education: null,
          interest: null,
        }));
        break;
      case 'Student':
        setAboutData(prev => ({
          ...prev,
          profileSummary: `${userInfo.name} is currently pursuing ${
            userInfo.studentBelongsTo === 'School'
              ? userInfo.studyingIn
              : userInfo.degreeName
          } from ${
            userInfo.studentBelongsTo === 'School'
              ? userInfo.schoolName
              : userInfo.collegeName
          }, ${
            userInfo.studentBelongsTo === 'School'
              ? userInfo.schoolCity
              : userInfo.collegeCity
          }`,
          education: {
            studyingIn: userInfo.studyingIn ?? '',
            schoolName: userInfo.schoolName ?? '',
            degreeName: userInfo.degreeName ?? '',
            collegeName: userInfo.collegeName ?? '',
            collegeCity: userInfo.collegeCity ?? '',
            schoolCity: userInfo.schoolCity ?? '',
          },
          interest: userInfo.listOfInterest,
        }));
        break;
      case 'Parent':
        setNavs(['Bookmarks', 'Replies', 'Settings']);
        setActiveBtn('Settings');
        setAboutData(prev => ({
          ...prev,
          profileSummary: null,
          education: null,
          interest: null,
        }));
        break;
      default:
        setAboutData(prev => ({
          ...prev,
          profileSummary: null,
          education: null,
          interest: null,
        }));
        break;
    }
  }, [userInfo.updated_at]);

  const About = () => {
    return Object.keys(aboutData).map(
      (ele, idx) =>
        aboutData[ele] && (
          <View
            key={idx}
            style={{
              borderRadius: 8,
              borderWidth: 1,
              paddingHorizontal: 16,
              paddingVertical: 8,
              marginVertical: 8,
              borderColor: Color.colorGray_500,
            }}>
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}>
              <TranslatedText
                style={{
                  color: Color.black,
                  fontFamily: FontFamily.poppinsMedium,
                  fontSize: FontSize.fs_18,
                }}
                text={`${
                  ele == 'profileSummary'
                    ? 'Profile Summary'
                    : ele == 'education'
                    ? 'Education'
                    : 'Interests'
                }`}></TranslatedText>
              <TouchableOpacity
                style={{padding: 8}}
                onPress={() =>
                  navigate(Routes.EditProfileScreen, {pages: idx + 1})
                }>
                <MaterialIcons
                  name="edit"
                  style={{color: Color.primaryBlue, fontSize: FontSize.fs_18}}
                />
              </TouchableOpacity>
            </View>
            {ele == 'profileSummary' && (
              <TranslatedText
                style={{
                  color: Color.black,
                  fontFamily: FontFamily.poppinsRegular,
                }}
                text={aboutData.profileSummary}></TranslatedText>
            )}

            {ele == 'education' && (
              <>
                {aboutData[ele]?.degreeName.length > 0 &&
                  aboutData[ele]?.collegeName.length > 0 && (
                    <TranslatedText
                      style={{
                        color: Color.black,
                        fontFamily: FontFamily.poppinsRegular,
                      }}
                      text={`${aboutData[ele]?.degreeName} - ${aboutData[ele]?.collegeName}`}></TranslatedText>
                  )}
                {aboutData[ele]?.studyingIn.length > 0 &&
                  aboutData[ele]?.schoolName.length > 0 && (
                    <TranslatedText
                      style={{
                        color: Color.black,
                        fontFamily: FontFamily.poppinsRegular,
                      }}
                      text={`${aboutData[ele]?.studyingIn} - ${aboutData[ele]?.schoolName}`}></TranslatedText>
                  )}
              </>
            )}

            {ele == 'interest' &&
              aboutData[ele].length > 0 &&
              tags
                .filter(item => aboutData[ele].includes(item._id))
                .map((data, idx) => (
                  <TranslatedText
                    style={{
                      color: Color.black,
                      fontFamily: FontFamily.poppinsRegular,
                    }}
                    key={idx}
                    text={data.label}></TranslatedText>
                ))}
          </View>
        ),
    );
  };

  return (
    <View style={styles.container}>
      {/* Profile Header */}
      <View style={styles.profileHeader}>
        <View
          style={{
            position: 'relative',
          }}>
          <LazyLoadingImage
            source={{uri: userInfo.profileImg}} // Replace with actual image URI
            style={styles.profileImage}
          />
          <View style={styles.completionContainer}>
            <TranslatedText
              style={styles.completionText}
              text={`${userInfo.profilePercentage}%`}></TranslatedText>
          </View>
        </View>

        <View style={styles.profileInfo}>
          <TranslatedText
            style={[styles.name, styles.blackText]}
            text={userInfo.name}
          />
          <TranslatedText
            style={styles.subtitle}
            text={`Hey I'm on Companion`}></TranslatedText>
          <TranslatedText
            style={styles.location}
            text={`📍 ${
              userInfo.schoolCity ||
              userInfo.collegeCity ||
              userInfo.eduCollegeCity
            }${
              (userInfo.schoolCity ||
                userInfo.collegeCity ||
                userInfo.eduCollegeCity) &&
              ', '
            }India`}></TranslatedText>
          <TranslatedText
            style={styles.joined}
            text={`🗓️ Joined On ${new Date(userInfo.created_at)
              .toLocaleDateString()
              .replaceAll('/', '-')}`}></TranslatedText>
        </View>

        {/* <TouchableOpacity
          style={{alignSelf: 'flex-start', paddingTop: 12}}
          onPress={handleAppShare}>
          <MaterialIcons
            name="share"
            style={{color: Color.primaryBlue, fontSize: 18}}
          />
        </TouchableOpacity> */}
      </View>

      {/* Nav tabs */}
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 8,
        }}>
        {navs.map((ele, idx) => (
          <TouchableOpacity
            onPress={() => setActiveBtn(ele)}
            style={[
              activeBtn === ele
                ? {borderBottomWidth: 2, borderColor: Color.primaryBlue}
                : {borderBottomWidth: 2, borderColor: Color.colorDimgray},
              {paddingVertical: 1},
            ]}
            key={idx}>
            <TranslatedText
              style={[
                styles.darkGreyText,
                {fontFamily: FontFamily.poppinsMedium},
              ]}
              text={ele}></TranslatedText>
          </TouchableOpacity>
        ))}
      </View>

      {activeBtn === 'About' && <About />}

      {activeBtn === 'Bookmarks' && (
        <BookmarkedNews renderOn={'profileScreen'} />
      )}
      {activeBtn === 'Replies' && (
        <View style={{flex: 1, alignItems: 'center', justifyContent: 'center'}}>
          <TranslatedText
            style={{color: Color.black, fontFamily: FontFamily.poppinsMedium}}
            text={'No Replies yet to display...'}></TranslatedText>
        </View>
      )}

      {activeBtn === 'Settings' && <Settings />}
    </View>
  );
};

// const MenuItem = ({icon, text}) => (
//   <TouchableOpacity style={styles.menuItem}>
//     <MaterialIcons name={icon} size={24} color="gray" />
//     <TranslatedText style={styles.menuText}>{(text)}</TranslatedText>
//     <Entypo name="chevron-right" size={24} color="gray" />
//   </TouchableOpacity>
// );

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    backgroundColor: Color.colorDimgray,
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 20,
  },
  profileImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  profileInfo: {
    marginLeft: 15,
  },
  name: {
    fontSize: 22,
    fontWeight: 'bold',
  },
  subtitle: {
    color: '#666',
  },
  location: {
    color: '#666',
    marginTop: 5,
  },
  joined: {
    color: '#666',
    marginTop: 5,
  },
  completionContainer: {
    position: 'absolute',
    alignItems: 'center',
    bottom: -8,
    left: 30,
    backgroundColor: Color.primaryBlue,
    paddingHorizontal: 8,
    paddingVertical: 1,
    borderRadius: 5,
  },
  completionText: {
    fontWeight: '600',
    color: Color.white,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  sectionContent: {
    fontSize: 16,
    lineHeight: 24,
  },
  blackText: {
    color: Color.black,
  },
  darkGreyText: {
    color: Color.colorGray_600,
  },
  menuContainer: {
    marginTop: 8,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  menuText: {
    fontSize: 16,
    marginLeft: 10,
    flex: 1,
    color: Color.black,
  },
});

export default ProfileScreen;
