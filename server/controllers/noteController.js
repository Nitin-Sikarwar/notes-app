const asyncHandler = require('../middleware/asyncHandler');
const {
  createNote,
  getNotes,
  getNoteById,
  updateNote,
  deleteNote,
  restoreNote,
  togglePin,
  getAllTags
} = require('../services/noteService');

const create = asyncHandler(async (req, res) => {
  const note = await createNote(req.body, req.user._id);
  
  res.status(201).json({
    success: true,
    message: 'Note created successfully',
    data: note
  });
});

const getAll = asyncHandler(async (req, res) => {
  const options = {
    page: req.query.page,
    limit: req.query.limit,
    search: req.query.search,
    tags: req.query.tags ? req.query.tags.split(',') : [],
    sortBy: req.query.sortBy,
    sortOrder: req.query.sortOrder,
    includeDeleted: req.query.includeDeleted === 'true'
  };
  
  const result = await getNotes(req.user._id, options);
  
  res.status(200).json({
    success: true,
    data: result
  });
});

const getById = asyncHandler(async (req, res) => {
  const note = await getNoteById(req.params.id, req.user._id);
  
  res.status(200).json({
    success: true,
    data: note
  });
});

const update = asyncHandler(async (req, res) => {
  const note = await updateNote(req.params.id, req.body, req.user._id);
  
  res.status(200).json({
    success: true,
    message: 'Note updated successfully',
    data: note
  });
});

const remove = asyncHandler(async (req, res) => {
  const permanent = req.query.permanent === 'true';
  const result = await deleteNote(req.params.id, req.user._id, permanent);
  
  res.status(200).json({
    success: true,
    message: permanent ? 'Note permanently deleted' : 'Note moved to trash',
    data: result
  });
});

const restore = asyncHandler(async (req, res) => {
  const note = await restoreNote(req.params.id, req.user._id);
  
  res.status(200).json({
    success: true,
    message: 'Note restored successfully',
    data: note
  });
});

const pin = asyncHandler(async (req, res) => {
  const note = await togglePin(req.params.id, req.user._id);
  
  res.status(200).json({
    success: true,
    message: note.isPinned ? 'Note pinned' : 'Note unpinned',
    data: note
  });
});

const getTags = asyncHandler(async (req, res) => {
  const tags = await getAllTags(req.user._id);
  
  res.status(200).json({
    success: true,
    data: tags
  });
});

module.exports = {
  create,
  getAll,
  getById,
  update,
  remove,
  restore,
  pin,
  getTags
};