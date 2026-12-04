import { CapabilityCard } from './CapabilityCard.js';

type LeaderboardEntry = {
  teamName: string;
  totalPoints: number;
  rank: number;
};

type LeaderboardResponse = { leaderboard: LeaderboardEntry[] };

export default function Leaderboard() {
  return (
    <CapabilityCard<LeaderboardResponse>
      title="Leaderboard"
      description="Compare team point totals."
      path="/api/leaderboard"
      isEmpty={(data) => data.leaderboard.length === 0}
      emptyMessage="No leaderboard rankings yet."
      renderData={(data) => (
        <div className="table-responsive">
          <table className="table">
            <caption className="visually-hidden">Team rankings by total activity points</caption>
            <thead>
              <tr><th scope="col">Rank</th><th scope="col">Team</th><th scope="col">Total points</th></tr>
            </thead>
            <tbody>
              {data.leaderboard.map((entry) => (
                <tr key={entry.rank}>
                  <th scope="row">{entry.rank}</th>
                  <td>{entry.teamName}</td>
                  <td>{entry.totalPoints}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    />
  );
}
