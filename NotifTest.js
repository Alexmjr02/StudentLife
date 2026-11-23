
import * as Notifications from 'expo-notifications';
import {Alert} from 'react-native';

Notifications.setNotificationHandler({
  handleNotification: async () => ({shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false})});


export async function testNotification(assignmentName = 'your assignment', studyPeriod = null) {

  const permission = await Notifications.requestPermissionsAsync();

  if (!permission.granted) {
    Alert.alert('Permission Required', 'Notifications are not enabled.');
    return;
  }

  let message = 'Time to study for ' + assignmentName;

  if (studyPeriod !== null) {

    const start = studyPeriod.start.toLocaleTimeString('en-US', {hour: 'numeric', minute: '2-digit'});

    const end = studyPeriod.end.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit'});

    message += '\nSuggested study period: ' + start + ' - ' + end;
  }

  await Notifications.scheduleNotificationAsync({content: { title: 'StudentLife Reminder', body: message},

    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: 10
    }
  });

  Alert.alert('Success', 'Notification scheduled for 10 seconds from now.');
}
