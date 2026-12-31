import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {Routes} from './Routes';
import NewsScreen from '../screens/app/NewsScreen';
import BookmarkedNews from '../screens/app/BookmarkedNews';
import NotificationScreen from '../screens/app/NotificationScreen';
import ProfileScreen from '../screens/updates/ProfileScreen';
import Ionicons from 'react-native-vector-icons/Ionicons';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import {
  Animated,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import {Color, FontSize} from '../GlobalStyles';
import {useEffect, useRef} from 'react';
import SafeScreen from '../components/SafeScreen';

const Tab = createBottomTabNavigator();

const BottomTabs = () => {
  const {width, height} = useWindowDimensions();
  const translateX = useRef(new Animated.Value(0)).current;

  function MyTabBar({state, descriptors, navigation}) {
    useEffect(() => {
      // Animate the translateX value based on the focused tab's index
      Animated.timing(translateX, {
        toValue: (width / 4) * state.index, // Move to the index position
        duration: 300, // Adjust duration for smoother animation
        useNativeDriver: true, // Use native driver for better performance
      }).start();

      const interpolation = translateX.interpolate({
        inputRange: [
          (width / 4) * (state.index - 1),
          (width / 4) * state.index,
        ],
        outputRange: [0, 1], // Interpolating smoothly between two values
      });
    }, [state.index]);

    const TabBarIcon = ({
      children,
      isFocused,
      options,
      onPress,
      onLongPress,
    }) => {
      return (
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityState={isFocused ? {selected: true} : {}}
          accessibilityLabel={options.tabBarAccessibilityLabel}
          testID={options.tabBarTestID}
          onPress={onPress}
          onLongPress={onLongPress}
          style={{
            flex: 1,
            paddingVertical: 16,
            alignItems: 'center',
          }}>
          {children}
        </TouchableOpacity>
      );
    };

    return (
      <View
        style={{
          flexDirection: 'row',
          backgroundColor: 'white', // Change color if necessary
          position: 'relative',
        }}>
        {/* Animated underline indicator */}
        <Animated.View
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: width / 4, // Tab width based on 4 tabs
            height: 2,
            backgroundColor: Color.primaryBlue, // Primary blue color for the indicator
            borderRadius: 2,
            transform: [{translateX}], // Apply translation based on animation
          }}
        />

        {/* Map through the routes and display icons */}
        {state.routes.map((route, index) => {
          const {options} = descriptors[route.key];
          const isFocused = state.index === index;

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });

            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          const onLongPress = () => {
            navigation.emit({
              type: 'tabLongPress',
              target: route.key,
            });
          };

          switch (route.name) {
            case Routes.NewsScreen:
              return (
                <TabBarIcon
                  key={route.key}
                  children={
                    <Ionicons
                      name={isFocused ? 'home' : 'home-outline'}
                      style={{
                        fontSize: 18,
                        color: isFocused ? Color.primaryBlue : 'gray', // Adjust colors as needed
                      }}
                    />
                  }
                  onLongPress={onLongPress}
                  onPress={onPress}
                  options={options}
                  isFocused={isFocused}
                />
              );
            case Routes.BookmarkedNews:
              return (
                <TabBarIcon
                  key={route.key}
                  children={
                    <Ionicons
                      name={isFocused ? 'bookmarks' : 'bookmarks-outline'}
                      style={{
                        fontSize: 18,
                        color: isFocused ? Color.primaryBlue : 'gray',
                      }}
                    />
                  }
                  onLongPress={onLongPress}
                  onPress={onPress}
                  options={options}
                  isFocused={isFocused}
                />
              );
            case Routes.NotificationScreen:
              return (
                <TabBarIcon
                  key={route.key}
                  children={
                    <Ionicons
                      name={
                        isFocused ? 'notifications' : 'notifications-outline'
                      }
                      style={{
                        fontSize: 22,
                        color: isFocused ? Color.primaryBlue : 'gray',
                      }}
                    />
                  }
                  onLongPress={onLongPress}
                  onPress={onPress}
                  options={options}
                  isFocused={isFocused}
                />
              );
            case Routes.ProfileScreen:
              return (
                <TabBarIcon
                  key={route.key}
                  children={
                    <FontAwesome
                      name={isFocused ? 'user' : 'user-o'}
                      style={{
                        fontSize: 22,
                        color: isFocused ? Color.primaryBlue : 'gray',
                      }}
                    />
                  }
                  onLongPress={onLongPress}
                  onPress={onPress}
                  options={options}
                  isFocused={isFocused}
                />
              );
            default:
              return null;
          }
        })}
      </View>
    );
  }
  return (
    <Tab.Navigator
      initialRouteName="NewsScreen"
      screenOptions={({route, navigation}) => ({header: () => null})}
      tabBar={props => <MyTabBar {...props} />}>
      <Tab.Screen name={Routes.NewsScreen}>
        {props => (
          <SafeScreen>
            <NewsScreen {...props} />
          </SafeScreen>
        )}
      </Tab.Screen>
      <Tab.Screen name={Routes.BookmarkedNews}>
        {props => (
          <SafeScreen>
            <BookmarkedNews {...props} />
          </SafeScreen>
        )}
      </Tab.Screen>
      <Tab.Screen name={Routes.NotificationScreen}>
        {props => (
          <SafeScreen>
            <NotificationScreen {...props} />
          </SafeScreen>
        )}
      </Tab.Screen>
      <Tab.Screen name={Routes.ProfileScreen}>
        {props => (
          <SafeScreen>
            <ProfileScreen {...props} />
          </SafeScreen>
        )}
      </Tab.Screen>
    </Tab.Navigator>
  );
};

export default BottomTabs;
