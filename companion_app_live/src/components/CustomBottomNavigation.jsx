import React, { useEffect, useState } from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';
import { Color } from '../GlobalStyles';
import { Routes } from '../Navigation/Routes';
import { navigate } from '../services/NavigationService';
import { useRoute } from '@react-navigation/native';

const CustomBottomNavigation = () => {
  const [activeTab, setActiveTab] = useState(1); // State to track the active tab
  const route = useRoute();

  // Animated style for the floating effect on active tab
  const getTabAnimatedStyle = tabName => {
    return useAnimatedStyle(() => {
      return {
        transform: [
          {
            translateY:
              activeTab === tabName
                ? withTiming(-25, { duration: 200 })
                : withTiming(0, { duration: 200 }),
          },
        ],
      };
    });
  };

  // Animated style for circle background of the active tab
  const getCircleStyle = tabName => {
    return useAnimatedStyle(() => {
      return {
        opacity:
          activeTab === tabName
            ? withTiming(1, { duration: 200 })
            : withTiming(0, { duration: 200 }),
        transform: [
          {
            scale:
              activeTab === tabName
                ? withTiming(1, { duration: 200 })
                : withTiming(0, { duration: 200 }),
          },
        ],
      };
    });
  };

  useEffect(() => {
    if (route.name == Routes.NewsScreen) {
      setActiveTab(1);
    } else if (route.name == Routes.BookmarkedNews) {
      setActiveTab(2);
    } else if (route.name == Routes.NotificationScreen) {
      setActiveTab(3);
    } else if (route.name == Routes.ProfileScreen) {
      setActiveTab(4);
    }
  }, [route.name]);

  return (
    <View style={styles.bottomNavigation}>
      {/* Home Tab */}
      <Animated.View style={[styles.navItem, getTabAnimatedStyle(1)]}>
        <TouchableOpacity
          onPress={() => {
            navigate(Routes.NewsScreen);
          }}>
          <Animated.View
            style={[
              styles.circleBackground,
              getCircleStyle(1),
              { left: -10 },
              { top: -9 },
            ]}
          />
          <Ionicons
            name="home-outline"
            size={28}
            color={activeTab === 1 ? '#fff' : '#999'}
            className="self-center"
          />
        </TouchableOpacity>
      </Animated.View>

      {/* Bookmarks Tab */}
      <Animated.View style={[styles.navItem, getTabAnimatedStyle(2)]}>
        <TouchableOpacity
          onPress={() => {
            navigate(Routes.BookmarkedNews);
          }}>
          <Animated.View
            style={[
              styles.circleBackground,
              getCircleStyle(2),
              { left: -10 },
              { top: -9 },
            ]}
          />
          <Ionicons
            name="bookmark-outline"
            size={28}
            color={activeTab === 2 ? '#fff' : '#999'}
          />
        </TouchableOpacity>
      </Animated.View>

      {/* Notifications Tab */}
      <Animated.View style={[styles.navItem, getTabAnimatedStyle(3)]}>
        <TouchableOpacity onPress={() => navigate(Routes.NotificationScreen)}>
          <Animated.View
            style={[
              styles.circleBackground,
              getCircleStyle(3),
              { left: -10 },
              { top: -9 },
            ]}
          />
          <Ionicons
            name="notifications-outline"
            size={28}
            color={activeTab === 3 ? '#fff' : '#999'}
          />
        </TouchableOpacity>
      </Animated.View>

      {/* Profile Tab */}
      <Animated.View style={[styles.navItem, getTabAnimatedStyle(4)]}>
        <TouchableOpacity onPress={() => navigate(Routes.ProfileScreen)}>
          <Animated.View
            style={[
              styles.circleBackground,
              getCircleStyle(4),
              { left: -12 },
              { top: -9 },
            ]}
          />
          <FontAwesome
            name="user-o"
            size={28}
            color={activeTab === 4 ? '#fff' : '#999'}
          />
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  bottomNavigation: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: '#fff',
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: '#ddd',
    position: 'relative',
  },
  navItem: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    position: 'relative',
  },
  floatingButton: {
    position: 'absolute',
    bottom: 25,
    left: '42%',
    zIndex: 1,
    alignItems: 'center',
  },
  circleBackground: {
    position: 'absolute',
    width: 50,
    height: 50,
    borderRadius: 30,
    backgroundColor: Color.primaryBlue,
    zIndex: -1,
  },
});

export default CustomBottomNavigation;
