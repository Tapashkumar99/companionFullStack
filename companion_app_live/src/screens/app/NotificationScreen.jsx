import {
  View,
  Text,
  FlatList,
  Image,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import {Color, FontFamily, FontSize} from '../../GlobalStyles';
import NewsChlid from '../../components/NewsChlid';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {useEffect, useState} from 'react';
import {useSelector} from 'react-redux';
import {NOTIFICATION_API} from '../../services/NotificationService';
import NotificationChild from '../../components/NotificationChild';
import {translateText} from '../../helper/translateText';
import TranslatedText from '../../components/TranslatedText';

const NewsItem = ({news}) => (
  <View style={styles.newsItemContainer}>
    <Image source={{uri: news.image}} style={styles.image} />
    <View style={styles.newsTextContainer}>
      <TranslatedText
        style={styles.newsTitle}
        text={news.title}></TranslatedText>
      <TranslatedText
        style={styles.timestamp}
        text={news.timestamp}></TranslatedText>
    </View>
  </View>
);

const NotificationScreen = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false); // Loader state
  const [isRefreshing, setIsRefreshing] = useState(false); // For pull-to-refresh
  const [hasMore, setHasMore] = useState(true); // Check if more data is available
  const [page, setPage] = useState(1); // Pagination page
  const {token} = useSelector(state => state.user);

  // Fetch all notifications with pagination
  const fetchAllNotification = async (reset = false) => {
    if (loading) return; // Prevent multiple requests

    setLoading(true);
    try {
      const res = await NOTIFICATION_API.allNotification(token, page);

      if (res.status === 200) {
        const newNotifications = res.data;

        // Check if more notifications are available
        if (newNotifications.length === 0) {
          setHasMore(false); // No more data to fetch
        }

        setNotifications(prevNotifications =>
          reset
            ? newNotifications
            : [...prevNotifications, ...newNotifications],
        );

        // Only increment the page if we're not resetting
        setPage(prev => prev + 1); // Increment the page after fetching
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
      setIsRefreshing(false); // End pull-to-refresh
    }
  };

  useEffect(() => {
    fetchAllNotification();
  }, []);

  // Handle loading more data when reaching the end of the list
  const loadMoreNotifications = () => {
    if (hasMore && !loading) {
      fetchAllNotification();
    }
  };

  // Handle pull-to-refresh
  const refreshNotifications = async () => {
    try {
      const res = await NOTIFICATION_API.allNotification(token, 1);

      if (res.status === 200) {
        setNotifications(res.data);
        setPage(2);
        setHasMore(true);
      }
    } catch (error) {
      console.log('something went wrong');
    }
  };

  return (
    <View style={styles.container}>
      <View
        style={{
          display: 'flex',
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 4,
          padding: 4,
        }}>
        <TranslatedText
          style={{
            fontFamily: FontFamily.interSemiBold,
            color: Color.black,
            fontSize: FontSize.fs_18,
          }}
          text={'NOTIFICATIONS'}></TranslatedText>
        <TouchableOpacity>
          <Ionicons
            name="notifications"
            size={26}
            color={Color.primaryBlue}
            onPress={() => {}}
          />
        </TouchableOpacity>
      </View>

      {notifications.length > 0 ? (
        <FlatList
          data={notifications}
          keyExtractor={item => item._id}
          renderItem={({item, key}) => (
            <NotificationChild key={key} notification={item} />
          )}
          showsVerticalScrollIndicator={false}
          onEndReached={loadMoreNotifications} // Load more when scrolling to end
          onEndReachedThreshold={0.5} // Trigger when 50% from the bottom
          ListFooterComponent={() =>
            loading && hasMore ? (
              <ActivityIndicator size="large" color={Color.primaryBlue} />
            ) : null
          } // Show loader while fetching more data
          style={{flex: 1, marginBottom: 0}}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={refreshNotifications}
              colors={[Color.primaryBlue]} // Change pull-to-refresh color here
              tintColor={Color.primaryBlue} // iOS indicator color
            />
          }
        />
      ) : (
        <View style={styles.flexContainer}>
          <TranslatedText
            style={{
              fontFamily: FontFamily.poppinsMedium,
              fontSize: FontSize.fs_18,
              color: Color.black,
            }}
            text={'No notification yet to display!'}></TranslatedText>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: Color.colorDimgray,
  },
  header: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
    padding: 4,
  },
  headerTitle: {
    fontFamily: FontFamily.interSemiBold,
    color: Color.black,
    fontSize: FontSize.fs_18,
  },
  newsItemContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 10,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 1,
  },
  image: {
    width: 60,
    height: 60,
    borderRadius: 30,
    marginRight: 12,
  },
  newsTextContainer: {
    flex: 1,
  },
  newsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  timestamp: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
  },
  flexContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default NotificationScreen;
