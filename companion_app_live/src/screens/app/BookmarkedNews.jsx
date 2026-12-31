import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import React, {useEffect, useState} from 'react';
import {Color, FontFamily, FontSize} from '../../GlobalStyles';
import NEWS_API from '../../services/NewsService';
import {useSelector} from 'react-redux';
import NewsChlid from '../../components/NewsChlid';
import Ionicons from 'react-native-vector-icons/Ionicons';
import TranslatedText from '../../components/TranslatedText';

const BookmarkedNews = ({renderOn}) => {
  const [bookMarkedNews, setBookmarkedNews] = useState([]);
  const [loading, setLoading] = useState(false); // Loading state
  const [refreshing, setRefreshing] = useState(false); // Refreshing state
  const {userInfo, token} = useSelector(state => state.user);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const fetchAllBookmarkedNews = async () => {
    try {
      if (loading) return; // Prevent multiple requests
      setLoading(true);
      const res = await NEWS_API.allBookmarkedNews(page, token);
      if (res.status === 200) {
        if (res.data.data.length === 0) {
          setHasMore(false); // No more data to fetch
          return;
        }
        setBookmarkedNews(prevData =>
          prevData.length > 0 ? [...prevData, ...res.data.data] : res.data.data,
        );
        setPage(prev => prev + 1);
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
      setRefreshing(false); // End pull-to-refresh
    }
  };

  const onRefresh = async () => {
    try {
      const res = await NEWS_API.allBookmarkedNews(1, token);

      if (res.status === 200) {
        setBookmarkedNews(res.data.data);
        setPage(2);
        setHasMore(true);
      }
    } catch (error) {
      console.log('something went wrong');
    }
  };

  useEffect(() => {
    fetchAllBookmarkedNews();
  }, []);

  useEffect(() => {
    const refetchBookmarks = async () => {
      try {
        const res = await NEWS_API.allBookmarkedNews(1, token);

        if (res.status === 200) {
          setBookmarkedNews(res.data.data);
          setPage(2);
          setHasMore(true);
        }
      } catch (error) {
        console.log('something went wrong');
      }
    };
    refetchBookmarks();
  }, [userInfo?.bookmarkedNews?.length]);

  const loadMoreBookmarks = () => {
    if (hasMore && !loading) {
      fetchAllBookmarkedNews();
    }
  };

  return (
    <View
      style={[
        renderOn === 'profileScreen' ? {padding: 0} : {padding: 16},
        {flex: 1, backgroundColor: Color.colorDimgray},
      ]}>
      {renderOn !== 'profileScreen' && (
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
            text={'YOUR BOOKMARKS'}></TranslatedText>
          <TouchableOpacity>
            <Ionicons
              name="bookmarks"
              size={26}
              color={Color.primaryBlue}
              onPress={() => {}}
            />
          </TouchableOpacity>
        </View>
      )}
      <FlatList
        data={bookMarkedNews}
        renderItem={({item}) => <NewsChlid news={item} />}
        ListEmptyComponent={() => (
          <View
            style={{flex: 1, justifyContent: 'center', alignItems: 'center'}}>
            <TranslatedText
              style={{fontSize: FontSize.fs_16, color: Color.black}}
              text={'No content available'}></TranslatedText>
          </View>
        )}
        showsVerticalScrollIndicator={false}
        style={{flex: 1, marginBottom: 0}}
        onEndReached={loadMoreBookmarks} // Load more when scrolling to end
        onEndReachedThreshold={0.5}
        ListFooterComponent={() =>
          loading && hasMore ? (
            <ActivityIndicator size="large" color={Color.primaryBlue} />
          ) : null
        }
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[Color.primaryBlue]}
            tintColor={Color.primaryBlue} // Set the loader color to primaryBlue
          />
        }
      />
    </View>
  );
};

export default BookmarkedNews;
