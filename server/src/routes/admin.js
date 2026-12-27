const express = require('express');
const { requireAdmin } = require('../middleware/auth');
const { receivePhoto, uploadPhoto } = require('./adminUploads');
const { listUsers, getUserIdentity } = require('./adminUsers');
const profiles = require('./adminProfiles');

const router = express.Router();

router.use(requireAdmin);

router.post('/upload-photo', receivePhoto, uploadPhoto);
router.get('/users', listUsers);
router.get('/users/:id/identity', getUserIdentity);

router.get('/profiles', profiles.listProfiles);
router.post('/profiles', profiles.createProfile);
router.put('/profiles/:id', profiles.updateProfile);
router.patch('/profiles/:id/publish', profiles.publishProfile);
router.get('/profiles/:id/history', profiles.getProfileHistory);
router.delete('/profiles/:id', profiles.deleteProfile);

module.exports = router;
