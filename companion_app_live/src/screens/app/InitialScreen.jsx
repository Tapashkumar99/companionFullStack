import * as React from 'react';
import {StyleSheet, View, Image, useWindowDimensions} from 'react-native';
import FastImage from 'react-native-fast-image';

const InitialScreen = () => {
  const {width, height} = useWindowDimensions();
  return (
    <View style={[styles.initialScreen]}>
      <FastImage
        source={require('../../assets/initial_screen_1.gif')} // Your video file path
        style={[{width: width, height: height}]}
        // controls={true} // Adds video controls
        resizeMode={FastImage.resizeMode.cover} // Adjusts the video to contain within view
      />
    </View>
  );
};

const styles = StyleSheet.create({
  initialScreen: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
});

export default InitialScreen;
