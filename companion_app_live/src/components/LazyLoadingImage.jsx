import {View, Text, ActivityIndicator, StyleSheet} from 'react-native';
import React, {useState} from 'react';
import FastImage from 'react-native-fast-image';

const LazyLoadingImage = ({style, source}) => {
  const [isImageLoaded, setIsImageLoaded] = useState(false);
  return (
    <View style={styles.container}>
      {/* Placeholder or Loading Spinner */}
      {!isImageLoaded && (
        <View style={styles.placeholderContainer}>
          <FastImage
            source={require('../assets/logo_full.png')}
            style={style}
            resizeMode={FastImage.resizeMode.cover}
          />
        </View>
      )}

      {/* Remote Image */}
      <FastImage
        source={source}
        style={[style, !isImageLoaded && styles.hidden]}
        resizeMode={FastImage.resizeMode.cover}
        onLoad={() => setIsImageLoaded(true)} // Trigger when the image loads
        onError={() => setIsImageLoaded(false)} // Fallback to placeholder on error
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    justifyContent: 'center',
  },
  placeholderContainer: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
  },
  image: {
    position: 'absolute',
    width: '100%',
    height: '100%',
  },
  hidden: {
    opacity: 0,
  },
  spinner: {
    position: 'absolute',
  },
});

export default LazyLoadingImage;
