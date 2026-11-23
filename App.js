
import {useState, useEffect, useRef} from 'react';
import {StatusBar} from 'expo-status-bar';
import {StyleSheet, Text, View, Button, Alert, TextInput, Keyboard, ScrollView} from 'react-native';
import {runSchedulingTests} from './ScheduleTests';
import CalendarScreen from './CalendarScreen';
import {testNotification} from './NotifTest';
import {findStudyTime} from './scheduler';
import {setupDatabase, insertAssignment, removeAssignment, updateAssignment} from './database';

export default function App() {

  const [assignmentName, setAssignmentName] = useState('');
  const [assignments, setAssignments] = useState([]);
  const [deleteMode, setDeleteMode] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editedName, setEditedName] = useState('');
  const [studyTimes, setStudyTimes] = useState([]);
  const dbRef = useRef(null);

  useEffect(() => {
    setupDatabase(dbRef, setAssignments);
    calculateStudyTimes();
    runSchedulingTests();
  }, []);

  function calculateStudyTimes() {
    const commitments = [
      {
        name: 'Work',
        start: '2026-11-18T19:00:00',
        end: '2026-11-19T03:00:00'
      },
      {
        name: 'Sleep',
        start: '2026-11-19T04:00:00',
        end: '2026-11-19T12:00:00'
      }
    ];

    const availableTimes = findStudyTime(
      '2026-11-18T18:00:00',
      '2026-11-19T15:00:00',
      commitments
    );

    setStudyTimes(availableTimes);
    console.log('Available study times:', availableTimes);
  }


  async function addAssignment() {
    if (assignmentName.trim() === '') {
      Alert.alert('Error', 'Please enter an assignment name.');
      return;
    }

    if (!dbRef.current) {
      Alert.alert('Error', 'Database is not ready yet.');
      return;
    }

    try {
      const name = assignmentName.trim();

      const result = await insertAssignment(dbRef, name);

      const newAssignment = {
        id: result.lastInsertRowId,
        name: name
      };

      setAssignments(currentAssignments => [
        ...currentAssignments,
        newAssignment
      ]);

      setAssignmentName('');
      Keyboard.dismiss();

      console.log('Assignment added');

    } catch (error) {
      console.log('Error adding assignment:', error);
      Alert.alert('Error', 'Could not save assignment.');
    }
  }

  async function deleteAssignment(assignment) {
    try {
      await removeAssignment(dbRef, assignment);

      const remainingAssignments = assignments.filter(
        item => item.id !== assignment.id
      );

      setAssignments(remainingAssignments);

      console.log('Assignment deleted');

    } catch (error) {
      console.log('Error deleting assignment:', error);
      Alert.alert('Error', 'Could not delete assignment.');
    }
  }

  function editAssignment(assignment) {
    setEditingId(assignment.id);
    setEditedName(assignment.name);
  }

  async function saveAssignmentChanges() {
    if (editedName.trim() === '') {
      Alert.alert('Error', 'Assignment name cannot be empty.');
      return;
    }
    try {
      const name = editedName.trim();

      await updateAssignment(dbRef, name, editingId);

      const updatedAssignments = assignments.map(item => {
        if (item.id === editingId) {
          return {
            ...item,
            name: name
          };
        }

        return item;
      });

      setAssignments(updatedAssignments);

      setEditingId(null);
      setEditedName('');
      Keyboard.dismiss();

      console.log('Assignment updated');

    } catch (error) {
      console.log('Error updating assignment:', error);
      Alert.alert('Error', 'Could not update assignment.');
    }
  }


  function selectAssignment(assignment) {
    if (editMode) {
      editAssignment(assignment);
      return;
    }

    if (deleteMode) {
      deleteAssignment(assignment);
    }
  }

  function toggleDeleteMode() {
    setDeleteMode(!deleteMode);
    setEditMode(false);
    setEditingId(null);
    setEditedName('');
    Keyboard.dismiss();
  }

  function toggleEditMode() {
    setEditMode(!editMode);
    setDeleteMode(false);
    setEditingId(null);
    setEditedName('');
    Keyboard.dismiss();
  }

  function sendStudyReminder() {
    if (assignments.length === 0) {
      Alert.alert('No Assignments', 'Add an assignment first.');
      return;
    }

    if (studyTimes.length === 0) {
      Alert.alert('No Study Times', 'No available study periods found.');
      return;
    }

    const assignment = assignments[0];
    const studyPeriod = studyTimes[0];

    testNotification(assignment.name, studyPeriod);
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>

      <Text style={styles.title}>
        StudentLife
      </Text>

      <Text style={styles.sectionTitle}>
        Upcoming Assignments
      </Text>

      {assignments.length === 0 ? (
        <Text>No upcoming assignments.</Text>
      ) : (
        assignments.map(assignment => (
          <Text
            key={assignment.id}
            style={styles.assignment}
            onPress={() => selectAssignment(assignment)}
          >
            {assignment.name}
          </Text>
        ))
      )}

      {editingId !== null && (
        <View>
          <TextInput
            style={styles.input}
            placeholder="Edit assignment name"
            value={editedName}
            onChangeText={setEditedName}
            returnKeyType="done"
            onSubmitEditing={() => Keyboard.dismiss()}
          />

          <Button
            title="Save Changes"
            onPress={saveAssignmentChanges}
          />
        </View>
      )}

      <TextInput
        style={styles.input}
        placeholder="Enter assignment name"
        value={assignmentName}
        onChangeText={setAssignmentName}
        returnKeyType="done"
        onSubmitEditing={() => Keyboard.dismiss()}
      />

      <Button
        title="Add Assignment"
        onPress={addAssignment}
      />

      <Button
        title={deleteMode ? 'Done Deleting' : 'Delete Assignments'}
        color={deleteMode ? 'grey' : 'red'}
        onPress={toggleDeleteMode}
      />

      <Button
        title={editMode ? 'Done Editing' : 'Edit Assignments'}
        color="blue"
        onPress={toggleEditMode}
      />

      <CalendarScreen
        assignments={assignments}
        studyTimes={studyTimes}
      />

      <Button
        title="Test Study Reminder"
        onPress={sendStudyReminder}
      />

      <StatusBar style="auto" />

    </ScrollView>
  );
}

const styles = StyleSheet.create({

  container: {
    flexGrow: 1,
    paddingVertical: 30,
    backgroundColor: 'white',
    alignItems: 'center',
    justifyContent: 'center'
  },

  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: 'blue'
  },

  sectionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: 'black',
    marginTop: 30,
    marginBottom: 10
  },

  input: {
    width: 250,
    height: 45,
    borderWidth: 1,
    borderColor: 'grey',
    borderRadius: 8,
    paddingHorizontal: 10,
    marginTop: 15,
    marginBottom: 15
  },

  assignment: {
    fontSize: 18,
    textAlign: 'center',
    paddingVertical: 10,
    paddingHorizontal: 20,
    marginVertical: 5
  }
});
