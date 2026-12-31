import React from 'react';
import {StyleSheet, View, Platform, StatusBar} from 'react-native';
import {SafeAreaView, useSafeAreaInsets} from 'react-native-safe-area-context';

const SafeScreen = ({children, style}) => {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, style]}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor="#fff"
        translucent={true}
      />
      <SafeAreaView style={[styles.safeArea, {paddingTop: 0}]}>
        {children}
      </SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  safeArea: {
    flex: 1,
  },
});

export default SafeScreen;
