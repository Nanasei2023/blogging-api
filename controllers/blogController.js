const Blog = require('../models/Blog');
const User = require('../models/User');

exports.createBlog = async (req, res) => {
  try {
    const { title, description, tags, body } = req.body;
    if (!title || !body) {
      return res.status(400).json({ error: 'Title and body are required' });
    }
    const existingBlog = await Blog.findOne({ title });
    if (existingBlog) {
      return res.status(400).json({ error: 'Title must be unique' });
    }
    const words = body.split(' ').length;
    const reading_time = Math.ceil(words / 200);
    const blog = new Blog({
      title,
      description,
      author: req.userId,
      state: 'draft',
      read_count: 0,
      reading_time,
      tags: tags || [],
      body,
      timestamp: new Date(),
    });
    await blog.save();
    res.status(201).json({ message: 'Blog created successfully', blog });
  } catch (error) {
    console.error('Error in createBlog:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.getPublishedBlogs = async (req, res) => {
  try {
    const { page = 1, limit = 20, author, title, tags, order_by } = req.query;
    const query = { state: 'published' };
    if (author) {
      const users = await User.find({
        $or: [
          { first_name: new RegExp(author, 'i') },
          { last_name: new RegExp(author, 'i') },
          { email: new RegExp(author, 'i') },
        ],
      });
      query.author = { $in: users.map(user => user._id) };
    }
    if (title) {
      query.title = new RegExp(title, 'i');
    }
    if (tags) {
      query.tags = { $in: tags.split(',') };
    }
    let sort = {};
    if (order_by) {
      const fields = order_by.split(',');
      fields.forEach(field => {
        const direction = field.startsWith('-') ? -1 : 1;
        const fieldName = field.replace(/^-/, '');
        if (['read_count', 'reading_time', 'timestamp'].includes(fieldName)) {
          sort[fieldName] = direction;
        }
      });
    } else {
      sort = { timestamp: -1 };
    }
    const skip = (page - 1) * limit;
    const blogs = await Blog.find(query)
      .populate('author', 'first_name last_name email')
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit));
    const total = await Blog.countDocuments(query);
    res.status(200).json({
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      blogs,
    });
  } catch (error) {
    console.error('Error in getPublishedBlogs:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.updateBlogState = async (req, res) => {
  try {
    const { id } = req.params;
    const { state } = req.body;
    if (!['draft', 'published'].includes(state)) {
      return res.status(400).json({ error: 'Invalid state' });
    }
    const blog = await Blog.findById(id);
    if (!blog) {
      return res.status(404).json({ error: 'Blog not found' });
    }
    if (blog.author.toString() !== req.userId) {
      return res.status(403).json({ error: 'Not authorized' });
    }
    blog.state = state;
    await blog.save();
    res.status(200).json({ message: 'Blog state updated', blog });
  } catch (error) {
    console.error('Error in updateBlogState:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.getBlog = async (req, res) => {
  try {
    const { id } = req.params;
    const blog = await Blog.findById(id).populate('author', 'first_name last_name email');
    if (!blog) {
      return res.status(404).json({ error: 'Blog not found' });
    }
    if (blog.state !== 'published') {
      return res.status(403).json({ error: 'Blog is not published' });
    }
    blog.read_count += 1;
    await blog.save();
    res.status(200).json(blog);
  } catch (error) {
    console.error('Error in getBlog:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.updateBlog = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, tags, body } = req.body;
    const blog = await Blog.findById(id);
    if (!blog) {
      return res.status(404).json({ error: 'Blog not found' });
    }
    if (blog.author.toString() !== req.userId) {
      return res.status(403).json({ error: 'Not authorized' });
    }
    if (title && title !== blog.title) {
      const existingBlog = await Blog.findOne({ title });
      if (existingBlog) {
        return res.status(400).json({ error: 'Title must be unique' });
      }
      blog.title = title;
    }
    if (description) blog.description = description;
    if (tags) blog.tags = tags;
    if (body) {
      blog.body = body;
      const words = body.split(' ').length;
      blog.reading_time = Math.ceil(words / 200);
    }
    await blog.save();
    res.status(200).json({ message: 'Blog updated successfully', blog });
  } catch (error) {
    console.error('Error in updateBlog:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.deleteBlog = async (req, res) => {
  try {
    const { id } = req.params;
    const blog = await Blog.findById(id);
    if (!blog) {
      return res.status(404).json({ error: 'Blog not found' });
    }
    if (blog.author.toString() !== req.userId) {
      return res.status(403).json({ error: 'Not authorized' });
    }
    await Blog.findByIdAndDelete(id);
    res.status(200).json({ message: 'Blog deleted successfully' });
  } catch (error) {
    console.error('Error in deleteBlog:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.getMyBlogs = async (req, res) => {
  try {
    console.log('getMyBlogs: userId:', req.userId); // Debug log
    const { page = 1, limit = 20, state } = req.query;
    const query = { author: req.userId };
    if (state && ['draft', 'published'].includes(state)) {
      query.state = state;
    }
    const sort = { timestamp: -1 };
    const skip = (page - 1) * limit;
    const blogs = await Blog.find(query)
      .populate('author', 'first_name last_name email')
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit));
    const total = await Blog.countDocuments(query);
    res.status(200).json({
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      blogs,
    });
  } catch (error) {
    console.error('Error in getMyBlogs:', error); // Debug log
    res.status(500).json({ error: 'Server error' });
  }
};