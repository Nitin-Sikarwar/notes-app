const Note = require('../models/Note');

const createNote = async (noteData, userId) => {
  const note = await Note.create({ ...noteData, userId });
  return note;
};

const getNotes = async (userId, options = {}) => {
  const {
    page = 1,
    limit = 10,
    search = '',
    tags = [],
    sortBy = 'updatedAt',
    sortOrder = 'desc',
    includeDeleted = false
  } = options;

  const query = { userId };
  
  if (!includeDeleted) {
    query.isDeleted = false;
  }

  if (search) {
    query.$text = { $search: search };
  }

  if (tags.length > 0) {
    query.tags = { $in: tags };
  }

  const sort = {};
  sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

  // Pin notes to top
  if (!includeDeleted) {
    sort.isPinned = -1;
  }

  const skip = (page - 1) * limit;

  const [notes, total] = await Promise.all([
    Note.find(query)
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit)),
    Note.countDocuments(query)
  ]);

  return {
    notes,
    pagination: {
      current: parseInt(page),
      pages: Math.ceil(total / limit),
      total
    }
  };
};

const getNoteById = async (noteId, userId) => {
  const note = await Note.findOne({ _id: noteId, userId });
  if (!note) {
    throw new Error('Note not found');
  }
  return note;
};

const updateNote = async (noteId, updateData, userId) => {
  const note = await Note.findOneAndUpdate(
    { _id: noteId, userId },
    updateData,
    { new: true, runValidators: true }
  );
  
  if (!note) {
    throw new Error('Note not found');
  }
  
  return note;
};

const deleteNote = async (noteId, userId, permanent = false) => {
  if (permanent) {
    const note = await Note.findOneAndDelete({ _id: noteId, userId });
    if (!note) {
      throw new Error('Note not found');
    }
    return { message: 'Note permanently deleted' };
  } else {
    const note = await Note.findOneAndUpdate(
      { _id: noteId, userId },
      { isDeleted: true },
      { new: true }
    );
    
    if (!note) {
      throw new Error('Note not found');
    }
    
    return note;
  }
};

const restoreNote = async (noteId, userId) => {
  const note = await Note.findOneAndUpdate(
    { _id: noteId, userId, isDeleted: true },
    { isDeleted: false },
    { new: true }
  );
  
  if (!note) {
    throw new Error('Note not found in trash');
  }
  
  return note;
};

const togglePin = async (noteId, userId) => {
  const note = await Note.findOne({ _id: noteId, userId });
  if (!note) {
    throw new Error('Note not found');
  }
  
  note.isPinned = !note.isPinned;
  await note.save();
  
  return note;
};

const getAllTags = async (userId) => {
  const tags = await Note.aggregate([
    { $match: { userId: userId, isDeleted: false } },
    { $unwind: '$tags' },
    { $group: { _id: '$tags', count: { $sum: 1 } } },
    { $sort: { count: -1 } }
  ]);
  
  return tags.map(tag => ({ name: tag._id, count: tag.count }));
};

module.exports = {
  createNote,
  getNotes,
  getNoteById,
  updateNote,
  deleteNote,
  restoreNote,
  togglePin,
  getAllTags
};