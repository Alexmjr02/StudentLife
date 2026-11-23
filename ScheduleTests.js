
import {
  findStudyTime,
  generateRecurringCommitments
} from './scheduler';

export function runSchedulingTests() {
  const recurringWork = generateRecurringCommitments(
    '2026-11-16T12:00:00',
    4,
    19,
    8
  );

  const workWithException = [];

  for (let i = 0; i < recurringWork.length; i++) {
    const shift = recurringWork[i];
    const shiftDate = new Date(shift.start);

    if (shiftDate.getFullYear() === 2026 && shiftDate.getMonth() === 10 && shiftDate.getDate() === 23) {
      continue;
    }
    workWithException.push(shift);
  }

  console.log('Work shifts after exception:');

  for (let i = 0; i < workWithException.length; i++) {
    const shift = workWithException[i];

    console.log(new Date(shift.start).toLocaleString(), '-', new Date(shift.end).toLocaleString());
  }


  const availableTimes = findStudyTime('2026-11-23T19:00:00', '2026-11-24T03:00:00', workWithException);

  console.log('Study times on the canceled work shift:');

  for (let i = 0; i < availableTimes.length; i++) {
    const time = availableTimes[i];

    console.log(
      time.start.toLocaleString(),
      '-',
      time.end.toLocaleString()
    );
  }
}
