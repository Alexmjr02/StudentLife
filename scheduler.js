export function findStudyTime(startTime, endTime, commitments) {

  const availableTimes = [];

  let currentTime = new Date(startTime);
  const deadline = new Date(endTime);

  while (currentTime < deadline) {
    const nextHour = new Date(
      currentTime.getTime() + 60 * 60 * 1000
    );

    let hasConflict = false;

    for (let i = 0; i < commitments.length; i++) {

      const commitment = commitments[i];

      const commitmentStart = new Date(commitment.start);
      const commitmentEnd = new Date(commitment.end);

      if (
        currentTime < commitmentEnd &&
        nextHour > commitmentStart
      ) {
        hasConflict = true;
        break;
      }
    }

    if (!hasConflict && nextHour <= deadline) {
      availableTimes.push({
        start: new Date(currentTime),
        end: new Date(nextHour)
      });
    }

    currentTime = nextHour;
  }

  return availableTimes;
}

export function generateRecurringCommitments(startDate ,numberOfWeeks ,startHour ,durationHours) {

  const commitments = [];

  for (let week = 0; week < numberOfWeeks; week++) {

    const shiftStart = new Date(startDate);

  
    shiftStart.setDate(
      shiftStart.getDate() + week * 7
    );

    
    shiftStart.setHours(startHour, 0, 0, 0);

   
    const shiftEnd = new Date(
      shiftStart.getTime() + durationHours * 60 * 60 * 1000
    );

    commitments.push({
      name: 'Recurring Work',
      start: shiftStart.toISOString(),
      end: shiftEnd.toISOString()
    });
  }

  return commitments;
}
