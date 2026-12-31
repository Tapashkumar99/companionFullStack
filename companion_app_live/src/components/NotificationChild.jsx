import {
  StyleSheet,
  Text,
  View,
  Image,
  TouchableOpacity,
  Alert,
} from 'react-native';
import React, {useState} from 'react';
import {Color, FontFamily, FontSize} from '../GlobalStyles';
import {navigate} from '../services/NavigationService';
import {Routes} from '../Navigation/Routes';
import {timeAgo} from '../helper/timeAgo';
import {useSelector} from 'react-redux';
import NEWS_API from '../services/NewsService';
import CustomAlert from './CustomAlert';
import LazyLoadingImage from './LazyLoadingImage';
import TranslatedText from './TranslatedText';

const NotificationChild = ({notification}) => {
  const {userInfo, token} = useSelector(state => state.user);
  const [modalVisible, setModalVisible] = useState(false);

  const handleRedirect = async ele => {
    try {
      if (
        ele?.screen &&
        ele?.screen === 'NewsDetails' &&
        ele?.id &&
        ele?.id.length > 0
      ) {
        const news = await NEWS_API.getSingleNews(token, ele.id);

        if (news.status === 200) {
          navigate(ele.screen, {newsId: ele.id, routeFrom: 'newsComp'});
        } else {
          setModalVisible(true);
        }
      }
    } catch (error) {
      console.log(error);
      setModalVisible(true);
    }
  };

  return (
    <TouchableOpacity
      style={styles.notificationCard}
      onPress={() => handleRedirect(notification)}>
      <LazyLoadingImage
        source={{
          uri: notification.imageUrl,
        }} // Replace with actual image URL
        style={styles.notificationImage}
      />
      <View style={styles.notificationContent}>
        <TranslatedText
          style={styles.notificationTitle}
          text={notification.message}></TranslatedText>
        <View style={styles.notificationMeta}>
          <TranslatedText
            style={styles.notificationTag}
            text={notification.tag?.label ?? 'Update'}></TranslatedText>
          <TranslatedText
            style={styles.notificationDate}
            text={timeAgo(notification.created_at)}></TranslatedText>
        </View>
      </View>
      <CustomAlert
        showAlert={modalVisible}
        setModalVisible={setModalVisible}
        title="Alert"
        message="News Not found"
        buttons={[
          {text: 'Cancel', onPress: () => console.log('Cancel Pressed')},
          {text: 'OK', onPress: () => console.log('OK Pressed')},
        ]}
        duration={3000} // Alert will dismiss after 5 seconds
      />
    </TouchableOpacity>
  );
};

export default NotificationChild;

const styles = StyleSheet.create({
  notificationCard: {
    flexDirection: 'row',
    backgroundColor: '#fff', // White background for notification card
    borderRadius: 10,
    marginBottom: 8,
    padding: 10,
  },
  notificationImage: {
    width: 80, // Adjust the image size accordingly
    height: 80,
    borderRadius: 12,
  },
  notificationContent: {
    flex: 1,
    marginLeft: 10,
    justifyContent: 'center',
  },
  notificationTitle: {
    fontSize: FontSize.fs_12,
    fontFamily: FontFamily.poppinsRegular,
    marginBottom: 5,
    color: Color.black,
  },
  notificationMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  notificationTag: {
    fontSize: FontSize.fs_12, // Smaller font size for tag
    fontFamily: FontFamily.poppinsRegular, // Tag font family
    color: 'blue', // Notification tag color (you can adjust)
  },
  notificationDate: {
    fontSize: FontSize.fs_12, // Smaller font size for date
    fontFamily: FontFamily.poppinsRegular, // Date font family
    color: '#888', // Grey color for the date
  },
});
