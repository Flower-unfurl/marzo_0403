var express = require('express');
var router = express.Router();
let { dataUser, dataRole } = require('../utils/data');

function getUserByUsername(username) {
  return dataUser.find(function (u) { return u.username === username; }) || null;
}

function getRoleById(id) {
  return dataRole.find(function (r) { return r.id === id; }) || null;
}

// GET /api/v1/users – lấy tất cả user
router.get('/', function (req, res, next) {
  res.json(dataUser);
});

// GET /api/v1/users/:username – lấy user theo username
router.get('/:username', function (req, res, next) {
  const user = getUserByUsername(req.params.username);
  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }
  res.json(user);
});

// POST /api/v1/users – tạo user mới
router.post('/', function (req, res, next) {
  const { username, password, email, fullName, avatarUrl, status, role: roleId } = req.body;
  if (!username || !password || !email) {
    return res.status(400).json({ message: 'username, password and email are required' });
  }
  if (getUserByUsername(username)) {
    return res.status(409).json({ message: 'Username already exists' });
  }
  const role = getRoleById(roleId);
  if (!role) {
    return res.status(404).json({ message: 'Role not found' });
  }
  const newUser = {
    username,
    password,
    email,
    fullName: fullName || '',
    avatarUrl: avatarUrl || '',
    status: status !== undefined ? status : true,
    loginCount: 0,
    role: { id: role.id, name: role.name, description: role.description },
    creationAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  dataUser.push(newUser);
  res.status(201).json(newUser);
});

// PUT /api/v1/users/:username – cập nhật user
router.put('/:username', function (req, res, next) {
  const user = getUserByUsername(req.params.username);
  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }
  const allowedFields = ['password', 'email', 'fullName', 'avatarUrl', 'status', 'loginCount'];
  allowedFields.forEach(function (key) {
    if (req.body[key] !== undefined) {
      user[key] = req.body[key];
    }
  });
  if (req.body.role !== undefined) {
    const role = getRoleById(req.body.role);
    if (!role) {
      return res.status(404).json({ message: 'Role not found' });
    }
    user.role = { id: role.id, name: role.name, description: role.description };
  }
  user.updatedAt = new Date().toISOString();
  res.json(user);
});

// DELETE /api/v1/users/:username – xoá user
router.delete('/:username', function (req, res, next) {
  const index = dataUser.findIndex(function (u) { return u.username === req.params.username; });
  if (index === -1) {
    return res.status(404).json({ message: 'User not found' });
  }
  const deleted = dataUser.splice(index, 1)[0];
  res.json(deleted);
});

module.exports = router;
