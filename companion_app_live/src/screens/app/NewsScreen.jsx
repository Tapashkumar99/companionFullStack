import {
  Animated,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  FlatList,
  ActivityIndicator,
  TextInput,
  Image,
  RefreshControl,
  StatusBar,
  Platform,
} from 'react-native';
import React, {useEffect, useRef, useState} from 'react';
import NewsComp from '../../components/NewsComp';
import {Color, FontFamily, FontSize} from '../../GlobalStyles';
import Ionicons from 'react-native-vector-icons/Ionicons';
import NEWS_API from '../../services/NewsService';
import {useDispatch, useSelector} from 'react-redux';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import {initializeSocket} from '../../services/SocketConnection';
import {setAllTags} from '../../../redux/Reducers/UserSlice';
import TranslatedText from '../../components/TranslatedText';

const CONTAINER_HEIGHT = 110;
const NewsScreen = () => {
  const {token} = useSelector(state => state.user);
  const [tags, setTags] = useState([]);
  const [allNews, setAllNews] = useState([]);
  const [filterTag, setFilterTag] = useState('');
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);

  const [search, setsearch] = useState(false);
  const [searchedText, setSearchedText] = useState('');
  const scrollY = useRef(new Animated.Value(0)).current;
  const offsetAnim = useRef(new Animated.Value(0)).current;
  const [refreshing, setRefreshing] = useState(false);

  const dispatch = useDispatch();

  // Calculate the clamped scroll position
  const clampedScroll = Animated.diffClamp(
    Animated.add(
      scrollY.interpolate({
        inputRange: [0, 1],
        outputRange: [0, 1],
        extrapolateLeft: 'clamp',
      }),
      offsetAnim,
    ),
    0,
    CONTAINER_HEIGHT,
  );

  let _clampedScrollValue = 0;
  let _offsetValue = 0;
  let _scrollValue = 0;

  useEffect(() => {
    scrollY.addListener(({value}) => {
      const diff = value - _scrollValue;
      _scrollValue = value;
      _clampedScrollValue = Math.min(
        Math.max(_clampedScrollValue + diff, 0),
        CONTAINER_HEIGHT,
      );
    });

    offsetAnim.addListener(({value}) => {
      _offsetValue = value;
    });
  }, []);

  let scrollEndTimer = null;

  const onMomentumScrollBegin = () => {
    clearTimeout(scrollEndTimer);
  };

  const onMomentumScrollEnd = () => {
    const toValue =
      _scrollValue > CONTAINER_HEIGHT &&
      _clampedScrollValue > CONTAINER_HEIGHT / 2
        ? _offsetValue + CONTAINER_HEIGHT
        : _offsetValue - CONTAINER_HEIGHT;

    Animated.timing(offsetAnim, {
      toValue,
      duration: 500,
      useNativeDriver: true,
    }).start();
  };

  const onScrollEndDrag = () => {
    scrollEndTimer = setTimeout(onMomentumScrollEnd, 250);
  };

  const headerTranslate = clampedScroll.interpolate({
    inputRange: [0, CONTAINER_HEIGHT],
    outputRange: [0, -CONTAINER_HEIGHT], // Hide when scrolling up, show when scrolling down
    extrapolate: 'clamp',
  });

  // Fetch initial news based on filterTag
  const getAllNews = async () => {
    try {
      setIsLoading(true);
      const payload = {
        page: 1,
        searched: searchedText.trim(),
        tag: filterTag,
        category: '',
      };
      const res = await NEWS_API.getAllNews(token ?? '', payload);
      if (res.status === 200) {
        setAllNews(res.data.news);
        setPage(2); // Next page
        if (res.data.news.length === 0) {
          setHasMore(false); // No more data to load
        }
      }
    } catch (error) {
      console.log(error);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle pull-to-refresh logic
  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      const payload = {
        page: 1,
        searched: searchedText.trim(),
        tag: filterTag,
        category: '',
      };
      const res = await NEWS_API.getAllNews(token ?? '', payload);
      if (res.status === 200) {
        setAllNews(res.data.news);
        setPage(2); // Reset to page 2
        setHasMore(res.data.news.length !== 0); // Update hasMore based on the result
      }
    } catch (error) {
      console.error(error);
    } finally {
      setRefreshing(false);
    }
  };

  // Fetch more news for pagination
  const fetchMoreData = async () => {
    if (!hasMore || isLoading) return;

    setIsLoading(true);
    try {
      const payload = {
        page: page,
        searched: searchedText.trim(),
        tag: filterTag,
        category: '',
      };
      const res = await NEWS_API.getAllNews(token ?? '', payload);
      if (res.status === 200) {
        const newData = res.data.news;
        setAllNews(prevNews => [...prevNews, ...newData]);
        setPage(prevPage => prevPage + 1); // Increment page
        if (newData.length === 0) {
          setHasMore(false); // No more data to load
        }
      }
    } catch (error) {
      console.error('Error fetching more news:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getAllTags = async () => {
    try {
      let hasMoreTag = true;
      let page = 1;
      setTags([]);
      while (hasMoreTag) {
        const res = await NEWS_API.getTags(token ?? '', page);
        if (res.status === 200) {
          if (res.data.length < 10) {
            hasMoreTag = false;
          }
          if (page == 1) {
            res.data.unshift({label: 'For You', value: '', _id: ''});
          }
          setTags(prev => [...prev, ...res.data]);
          page += 1;
        }
      }
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    getAllNews();
  }, [filterTag, searchedText]);

  useEffect(() => {
    getAllTags();
  }, []);

  useEffect(() => {
    dispatch(setAllTags(tags));
  }, [tags.length]);

  // Render footer for FlatList (Loading indicator)
  const renderFooter = () => {
    return isLoading ? (
      <ActivityIndicator size="large" color={Color.primaryBlue} />
    ) : null;
  };

  useEffect(() => {
    // Listen for the 'newsLiked' event
    const socketInstance = initializeSocket();

    socketInstance.on('connect', () => {
      console.log('connected to socket server');
    });

    socketInstance.on('newsLiked', data => {
      // console.log('News Liked:', data); // You can see the data in the console

      // Update the news list with the new like count
      setAllNews(prevNews =>
        prevNews.map(news =>
          news._id === data.newsId
            ? {...news, likeCount: news.likeCount + 1}
            : news,
        ),
      );
    });

    socketInstance.on('dislikeNews', data => {
      // console.log('News disLiked:', data); // You can see the data in the console

      // Update the news list with the new like count
      setAllNews(prevNews =>
        prevNews.map(news =>
          news._id === data.newsId
            ? {...news, likeCount: news.likeCount - 1}
            : news,
        ),
      );
    });

    // Clean up the connection when the component unmounts
    return () => {
      socketInstance.disconnect();
    };
  }, []);

  const handleSearch = value => {
    setAllNews([]);
    setPage(1);
    setHasMore(true);
    setSearchedText(value);
  };

  return (
    <View style={{flex: 1, backgroundColor: Color.colorDimgray}}>
      {/* Animated TopNav */}
      <Animated.View
        style={[
          styles.topNav,
          {top: 0, transform: [{translateY: headerTranslate}]}, // Translate topNav based on headerTranslate
        ]}>
        <View
          style={{
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 10,
            padding: 4,
          }}>
          {!search && (
            <Image
              source={require('../../assets/logo.png')}
              style={{
                height: 30,
                width: 30,
                objectFit: 'cover',
                borderRadius: 4,
              }}
            />
          )}
          {!search ? (
            <Image
              source={require('../../assets/companion_logo.png')}
              style={{height: 30, width: 120, objectFit: 'contain'}}
            />
          ) : (
            <TextInput
              style={{
                backgroundColor: '#fff',
                flex: 1,
                paddingLeft: 16,
                fontFamily: FontFamily.poppinsRegular,
                fontSize: FontSize.fs_14,
                paddingRight: 10,
                color: Color.black,
                borderRadius: 99,
                height: 40,
              }}
              placeholder="Search here..."
              placeholderTextColor={'#ccc'}
              onChangeText={handleSearch}
              value={searchedText}
            />
          )}

          {!search ? (
            <TouchableOpacity
              style={{marginLeft: 8}}
              onPress={() => {
                setSearchedText('');
                setsearch(!search);
              }}>
              <Ionicons name="search-outline" size={26} color="#888888" />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={{marginLeft: 8}}
              onPress={() => {
                setSearchedText('');
                setsearch(!search);
                if (searchedText.trim() != '') {
                  setPage(1);
                  setAllNews([]);
                  setHasMore(true);
                }
              }}>
              <MaterialIcons name="cancel" size={26} color="#888888" />
            </TouchableOpacity>
          )}
        </View>

        {/* Explore More Tags Section */}
        <View style={[search ? styles.exploreMore : '']}>
          <FlatList
            data={tags}
            horizontal
            keyExtractor={(item, index) => item._id}
            showsHorizontalScrollIndicator={false}
            renderItem={({item}) => (
              <TouchableOpacity
                style={[
                  styles.tag,
                  item._id === filterTag
                    ? styles.selectedBtn
                    : styles.unSelectedBtn,
                ]}
                onPress={() => {
                  setFilterTag(item._id);
                  setPage(1);
                  setAllNews([]);
                  setHasMore(true);
                }}>
                <TranslatedText
                  style={[styles.tagText]}
                  className={
                    item._id === filterTag ? 'text-white' : 'text-black'
                  }
                  text={item.label}></TranslatedText>
              </TouchableOpacity>
            )}
          />
        </View>
      </Animated.View>

      {/* News List with Pagination */}
      <Animated.FlatList
        data={allNews}
        ListEmptyComponent={() => (
          <View
            style={{
              flex: 1,
              justifyContent: 'center',
              alignItems: 'center',
              marginTop: 100, // Adjust this value based on your header height
            }}>
            <TranslatedText
              style={{
                fontSize: 16,
                color: '#666',
                textAlign: 'center',
              }}
              text={'No News Available'}></TranslatedText>
          </View>
        )}
        renderItem={({item, index}) => <NewsComp news={item} index={index} />}
        keyExtractor={(item, index) => index.toString()}
        ListFooterComponent={renderFooter} // Loading indicator
        onEndReached={fetchMoreData} // Fetch more data when scrolling to end
        onEndReachedThreshold={0.5} // How close to the end to fetch more data
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          // paddingBottom: 70,
          paddingHorizontal: 8,
          paddingTop: search ? 110 : 90,
        }} // To prevent news hiding under the bottom navigation
        onScroll={Animated.event(
          [{nativeEvent: {contentOffset: {y: scrollY}}}],
          {useNativeDriver: true}, // Update scrollY value on scroll
        )}
        onMomentumScrollBegin={onMomentumScrollBegin}
        onMomentumScrollEnd={onMomentumScrollEnd}
        onScrollEndDrag={onScrollEndDrag}
        refreshControl={
          <RefreshControl
            refreshing={refreshing} // Pull-to-refresh state
            onRefresh={handleRefresh} // Pull-to-refresh handler
            colors={[Color.primaryBlue]} // Loader color set to primaryBlue
          />
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  exploreMore: {
    marginBottom: 10,
  },
  tag: {
    backgroundColor: '#e0e0e0',
    borderRadius: 5,
    paddingVertical: 5,
    paddingHorizontal: 15,
    marginRight: 10,
  },
  tagText: {
    fontSize: FontSize.fs_12,
    fontFamily: FontFamily.poppinsRegular,
  },
  selectedBtn: {
    backgroundColor: Color.primaryBlue,
  },
  unSelectedBtn: {
    backgroundColor: '#e0e0e0',
  },
  topNav: {
    position: 'absolute',
    width: '100%',
    backgroundColor: Color.colorDimgray,
    zIndex: 10,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
});

export default NewsScreen;
