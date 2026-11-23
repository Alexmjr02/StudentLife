
import * as SQLite from 'expo-sqlite';

export async function setupDatabase(dbRef, setAssignments) {
  try {
    const db = await SQLite.openDatabaseAsync('studentlife.db');
    dbRef.current = db;

    await db.execAsync(`create table if not exists assignments (id integer primary key autoincrement,name text not null);`);

    const savedAssignments = await db.getAllAsync('select * from assignments');

    setAssignments(savedAssignments);

    console.log('Database is ready');

  } catch (error) {
    console.log('Database error:', error);
  }
}

export async function insertAssignment(dbRef, name) {
  const result = await dbRef.current.runAsync('insert into assignments (name) values (?)',[name]);

  return result;
}

export async function removeAssignment(dbRef, assignment) {
  await dbRef.current.runAsync('delete from assignments where id = ?',[assignment.id]);
}

export async function updateAssignment(dbRef, name, editingId) {
  await dbRef.current.runAsync('update assignments set name = ? where id = ?', [name, editingId]);
}