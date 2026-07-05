// In-memory "database": table name -> array of rows.
export const db = {
  users: [],    // { username, password }
  chats: [],    // { id, type: 'group' | 'personal', name, members }
  messages: [], // { id, chatId, username, message, datetime }
};

let messageId = 0;
export function nextMessageId() {
  return ++messageId;
}

// The always-present public group everyone is a member of.
export const PUBLIC_GROUP_ID = 'builders';

export function seedDefaults() {
  if (!db.chats.some((c) => c.id === PUBLIC_GROUP_ID)) {
    db.chats.push({
      id: PUBLIC_GROUP_ID,
      type: 'group',
      name: 'Builders forum 👨🏻‍💻',
      members: null, // null = everyone is a member
    });
  }
}

const ONE_HOUR = 60 * 60 * 1000;

// Clear every table one hour after the server starts, and every hour after,
// then re-seed the public group so it never disappears.
export function startAutoClear() {
  setInterval(() => {
    db.users.length = 0;
    db.chats.length = 0;
    db.messages.length = 0;
    messageId = 0;
    seedDefaults();
    console.log('[database] cleared (hourly reset)');
  }, ONE_HOUR);
}
