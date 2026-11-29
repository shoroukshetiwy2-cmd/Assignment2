const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const usersFile = path.join(__dirname, 'users.json');

function reply(response, status, body) {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  response.end(JSON.stringify(body));
}

function saveDatabase(database) {
  const temporaryFile = usersFile + '.tmp';
  fs.writeFileSync(temporaryFile, JSON.stringify(database, null, 2) + '\n');
  fs.renameSync(temporaryFile, usersFile);
}

async function readBody(request) {
  request.setEncoding('utf8');
  let raw = '';
  for await (const chunk of request) raw += chunk;
  try {
    const body = JSON.parse(raw);
    if (body && typeof body === 'object' && !Array.isArray(body)) return body;
  } catch {
    // The same client error covers malformed JSON and non-object JSON.
  }
  return null;
}

function validateFields(body, creating) {
  if (!body) return null;
  const fields = {};
  for (const key in body) {
    const value = body[key];
    switch (key) {
      case 'name':
        if (typeof value !== 'string' || !value.trim()) return null;
        fields.name = value.trim();
        break;
      case 'age':
        if (!Number.isSafeInteger(value) || value < 0) return null;
        fields.age = value;
        break;
      case 'email':
        if (typeof value !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) return null;
        fields.email = value.trim();
        break;
      default:
        return null;
    }
  }
  if (creating && (!fields.name || fields.age === undefined || !fields.email)) return null;
  if (fields.name === undefined && fields.age === undefined && fields.email === undefined) return null;
  return fields;
}

function emailExists(users, email, ignoredId) {
  for (const id in users) {
    if (id !== ignoredId && users[id].email.toLowerCase() === email.toLowerCase()) return true;
  }
  return false;
}

async function handleRequest(request, response) {
  const { pathname } = new URL(request.url, 'http://localhost');
  const match = /^\/user\/([1-9]\d*)\/?$/.exec(pathname);
  const id = match?.[1];
  const isCollection = pathname === '/user' || pathname === '/user/';
  if (!id && !isCollection) return reply(response, 404, { message: 'Route not found.' });

  const method = request.method;
  const allow = isCollection ? 'GET, POST' : 'GET, PATCH, DELETE';
  const creating = method === 'POST' && isCollection;
  const updating = method === 'PATCH' && Boolean(id);
  const deleting = method === 'DELETE' && Boolean(id);
  if (method !== 'GET' && !creating && !updating && !deleting) {
    response.setHeader('Allow', allow);
    return reply(response, 405, { message: 'Method not allowed.' });
  }

  const fields = creating || updating ? validateFields(await readBody(request), creating) : null;

  // No await between reading and saving, so requests cannot interleave updates in this process.
  const database = JSON.parse(fs.readFileSync(usersFile, 'utf8'));
  const { users } = database;
  if (method === 'GET') {
    if (isCollection) return reply(response, 200, Object.values(users));
    if (!users[id]) return reply(response, 404, { message: 'User not found.' });
    return reply(response, 200, users[id]);
  }

  if (id && !users[id]) return reply(response, 404, { message: 'User ID not found.' });
  if (deleting) {
    delete users[id];
    saveDatabase(database);
    return reply(response, 200, { message: 'User deleted successfully.' });
  }

  if (!fields) return reply(response, 400, { message: 'Provide valid user fields.' });
  if (fields.email && emailExists(users, fields.email, id)) {
    return reply(response, 409, { message: 'Email already exists.' });
  }
  if (creating) {
    const newId = database.nextId++;
    users[newId] = { id: newId, ...fields };
    saveDatabase(database);
    return reply(response, 201, { message: 'User added successfully.' });
  }

  Object.assign(users[id], fields);
  saveDatabase(database);
  const updatedFields = Object.keys(fields);
  const message = updatedFields.length === 1
    ? `User ${updatedFields[0]} updated successfully.`
    : 'User updated successfully.';
  return reply(response, 200, { message });
}

const server = http.createServer((request, response) => {
  handleRequest(request, response).catch((error) => {
    console.error(error);
    if (!response.headersSent) reply(response, 500, { message: 'Internal server error.' });
  });
});

if (require.main === module) {
  server.listen(Number(process.env.PORT ?? 3000), '127.0.0.1', () => {
    console.log(`API running at http://127.0.0.1:${server.address().port}`);
  });
}

module.exports = server;
