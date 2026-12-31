import {
  StyleSheet,
  Text,
  View,
  Image,
  ScrollView,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Linking,
  Modal,
  useWindowDimensions,
  Alert,
  ToastAndroid,
} from 'react-native';
import React, {useEffect, useRef, useState, Suspense} from 'react';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {Color, FontFamily, FontSize} from '../../GlobalStyles';
import Feather from 'react-native-vector-icons/Feather';
import {timeAgo} from '../../helper/timeAgo';
import {GoBack} from '../../services/NavigationService';
import {useDispatch, useSelector} from 'react-redux';
import NEWS_API from '../../services/NewsService';
import {setToken, setUserInfo} from '../../../redux/Reducers/UserSlice';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {COMMENT_API} from '../../services/CommentService';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import Share from 'react-native-share';
import RNFetchBlob from 'rn-fetch-blob';
import {linking} from '../../../App';
import FastImage from 'react-native-fast-image';
import {expiredNews} from '../../helper/calulateExpiredNews';
import LazyLoadingImage from '../../components/LazyLoadingImage';
import TranslatedText from '../../components/TranslatedText';
import {createDynamicLink} from '../../helper/generateDynamicLink';

const NewsComments = React.lazy(() => import('../../components/NewsComments'));

const NewsDetailsScreen = ({route}) => {
  const inputRef = useRef(null);
  const {newsId, routeFrom} = route.params;
  const {userInfo, token} = useSelector(state => state.user);
  const dispatch = useDispatch();
  const [comment, setComment] = useState('');
  const [isCommented, setIsCommented] = useState(false);
  const [news, setNews] = useState(null);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const {width, height} = useWindowDimensions();
  const [isLike, setIsLike] = useState(false);
  const [isBookMarked, setIsBookmarked] = useState(false);

  const handleImagePress = () => {
    setModalVisible(true); // Show the modal when image is pressed
  };

  const handleCloseModal = () => {
    setModalVisible(false); // Close modal on background or image press
  };

  const handleBookmarkedNews = async id => {
    setIsBookmarked(!isBookMarked);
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

  const getNews = async () => {
    try {
      const res = await NEWS_API.getSingleNews(token, newsId);
      if (res.status === 200) {
        setNews(res.data);
        setIsLike(userInfo.likedNews.includes(res.data._id));
        setIsBookmarked(userInfo.bookmarkedNews.includes(res.data._id));
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false); // Set loading to false after data is fetched
      if (routeFrom === 'commentComp') {
        const timer = setTimeout(() => {
          if (inputRef.current) {
            inputRef.current.focus();
          }
        }, 100); // Add a small delay to ensure the screen transition is complete
        return () => clearTimeout(timer);
      }
    }
  };

  useEffect(() => {
    getNews();
  }, []);

  const validateField = () => {
    if (comment.trim().length === 0) {
      return false;
    }

    return true;
  };

  const handleSendNewComment = async () => {
    try {
      if (validateField()) {
        const payload = {description: comment, newsId: news._id};
        const res = await COMMENT_API.addComment(token, payload);
        if (res.status === 200) {
          setComment('');
          setIsCommented(!isCommented);
          ToastAndroid.showWithGravity(
            'Comment sended successfully!',
            ToastAndroid.SHORT,
            ToastAndroid.CENTER,
          );
        }
      }
    } catch (error) {
      console.log(error);
    }
  };

  const handleShare = async ele => {
    let imagePath = null;
    const newsLink = `https://companion99.page.link/n3UL/NewsDetails?newsId=${ele._id}&routeFrom=newsComp`;

    const dynamicLink = await createDynamicLink(newsLink);
    const awarenessMessage =
      "🚨 Get Informed! Don't Miss Out on the Latest News 🚨"; // Awareness message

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
          console.log(error);
        }

        // remove the file from storage
        // return fs.unlink(imagePath);
      })
      .catch(err => {
        console.log('Error sharing news:', err);
      });
  };

  const handleLike = async id => {
    setIsLike(!isLike);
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

  const handleRedirect = async link => {
    try {
      await Linking.openURL(link);
    } catch (error) {
      Alert.alert({
        title: 'Error',
        message: 'Cant open this link',
      });
    }
  };
  let checkExpiry = false;
  if (news) {
    checkExpiry = expiredNews(news.expiresAt);
  }

  if (loading) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color={Color.primaryBlue} />
        {/* Loading spinner */}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View
        style={{
          display: 'flex',
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: 16,
          paddingBottom: 8,
        }}>
        <TouchableOpacity onPress={() => GoBack()}>
          <Ionicons name="arrow-back" size={26} color={'#888888'} />
        </TouchableOpacity>
        <Image
          source={require('../../assets/companion_logo.png')}
          style={{height: 30, width: 120, objectFit: 'contain'}}
        />
        <TouchableOpacity onPress={() => handleBookmarkedNews(news?._id)}>
          {isBookMarked ? (
            <Ionicons name="bookmarks" size={26} color={Color.primaryBlue} />
          ) : (
            <Ionicons
              name="bookmarks-outline"
              size={26}
              color={Color.primaryBlue}
            />
          )}
        </TouchableOpacity>
      </View>

      <ScrollView>
        <View style={styles.modalContent}>
          <View style={styles.innerContainer}>
            <TouchableOpacity onPress={handleImagePress}>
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
                source={{
                  uri: `https://companion-7656.s3.ap-south-1.amazonaws.com/${news?.imageUrl}`,
                }}
                style={styles.newsImage}
              />
            </TouchableOpacity>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                width: '100%',
              }}>
              <View style={{flexDirection: 'row'}}>
                <Image
                  style={{width: 16, height: 16}}
                  source={require('../../assets/fire.png')}
                />
                <TranslatedText
                  style={styles.trendingText}
                  text={news?.tag?.label ?? 'Trending'}></TranslatedText>
              </View>
              <TranslatedText
                style={styles.trendingText}
                text={timeAgo(news?.created_at)}></TranslatedText>
            </View>

            <TranslatedText
              style={styles.newsTitle}
              text={news?.title}></TranslatedText>

            <View>
              {typeof news?.content === 'string'
                ? news?.content
                    ?.replaceAll('• ', '')
                    .split('\n')
                    ?.map((item, index) => {
                      return (
                        <View key={index} style={styles.itemContainer}>
                          <TranslatedText
                            selectable={true}
                            style={styles.headingText}
                            text={item}></TranslatedText>
                          {/* <TranslatedText style={styles.contentText}>I'm facing tough times, struggling for my family's sake. Every challenge is a step closer to securing a better future for them.</TranslatedText> */}
                        </View>
                      );
                    })
                : Object.keys(news?.content).map((item, index) => {
                    return (
                      <View key={index} style={styles.itemContainer}>
                        {news.content[item].summary && (
                          <TranslatedText
                            style={styles.contentText}
                            text={news.content[item].summary}></TranslatedText>
                        )}
                        {news.content[item].heading && (
                          <TranslatedText
                            selectable={true}
                            style={styles.headingText}
                            text={news.content[item].heading}></TranslatedText>
                        )}
                        {news.content[item].subHeading && (
                          <TranslatedText
                            style={styles.subHeadingText}
                            text={
                              news.content[item].subHeading
                            }></TranslatedText>
                        )}
                      </View>
                    );
                  })}
            </View>
            {news?.buttonLink && news?.buttonLink.length > 0 && (
              <TouchableOpacity
                style={styles.button}
                onPress={() => handleRedirect(news?.buttonLink)}>
                <TranslatedText
                  style={styles.buttonText}
                  text={news.buttonText ?? 'Click Here'}></TranslatedText>
              </TouchableOpacity>
            )}
            <View style={[styles.footer]}>
              {news.redirect && news.redirect.length > 0 && (
                <TouchableOpacity
                  onPress={() => handleRedirect(news?.redirect)}>
                  <View className="flex-row gap-1">
                    <View className="border border-blue-500 p-1 rounded-md">
                      <FontAwesome5
                        name="link"
                        size={12}
                        color={Color.primaryBlue}
                      />
                    </View>

                    <TranslatedText
                      className="text-blue-500"
                      text={'source'}></TranslatedText>
                  </View>
                </TouchableOpacity>
              )}

              <View className="flex-row gap-x-4">
                <TouchableOpacity
                  style={styles.reactionButton}
                  onPress={() => handleLike(news._id)}>
                  {isLike && (
                    <FontAwesome
                      name="heart"
                      size={16}
                      color={Color.color_red}
                    />
                  )}

                  {!isLike && (
                    <FontAwesome
                      name="heart-o"
                      size={16}
                      color={Color.gray_icon}
                    />
                  )}
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => handleBookmarkedNews(news?._id)}>
                  {isBookMarked && (
                    <Ionicons
                      name="bookmark"
                      size={16}
                      color={Color.primaryBlue}
                    />
                  )}
                  {!isBookMarked && (
                    <Ionicons
                      name="bookmark-outline"
                      size={16}
                      color={Color.gray_icon}
                    />
                  )}
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.reactionButton}
                  onPress={() => handleShare(news)}>
                  <FontAwesome name="share" size={16} color={Color.gray_icon} />
                </TouchableOpacity>
              </View>
            </View>
          </View>

          <Suspense
            fallback={
              <TranslatedText
                style={{color: '#000'}}
                text={'Loading...'}></TranslatedText>
            }>
            <NewsComments newsId={news?._id} isCommented={isCommented} />
          </Suspense>
        </View>
        <Modal
          visible={modalVisible}
          transparent={true}
          animationType="fade"
          onRequestClose={handleCloseModal} // For Android back button
        >
          <View style={styles.modalBackground}>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={handleCloseModal}>
              {/* Full-sized image */}
              <Image
                source={{
                  uri: `https://companion-7656.s3.ap-south-1.amazonaws.com/${news?.imageUrl}`,
                }}
                style={[{width: width, height: height}]}
                resizeMode="contain" // Keep aspect ratio of the image
              />
            </TouchableOpacity>
          </View>
        </Modal>
      </ScrollView>

      <View style={{padding: 10, backgroundColor: '#f8f8f8'}}>
        <TranslatedText
          style={{
            color: '#000',
            marginBottom: 4,
            fontFamily: FontFamily.poppinsMedium,
            paddingLeft: 10,
            fontSize: FontSize.fs_12,
          }}
          text={'Any Doubt Give Your Comment Here'}></TranslatedText>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            backgroundColor: '#fff',
            elevation: 2,
            paddingLeft: 10,
            paddingRight: 20,
            borderRadius: 99,
          }}>
          <View style={{flex: 1, flexDirection: 'row', alignItems: 'center'}}>
            <FastImage
              style={{width: 30, height: 30, borderRadius: 100}}
              source={require('../../assets/logo.png')}
            />
            <TextInput
              style={{color: '#000', flex: 1, fontSize: FontSize.fs_14}}
              placeholder="Type your comment here"
              placeholderTextColor={Color.colorGray_500}
              ref={inputRef}
              onChangeText={setComment}
              value={comment}
            />
          </View>

          <TouchableOpacity onPress={() => handleSendNewComment()}>
            <Feather name="send" size={22} color={Color.primaryBlue} />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

export default NewsDetailsScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  modal: {
    justifyContent: 'flex-end',
    margin: 0,
  },
  newsImage: {
    width: '100%',
    height: 200,
    borderRadius: 10,
  },
  headingText: {
    color: Color.black,
    fontSize: FontSize.fs_16,
    fontFamily: FontFamily.poppinsMedium,
    borderLeftWidth: 4,
    borderLeftColor: Color.primaryBlue,
    paddingLeft: 12,
    fontWeight: '600',
  },
  contentText: {
    color: Color.colorGray_700,
    fontSize: FontSize.fs_14,
    fontFamily: FontFamily.poppinsRegular,
    marginLeft: 16,
    marginVertical: -4,
  },
  subHeadingText: {
    color: Color.black,
    fontSize: FontSize.fs_14,
    fontFamily: FontFamily.poppinsRegular,
    paddingLeft: 16,
    marginVertical: -4,
    fontWeight: '800',
  },
  trendingText: {
    color: Color.lightGrey,
    fontFamily: FontFamily.poppinsRegular,
    fontSize: FontSize.fs_12,
  },
  tagWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Color.primaryBlue,
    borderRadius: 99,
    padding: 4,
    paddingHorizontal: 6,
  },
  newsTitle: {
    fontSize: FontSize.fs_18,
    fontFamily: FontFamily.poppinsMedium,
    color: Color.black,
  },
  tagText: {
    color: Color.white,
    fontFamily: FontFamily.poppinsRegular,
    fontSize: FontSize.fs_12,
  },
  modalContent: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 10,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  swipeIndicator: {
    width: 80,
    height: 4,
    backgroundColor: '#ccc',
    borderRadius: 2,
    alignSelf: 'center',
    marginVertical: 5,
    marginBottom: 10,
  },
  innerContainer: {
    flex: 1,
    paddingHorizontal: 16,
    gap: 12,
  },

  itemContainer: {
    width: '95%',
    // borderBottomWidth: 1,
    // borderBottomColor: Color.colorDimgray,
    // paddingBottom: 8,
    marginBottom: 8,
  },

  paragraph: {
    color: Color.black,
  },
  button: {
    backgroundColor: Color.primaryBlue,
    borderRadius: 8,
    paddingVertical: 8,
  },
  buttonText: {
    textAlign: 'center',
    fontFamily: FontFamily.poppinsMedium,
    color: Color.white,
  },

  footer: {
    paddingVertical: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  modalBackground: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.8)', // Dark semi-transparent background
  },
  fullScreenImage: {
    width: '100%',
    height: '100%', // Full-screen image size
  },
  closeButton: {
    flex: 1, // Allows the whole screen to be touchable to close
  },
});
