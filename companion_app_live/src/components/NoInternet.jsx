import LottieView from 'lottie-react-native';
import React from 'react';
import {StyleSheet, View} from 'react-native';

const NoInternet = () => {
  return (
    <View style={styles.loaderContainer}>
      <LottieView
        source={require('../configs/noInternet.json')}
        autoPlay
        loop
        style={{width: 200, height: 200}}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default NoInternet;
