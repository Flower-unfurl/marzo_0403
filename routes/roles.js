var express = require('express');
var router = express.Router();
let { dataRole, dataUser } = require('../utils/data');

function genRoleId(data) {
  const numbers = data.map(function (e) {
    return Number.parseInt(e.id.replace('r', ''));
  });
  return 'r' + (Math.max(...numbers) + 1);
}

function getRoleById(id) {
  return dataRole.find(function (e) { return e.id === id; }) || null;
}

// GET /api/v1/roles – lấy tất cả role
router.get('/', function (req, res, next) {
  res.json(dataRole);
});

// GET /api/v1/roles/:id – lấy role theo id
router.get('/:id', function (req, res, next) {
  const role = getRoleById(req.params.id);
  if (!role) {
    return res.status(404).json({ message: 'Role not found' });
  }
  res.json(role);
});

// GET /api/v1/roles/:id/users – lấy tất cả user thuộc role
router.get('/:id/users', function (req, res, next) {
  const role = getRoleById(req.params.id);
  if (!role) {
    return res.status(404).json({ message: 'Role not found' });
  }
  const users = dataUser.filter(function (u) { return u.role.id === req.params.id; });
  res.json(users);
});

// POST /api/v1/roles – tạo role mới
router.post('/', function (req, res, next) {
  const { name, description } = req.body;
  if (!name) {
    return res.status(400).json({ message: 'name is required' });
  }
  const newRole = {
    id: genRoleId(dataRole),
    name,
    description: description || '',
    creationAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  dataRole.push(newRole);
  res.status(201).json(newRole);
});

// PUT /api/v1/roles/:id – cập nhật role
router.put('/:id', function (req, res, next) {
  const role = getRoleById(req.params.id);
  if (!role) {
    return res.status(404).json({ message: 'Role not found' });
  }
  const allowedFields = ['name', 'description'];
  allowedFields.forEach(function (key) {
    if (req.body[key] !== undefined) {
      role[key] = req.body[key];
    }
  });
  role.updatedAt = new Date().toISOString();

  // Đồng bộ thông tin role trong các user
  dataUser.forEach(function (u) {
    if (u.role.id === role.id) {
      u.role = { id: role.id, name: role.name, description: role.description };
    }
  });

  res.json(role);
});

// DELETE /api/v1/roles/:id – xoá role
router.delete('/:id', function (req, res, next) {
  const index = dataRole.findIndex(function (e) { return e.id === req.params.id; });
  if (index === -1) {
    return res.status(404).json({ message: 'Role not found' });
  }
  const deleted = dataRole.splice(index, 1)[0];
  res.json(deleted);
});

module.exports = router;
