import { db } from '../../database/index.js';

export function findUser(username) {
  return db.users.find((u) => u.username === username);
}

export function createUser(username, password) {
  const user = { username, password }; // password stored as-is (learning app)
  db.users.push(user);
  return user;
}
