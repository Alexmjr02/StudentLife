
import { View, Text, StyleSheet, Alert } from 'react-native';
import { Calendar } from 'react-native-calendars';

export default function CalendarScreen({ assignments = [], studyTimes = [] }) {
  function selectDate(day) {
    const selectedDate = day.dateString;

    if (selectedDate === '2026-11-17') {
      if (assignments.length === 0) {
        Alert.alert('Assignments', 'No assignments saved.');
      } else {
        const names = assignments.map(item => item.name);

        Alert.alert('Assignments', names.join('\n'));
      }

      return;
    }

  
    if (selectedDate === '2026-11-18' ||
        selectedDate === '2026-11-19') {

      const studyPeriods = [];

      for (let i = 0; i < studyTimes.length; i++) {
        const period = studyTimes[i];
        const date = period.start;

        const localDate =
          date.getFullYear() + '-' +
          String(date.getMonth() + 1).padStart(2, '0') + '-' +
          String(date.getDate()).padStart(2, '0');

        if (localDate === selectedDate) {
          studyPeriods.push(period);
        }
      }

      if (studyPeriods.length === 0) {
        Alert.alert('Study Periods', 'No available study periods.');
        return;
      }

      let message = '';

      for (let i = 0; i < studyPeriods.length; i++) {
        const period = studyPeriods[i];

        const start = period.start.toLocaleTimeString('en-US', {
          hour: 'numeric',
          minute: '2-digit'
        });

        const end = period.end.toLocaleTimeString('en-US', {
          hour: 'numeric',
          minute: '2-digit'
        });

        message += start + ' - ' + end + '\n';
      }

      Alert.alert('Available Study Periods', message);
      return;
    }

    Alert.alert('Calendar', 'No scheduled activities.');
  }


  return (
    <View style={styles.container}>

      <Text style={styles.title}>
        StudentLife Calendar
      </Text>

      <Calendar
        onDayPress={selectDate}
        markedDates={{
          '2026-11-17': {
            marked: true,
            dotColor: 'blue'
          },
          '2026-11-18': {
            marked: true,
            dotColor: 'red'
          },
          '2026-11-19': {
            marked: true,
            dotColor: 'red'
          }
        }}
      />

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    padding: 20
  },

  title: {
    fontSize: 22,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 15
  }
});
