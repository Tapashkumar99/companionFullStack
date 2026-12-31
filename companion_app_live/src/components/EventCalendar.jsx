import React, {useState, useEffect} from 'react';
import {View, Text, StyleSheet} from 'react-native';
import {Calendar} from 'react-native-calendars';
import PushNotification from 'react-native-push-notification';
import TranslatedText from './TranslatedText';

const ExamCalendar = () => {
  const [events, setEvents] = useState([]);
  const [markedDates, setMarkedDates] = useState({});

  useEffect(() => {
    fetchEvents();
    configurePushNotifications();
  }, []);

  const fetchEvents = async () => {
    try {
      const response = await fetch('YOUR_API_URL/events');
      const data = await response.json();
      setEvents(data);
      updateMarkedDates(data);
      scheduleNotifications(data);
    } catch (error) {
      console.error('Error fetching events:', error);
    }
  };

  const updateMarkedDates = events => {
    const marked = {};
    events.forEach(event => {
      const date = new Date(event.date).toISOString().split('T')[0];
      marked[date] = {
        marked: true,
        dotColor: event.type === 'exam' ? '#ff0000' : '#0000ff',
      };
    });
    setMarkedDates(marked);
  };

  const configurePushNotifications = () => {
    PushNotification.configure({
      onNotification: function (notification) {
        console.log('NOTIFICATION:', notification);
      },
      permissions: {
        alert: true,
        badge: true,
        sound: true,
      },
      popInitialNotification: true,
    });
  };

  const scheduleNotifications = events => {
    events.forEach(event => {
      if (event.type === 'exam') {
        const notificationDate = new Date(event.date);
        notificationDate.setDate(
          notificationDate.getDate() - event.notificationDays,
        );

        PushNotification.localNotificationSchedule({
          channelId: 'exam-notifications',
          title: 'Upcoming Exam',
          message: `Your ${event.title} exam is in ${event.notificationDays} days!`,
          date: notificationDate,
          allowWhileIdle: true,
        });
      }
    });
  };

  return (
    <View style={styles.container}>
      <Calendar
        markedDates={markedDates}
        theme={{
          todayTextColor: '#2d4150',
          selectedDayBackgroundColor: '#00adf5',
          selectedDayTextColor: '#ffffff',
        }}
        onDayPress={day => {
          const selectedEvents = events.filter(
            event =>
              new Date(event.date).toISOString().split('T')[0] ===
              day.dateString,
          );
          // Handle selected day events display
        }}
      />
      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={[styles.dot, {backgroundColor: '#ff0000'}]} />
          <TranslatedText>Exam</TranslatedText>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.dot, {backgroundColor: '#0000ff'}]} />
          <TranslatedText>News</TranslatedText>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 20,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 10,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 5,
  },
});

export default ExamCalendar;
