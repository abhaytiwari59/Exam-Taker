const { Server } = require('socket.io');
const Result = require('./models/Result');

let io = null;

const getLeaderboard = async () => {
  const data = await Result.aggregate([
    {
      $group: {
        _id: '$user',
        attempts: { $sum: 1 },
        avgScore: { $avg: '$percentage' },
        bestScore: { $max: '$percentage' },
      },
    },
    { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'user' } },
    { $unwind: '$user' },
    {
      $project: {
        _id: 0,
        userId: '$_id',
        name: '$user.name',
        role: '$user.role',
        attempts: 1,
        avgScore: { $round: ['$avgScore', 0] },
        bestScore: 1,
      },
    },
    { $sort: { avgScore: -1, attempts: -1 } },
    { $limit: 25 },
  ]);
  return data;
};

const broadcastLeaderboard = async () => {
  if (!io) return;
  try {
    const board = await getLeaderboard();
    io.emit('leaderboard:update', board);
  } catch (e) {
    console.error('Leaderboard broadcast error:', e.message);
  }
};

const initSocket = (httpServer) => {
  io = new Server(httpServer, {
    cors: { origin: '*', methods: ['GET', 'POST'] },
  });

  io.on('connection', async (socket) => {
    console.log('🔌 Socket connected:', socket.id);
    try {
      const board = await getLeaderboard();
      socket.emit('leaderboard:update', board);
    } catch (e) {
      console.error(e.message);
    }

    socket.on('disconnect', () => {
      console.log('🔌 Socket disconnected:', socket.id);
    });
  });

  return io;
};

module.exports = { initSocket, broadcastLeaderboard, getLeaderboard };