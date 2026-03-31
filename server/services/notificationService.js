import Notification from "../models/Notification.js";

const createNotifications = async (userIds, payload) => {
  const uniqueUserIds = [...new Set(userIds.filter(Boolean))];
  if (uniqueUserIds.length === 0) return;

  const docs = uniqueUserIds.map((userId) => ({
    user: userId,
    ...payload,
  }));
  await Notification.insertMany(docs);
};

export default createNotifications;
