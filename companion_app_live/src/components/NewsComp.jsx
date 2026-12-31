import {
  StyleSheet,
  Text,
  View,
  Image,
  TouchableOpacity,
  Animated,
  Alert,
  ActivityIndicator,
} from 'react-native';
import React, {useEffect, useRef, useState} from 'react';
import {SafeAreaView} from 'react-native';
import {Color, FontFamily, FontSize} from '../GlobalStyles';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import {timeAgo} from '../helper/timeAgo';
import {navigate, navigationRef} from '../services/NavigationService';
import {Routes} from '../Navigation/Routes';
import NEWS_API from '../services/NewsService';
import {useDispatch, useSelector} from 'react-redux';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {setToken, setUserInfo} from '../../redux/Reducers/UserSlice';
import Share from 'react-native-share';
import RNFetchBlob from 'rn-fetch-blob';
// import POLL_API from '../services/PollService';
import {linking} from '../../App';
import {expiredNews} from '../helper/calulateExpiredNews';
import FastImage from 'react-native-fast-image';
import LazyLoadingImage from './LazyLoadingImage';
import TranslatedText from './TranslatedText';
import {createDynamicLink} from '../helper/generateDynamicLink';

const NewsComp = React.memo(({news, index}) => {
  const {token, userInfo} = useSelector(state => state.user);
  const [selectedOption, setSelectedOption] = useState(null);
  const [polls, setPolls] = useState([]);
  const dispatch = useDispatch();
  const animationValue = useRef(new Animated.Value(0)).current; // Animation value for rotation

  const handleOptionSelect = optionId => {
    setSelectedOption(optionId);
  };

  const [isSaved, setIsSaved] = useState(
    userInfo.bookmarkedNews.includes(news._id),
  );

  const handleLike = async id => {
    try {
      const res = await NEWS_API.saveLikedNews(token, news._id);
      if (res.status === 200) {
        dispatch(setToken(res.data.token));
        dispatch(setUserInfo(res.data));
        await AsyncStorage.setItem('user-token', res.data.token);
        await AsyncStorage.setItem('user-detail', JSON.stringify(res.data));
      }
    } catch (error) {
      console.log(error);
    }
  };

  // useEffect(() => {
  //   const getAllPolls = async () => {
  //     try {
  //       const res = await POLL_API.getAllPoll(token);
  //       if (res.status === 200) {
  //         setPolls(res.data);
  //       }
  //     } catch (error) {
  //       console.log(error);
  //     }
  //   };

  //   getAllPolls();
  // }, []);

  const handleBookmarkedNews = async id => {
    setIsSaved(!isSaved);
    try {
      const res = await NEWS_API.bookmarkNews(token, id);
      if (res.status === 200) {
        dispatch(setToken(res.data.token));
        dispatch(setUserInfo(res.data));
        await AsyncStorage.setItem('user-token', res.data.token);
        await AsyncStorage.setItem('user-detail', JSON.stringify(res.data));
      }
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    // Trigger the flip animation
    Animated.timing(animationValue, {
      toValue: !userInfo.likedNews.includes(news._id) ? 0 : 1, // 0 for initial state, 1 for 180 degrees rotation
      duration: 300, // Animation duration
      useNativeDriver: true, // Use native driver for better performance
    }).start();
  }, [userInfo.likedNews]);

  // Interpolate the rotation value to rotate between 0 and 180 degrees
  const rotate = animationValue.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '180deg'],
  });

  const handleShare = async ele => {
    let imagePath = null;
    const awarenessMessage =
      "🚨 Get Informed! Don't Miss Out on the Latest News 🚨"; // Awareness message

    const newsLink = `https://companion99.page.link/n3UL/NewsDetails?newsId=${ele._id}&routeFrom=newsComp`;

    const dynamicLink = await createDynamicLink(newsLink);

    RNFetchBlob.config({
      fileCache: true,
    })
      .fetch(
        'GET',
        `https://companion-7656.s3.ap-south-1.amazonaws.com/${ele.imageUrl}`,
      )
      // the image is now dowloaded to device's storage
      .then(resp => {
        // the image path you can use it directly with Image component
        imagePath = resp.path();
        return resp.readFile('base64');
      })
      .then(async base64Data => {
        var base64Data = `data:image/png;base64,` + base64Data;
        // here's base64 encoded image
        const shareOptions = {
          title: 'Share News',
          message: `${awarenessMessage}\n\n📰 ${ele.title}\n\n👉 Read more here: ${dynamicLink}`, // Awareness + News title + Link
          url: base64Data, // S3 image URL
        };
        try {
          await Share.open(shareOptions);
        } catch (error) {
          // Alert.alert('Error', 'Could not share the news.');
        }

        // remove the file from storage
        // return fs.unlink(imagePath);
      })
      .catch(err => {
        // Alert.alert('Error', 'Could not share the news.');
        console.error('Error sharing news:', err);
      });
  };

  const checkExpiry = expiredNews(news.expiresAt);

  return (
    <>
      <TouchableOpacity
        style={styles.newsCard}
        onPress={() =>
          navigate(Routes.NewsDetails, {
            newsId: news._id,
            routeFrom: 'newsComp',
          })
        }>
        <TranslatedText
          style={styles.newsTitle}
          numberOfLines={2}
          text={news.title}></TranslatedText>
        <View style={{position: 'relative'}}>
          <View
            style={[
              {position: 'absolute', left: 1, top: 6, zIndex: 1},
              checkExpiry
                ? {backgroundColor: 'red'}
                : {backgroundColor: 'green'},
            ]}>
            <TranslatedText
              style={{
                color: Color.white,
                paddingHorizontal: 4,
                fontSize: 12,
              }}
              text={checkExpiry ? 'Expired' : 'Latest'}></TranslatedText>
          </View>
          <LazyLoadingImage
            style={styles.newsImage}
            source={{
              uri: `https://companion-7656.s3.ap-south-1.amazonaws.com/${news.imageUrl}`,
            }}
          />
        </View>

        <View style={styles.trendingLabel}>
          <View style={{flexDirection: 'row'}}>
            <Image
              style={{width: 16, height: 16}}
              source={require('../assets/fire.png')}
            />
            <TranslatedText
              style={styles.trendingText}
              text={news.tag?.label ?? 'Trending'}></TranslatedText>
          </View>

          <TranslatedText
            style={styles.trendingText}
            text={timeAgo(news.created_at)}></TranslatedText>
        </View>

        <TranslatedText
          numberOfLines={3}
          style={{color: Color.black, fontFamily: FontFamily.poppinsRegular}}
          text={
            typeof news.content === 'string'
              ? news.content.replaceAll('\n', '')
              : news.content[1]?.heading ||
                news.content[1]?.summary ||
                news.content[1]?.subHeading
          }></TranslatedText>

        <View style={styles.reactions}>
          <TouchableOpacity
            style={styles.reactionButton}
            onPress={() => handleLike(news._id)}>
            {userInfo.likedNews.includes(news._id) && (
              <FontAwesome name="heart" size={18} color={Color.color_red} />
            )}

            {!userInfo.likedNews.includes(news._id) && (
              <FontAwesome name="heart-o" size={18} color={Color.gray_icon} />
            )}
            {/* <TranslatedText style={styles.reactionText}>{news.likeCount} </TranslatedText> */}
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.reactionButton}
            onPress={() => handleBookmarkedNews(news?._id)}>
            {userInfo.bookmarkedNews.includes(news._id) && (
              <FontAwesome
                name="bookmark"
                size={18}
                color={Color.primaryBlue}
              />
            )}

            {!userInfo.bookmarkedNews.includes(news._id) && (
              <FontAwesome
                name="bookmark-o"
                size={18}
                color={Color.colorGray_700}
              />
            )}
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.reactionButton}
            onPress={() =>
              navigate(Routes.NewsDetails, {
                newsId: news._id,
                routeFrom: 'commentComp',
              })
            }>
            <FontAwesome name="comment-o" size={18} color={Color.gray_icon} />
            {/* <TranslatedText style={styles.reactionText}>{news.comments.length} </TranslatedText> */}
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.reactionButton}
            onPress={() => handleShare(news)}>
            <FontAwesome name="share" size={18} color={Color.gray_icon} />
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
      {/* {(index + 1) % 5 == 0 && (
        <View
          style={styles.pollCard}
          key={`poll-${index - 4}`}
          className="bg-gray-100">
          <TranslatedText style={styles.newsTitle}>
            {polls[Math.floor(index / 4) - 1]?.title}
          </TranslatedText>
          <TranslatedText
            style={{color: Color.black, fontFamily: FontFamily.poppinsRegular}}>
            {polls[Math.floor(index / 4) - 1]?.description}
          </TranslatedText>
          {polls[Math.floor(index / 4) - 1]?.options.map(option => (
            <TouchableOpacity
              key={option.option_id}
              style={[styles.optionButton]}
              onPress={() => handleOptionSelect(option.option_id)}>
              <View
                className={`w-4 h-4 rounded-full border-[1px] border-gray-300 flex justify-center items-center`}>
                <View
                  className="w-2 h-2 rounded-full"
                  style={[
                    selectedOption === option.option_id && {
                      backgroundColor: Color.primaryBlue,
                    },
                  ]}></View>
              </View>
              <TranslatedText style={styles.optionText}>{option.text}</TranslatedText>
            </TouchableOpacity>
          ))}
        </View>
      )} */}
    </>
  );
});

export default NewsComp;

const styles = StyleSheet.create({
  newsCard: {
    backgroundColor: Color.white,
    borderRadius: 10,
    padding: 8,
    marginBottom: 10,
    gap: 12,
  },
  pollCard: {
    borderRadius: 10,
    padding: 8,
    marginBottom: 10,
    gap: 12,
  },
  newsImage: {
    width: '100%',
    height: 150,
    borderRadius: 10,
  },
  trendingLabel: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  trendingText: {
    color: Color.lightGrey,
    fontFamily: FontFamily.poppinsRegular,
    fontSize: FontSize.fs_12,
  },
  newsTitle: {
    fontSize: FontSize.fs_16,
    fontFamily: FontFamily.poppinsMedium,

    color: Color.black,
  },
  reactions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  reactionButton: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    // backgroundColor: Color.colorDimgray,
    padding: 8,
    borderRadius: 10,
  },
  reactionText: {
    marginLeft: 5,
    fontSize: FontSize.fs_12,
    fontFamily: FontFamily.poppinsRegular,
    color: Color.black,
  },
  optionButton: {
    padding: 10,
    backgroundColor: Color.white,
    borderRadius: 5,
    marginVertical: 1,
    flexDirection: 'row',
    gap: 4,
    elevation: 2,
  },
  selectedOption: {
    backgroundColor: '#d3d3d3',
  },
  optionText: {
    fontSize: 12,
    color: 'black',
  },
  placeholderContainer: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
  },
  spinner: {
    position: 'absolute',
  },
  hidden: {
    opacity: 0,
  },
});
