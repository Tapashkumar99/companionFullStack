import React from 'react';
import {View, StyleSheet, SafeAreaView, Image, Pressable, StatusBar, Platform} from 'react-native';
import CustomBottomNavigation from './CustomBottomNavigation';

const MainLayout = ({safeArea=true, children}) => {
  
  if(safeArea){
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={"#FFFFFF"} />
      <View style={styles.content}>{children}</View>
      <View style={[styles.bottom]}>
        <CustomBottomNavigation />
        {/* <AskButton /> */}
      </View>
    </SafeAreaView>
  );
}
else{
  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content"  />
      <View style={styles.content}>{children}</View>
      <View style={[styles.bottom]}>
        <CustomBottomNavigation />
        {/* <AskButton /> */}
      </View>
    </View>
  );
}
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    // position: 'relative',
    backgroundColor: '#f8f8f8',
  },
  content: {
    flex: 1,
  },
  bottom: {
    position: 'absolute',
    width: '100%',
    bottom:  0,
    paddingBottom: Platform.OS === 'ios' ? 15 : 0,
    backgroundColor: '#fff',
    alignItems: 'center',
  },
  topNav: {
    position: 'absolute',
    right: 5,
    width: 100,
    flexDirection: 'row',
    top: 16,
    gap: 16,
  },
});

export default MainLayout;
