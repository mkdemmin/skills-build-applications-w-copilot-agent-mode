import { CapabilityCard } from './CapabilityCard.js';
import { getJson } from '../api/client.js';

type WorkoutSuggestion = {
  _id?: string;
  title: string;
  focus?: string;
  minutes?: number;
  difficulty?: string;
  reason?: string;
};

type WorkoutsResponse = { suggestions: WorkoutSuggestion[] };

const loadWorkoutSuggestions = () => getJson<WorkoutsResponse>(
  `/api/workouts/suggestions/${encodeURIComponent('mona@example.com')}`,
);

export default function Workouts() {
  return (
    <CapabilityCard<WorkoutsResponse>
      title="Workout suggestions"
      description="Recommend workouts from activity patterns."
      loadData={loadWorkoutSuggestions}
      isEmpty={(data) => data.suggestions.length === 0}
      emptyMessage="No workout suggestions are available yet."
      renderData={(data) => (
        <ul className="list-group">
          {data.suggestions.map((workout, index) => (
            <li className="list-group-item" key={workout._id ?? `${workout.title}-${index}`}>
              <h3 className="h5">{workout.title}</h3>
              {workout.focus && <p className="mb-1">Focus: {workout.focus}</p>}
              {workout.minutes !== undefined && <p className="mb-1">Duration: {workout.minutes} minutes</p>}
              {workout.difficulty && <p className="mb-1">Difficulty: {workout.difficulty}</p>}
              {workout.reason && <p className="mb-0">{workout.reason}</p>}
            </li>
          ))}
        </ul>
      )}
    />
  );
}
