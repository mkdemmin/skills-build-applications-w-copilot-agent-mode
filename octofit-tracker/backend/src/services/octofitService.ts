import mongoose from 'mongoose';
import { Activity, Team, User, Workout } from '../models/index.js';

function httpError(status: number, message: string) {
  return Object.assign(new Error(message), { status });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function requiredText(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const text = value.trim();
  return text.length > 0 ? text : undefined;
}

function normalizeFocus(value: unknown): string {
  return typeof value === 'string' ? value.trim().toLowerCase() : '';
}

function activityFocus(type: unknown): string {
  const normalizedType = normalizeFocus(type);
  const focusByActivityType: Record<string, string> = {
    bike: 'endurance',
    cycling: 'endurance',
    running: 'endurance',
    run: 'endurance',
    walking: 'endurance',
    walk: 'endurance',
    weightlifting: 'strength',
    weights: 'strength',
  };
  return focusByActivityType[normalizedType] ?? normalizedType;
}

export async function listActivities() {
  return Activity.find().lean();
}

export async function createActivity(input: unknown) {
  if (!isRecord(input)) throw httpError(400, 'Activity details are required');

  const userId = input.userId;
  const teamId = input.teamId;
  const type = requiredText(input.type);
  const minutes = input.minutes;
  if (
    typeof userId !== 'string' ||
    !mongoose.isObjectIdOrHexString(userId) ||
    typeof teamId !== 'string' ||
    !mongoose.isObjectIdOrHexString(teamId) ||
    !type ||
    typeof minutes !== 'number' ||
    !Number.isFinite(minutes) ||
    minutes < 1
  ) {
    throw httpError(400, 'A valid userId, teamId, type, and positive minutes value are required');
  }

  const [user, team] = await Promise.all([User.findById(userId), Team.findById(teamId)]);
  if (!user) throw httpError(404, 'User not found');
  if (!team) throw httpError(404, 'Team not found');

  const activity = await Activity.create({
    user: user._id,
    team: team._id,
    type,
    minutes,
    points: minutes,
    occurredAt: new Date(),
  });
  return activity.toObject();
}

export async function listTeams() {
  return Team.find().lean();
}

export async function createTeam(input: unknown) {
  if (!isRecord(input)) throw httpError(400, 'Team details are required');

  const name = requiredText(input.name);
  const mascot = requiredText(input.mascot);
  const members = input.members ?? [];
  if (!name || !mascot || !Array.isArray(members)) {
    throw httpError(400, 'A team name, mascot, and members array are required');
  }
  const memberIds: string[] = [];
  for (const member of members) {
    if (typeof member !== 'string' || !mongoose.isObjectIdOrHexString(member)) {
      throw httpError(400, 'Every team member must have a valid user ID');
    }
    memberIds.push(member);
  }

  const uniqueMemberIds = [...new Set(memberIds)];
  if (uniqueMemberIds.length > 0) {
    const existingMembers = await User.find({ _id: { $in: uniqueMemberIds } }).select('_id').lean();
    if (existingMembers.length !== uniqueMemberIds.length) {
      throw httpError(404, 'One or more team members were not found');
    }
  }

  const team = await Team.create({ name, mascot, members: uniqueMemberIds });
  return team.toObject();
}

export async function getLeaderboard() {
  const [teams, pointTotals] = await Promise.all([
    Team.find().select('name').lean(),
    Activity.aggregate<{ _id: mongoose.Types.ObjectId; totalPoints: number }>([
      { $group: { _id: '$team', totalPoints: { $sum: '$points' } } },
    ]),
  ]);
  const totalsByTeam = new Map(pointTotals.map(({ _id, totalPoints }) => [_id.toString(), totalPoints]));

  return teams
    .map(({ _id, name }) => ({
      teamName: name,
      totalPoints: totalsByTeam.get(_id.toString()) ?? 0,
    }))
    .sort((left, right) => right.totalPoints - left.totalPoints || left.teamName.localeCompare(right.teamName))
    .map((team, index) => ({ ...team, rank: index + 1 }));
}

export async function suggestWorkouts(userEmail: string) {
  const normalizedEmail = userEmail.trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail });
  if (!user) throw httpError(404, 'User not found');

  const workouts = await Workout.find().lean();
  const goal = normalizeFocus(user.fitnessGoal);
  const goalWorkouts = workouts.filter((workout) => normalizeFocus(workout.focus) === goal);
  if (goalWorkouts.length > 0) {
    return goalWorkouts.map((workout) => ({
      ...workout,
      reason: `Recommended to support your ${user.fitnessGoal} fitness goal.`,
    }));
  }

  const recentActivity = await Activity.findOne({ user: user._id }).sort({ occurredAt: -1, _id: -1 }).lean();
  if (!recentActivity) return [];

  const focus = activityFocus(recentActivity.type);
  return workouts
    .filter((workout) => normalizeFocus(workout.focus) === focus)
    .map((workout) => ({
      ...workout,
      reason: `Recommended based on your recent ${recentActivity.type} activity.`,
    }));
}

export { User };
