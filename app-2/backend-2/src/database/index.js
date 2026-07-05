// In-memory "database": table name -> array of rows.
export const db = {
  users: [],    // { username, password }
  messages: [], // { id, username, message, datetime }
};

let messageId = 0;
export function nextMessageId() {
  return ++messageId;
}

const ONE_HOUR = 60 * 60 * 1000;

// Clear every table one hour after the server starts, and every hour after.
export function startAutoClear() {
  setInterval(() => {
    db.users.length = 0;
    db.messages.length = 0;
    messageId = 0;
    console.log('[database] cleared (hourly reset)');
  }, ONE_HOUR);
}
