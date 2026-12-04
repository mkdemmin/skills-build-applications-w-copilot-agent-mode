import { CapabilityCard } from './CapabilityCard.js';
import { getJson } from '../api/client.js';

type Activity = {
  _id?: string;
  type: string;
  minutes: number;
  points: number;
  occurredAt?: string;
};

type ActivitiesResponse = { activities: Activity[] };

const loadActivities = () => getJson<ActivitiesResponse>('/api/activities');

export default function Activities() {
  return (
    <CapabilityCard<ActivitiesResponse>
      title="Activities"
      description="Track student activity minutes and points."
      loadData={loadActivities}
      isEmpty={(data) => data.activities.length === 0}
      emptyMessage="No activities yet."
      renderData={(data) => (
        <ul className="list-group">
          {data.activities.map((activity, index) => (
            <li className="list-group-item" key={activity._id ?? `${activity.type}-${index}`}>
              <strong>{activity.type}</strong>: {activity.minutes} minutes, {activity.points} points
              {activity.occurredAt && <span> — {activity.occurredAt}</span>}
            </li>
          ))}
        </ul>
      )}
    />
  );
}
