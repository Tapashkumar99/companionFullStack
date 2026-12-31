import {StyleSheet, Text, View, Image, ToastAndroid} from 'react-native';
import React, {useEffect, useState} from 'react';
import {FontFamily, FontSize, Color} from '../GlobalStyles';
import {TouchableOpacity} from 'react-native';
import {COMMENT_API} from '../services/CommentService';
import {useSelector} from 'react-redux';
import {timeAgo} from '../helper/timeAgo';
import {useToast} from './Providers/ToastProvider';
import FastImage from 'react-native-fast-image';
import TranslatedText from './TranslatedText';

const NewsComments = ({newsId, isCommented}) => {
  const {token, userInfo} = useSelector(state => state.user);
  const [allComments, setAllComments] = useState([]);
  const [totalComments, setTotalComments] = useState(0);
  const [page, setPage] = useState(1);
  const [refreshing, setRefreshing] = useState(false);
  const [deleted, setIsDeleted] = useState(false);
  const [loading, setLoading] = useState(true);

  const {showToast} = useToast();

  const getAllComments = async (reset = false) => {
    try {
      const res = await COMMENT_API.allComments(token, newsId, page);
      if (res.status === 200) {
        setAllComments(res.data.comments);
        setTotalComments(res.data.totalComments);
        setLoading(false);
      }
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    getAllComments();
  }, [page]);

  useEffect(() => {
    setAllComments([]);
    setPage(1);
    getAllComments();
  }, [isCommented]);

  // Function to load more comments when user scrolls
  const loadMoreComments = () => {
    if (allComments.length < totalComments) {
      setPage(prevPage => prevPage + 1);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await getAllComments(true); // Reset the comments when refreshing
    setRefreshing(false);
  };

  const CommentChild = ({
    author,
    userImg,
    userName,
    timestamp,
    comment,
    id,
  }) => {
    const [menu, setmenu] = useState(false);

    const handleCommentDelete = async commentId => {
      try {
        const res = await COMMENT_API.deleteComment(token, commentId);
        if (res.status === 200) {
          // ToastAndroid.showWithGravity(
          //   'Comment deleted successfully!',
          //   ToastAndroid.SHORT,
          //   ToastAndroid.CENTER,
          // );
          showToast('Comment deleted successfully!', 'success');
          setAllComments(prevItems =>
            prevItems.filter(item => item._id !== commentId),
          );
        }
      } catch (error) {
        console.log(error);
        ToastAndroid.showWithGravity(
          'Something went wrong!',
          ToastAndroid.SHORT,
          ToastAndroid.CENTER,
        );
      }
    };

    return (
      <View style={{backgroundColor: '#f8f8f8', padding: 10}}>
        <TouchableOpacity
          style={{...styles.commentBox}}
          onPress={() => setmenu(!menu)}>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}>
            <View style={{flexDirection: 'row', alignItems: 'center'}}>
              <FastImage
                style={{width: 26, height: 26, borderRadius: 99}}
                source={{uri: userImg}}
              />
              <TranslatedText
                style={{
                  fontSize: FontSize.fs_10,
                  color: '#555',
                  fontFamily: FontFamily.poppinsRegular,
                }}
                text={userName}></TranslatedText>
            </View>
            <TranslatedText
              style={{
                fontSize: FontSize.fs_10,
                color: '#555',
                fontFamily: FontFamily.poppinsRegular,
              }}
              text={timestamp}></TranslatedText>
          </View>

          <TranslatedText
            style={{
              fontSize: FontSize.fs_12,
              marginTop: 5,
              color: Color.shadeBlack,
              fontFamily: FontFamily.poppinsRegular,
            }}
            text={comment}></TranslatedText>
        </TouchableOpacity>

        {menu && author && (
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}>
            <TouchableOpacity>
              {/* <TranslatedText style={styles.menuButton}>Edit</TranslatedText> */}
            </TouchableOpacity>
            <TouchableOpacity onPress={() => handleCommentDelete(id)}>
              <TranslatedText
                style={styles.menuButton}
                text={'Delete'}></TranslatedText>
            </TouchableOpacity>
          </View>
        )}
      </View>
    );
  };

  return (
    <View style={{padding: 16}}>
      <TranslatedText
        style={styles.headingText}
        text={`Comments ${allComments.length}`}></TranslatedText>
      {allComments?.map((item, index) => {
        return (
          <View key={index} style={{marginBottom: 8}}>
            <CommentChild
              author={item.user._id.toString() === userInfo._id.toString()}
              admin={false}
              userImg={item?.user?.profileImg}
              userName={item.user.name}
              timestamp={timeAgo(item.created_at)}
              comment={item.description}
              id={item._id}
            />
            {Object.keys(item.reply).length > 0 && (
              <View
                style={{
                  marginLeft: 40,
                  marginBottom: 8,
                  borderLeftColor: '#f8f8f8',
                  borderLeftWidth: 1,
                }}>
                <TranslatedText
                  style={{
                    color: '#ccc',
                    fontSize: FontSize.fs_10,
                    marginLeft: 10,
                    fontFamily: FontFamily.poppinsRegular,
                  }}
                  text={'Replies'}></TranslatedText>
                <CommentChild
                  author={false}
                  userImg={'../assets/logo_full.png'}
                  userName="Companion"
                  timestamp={timeAgo(item?.reply?.created_at)}
                  comment={item?.reply?.body}
                  id={item._id}
                />
              </View>
            )}
          </View>
        );
      })}
    </View>
  );
};

export default NewsComments;

const styles = StyleSheet.create({
  headingText: {
    color: Color.black,
    fontSize: FontSize.fs_16,
    fontFamily: FontFamily.poppinsRegular,
    borderLeftWidth: 4,
    borderLeftColor: Color.primaryBlue,
    paddingLeft: 16,
    marginBottom: 8,
  },
  commentBox: {paddingBottom: 8},

  menuButton: {
    color: '#000',
    fontSize: FontSize.fs_10,
    fontFamily: FontFamily.poppinsMedium,
  },
});
