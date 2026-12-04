import { CapabilityCard } from './CapabilityCard.js';

type Team = {
  _id?: string;
  name: string;
  mascot: string;
  members: string[];
};

type TeamsResponse = { teams: Team[] };

export default function Teams() {
  return (
    <CapabilityCard<TeamsResponse>
      title="Teams"
      description="Manage teams and members."
      path="/api/teams"
      isEmpty={(data) => data.teams.length === 0}
      emptyMessage="No teams yet."
      renderData={(data) => (
        <ul className="list-group">
          {data.teams.map((team, index) => (
            <li className="list-group-item" key={team._id ?? `${team.name}-${index}`}>
              <h3 className="h5">{team.name}</h3>
              <p className="mb-1">Mascot: {team.mascot}</p>
              <p className="mb-0">Members ({team.members.length}): {team.members.join(', ') || 'None'}</p>
            </li>
          ))}
        </ul>
      )}
    />
  );
}
