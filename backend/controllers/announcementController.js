const Announcement = require('../models/Announcement');
const User = require('../models/User');

// Get all announcements for students (sorted by date, most recent first)
const getAnnouncements = async (req, res) => {
    try {
        const announcements = await Announcement.find()
            .populate('author', 'name email')
            .sort({ createdAt: -1 })
            .limit(20);
        res.status(200).json(announcements);
    } catch (error) {
        res.status(500).json({ message: 'Server error fetching announcements' });
    }
};

// Create announcement (Faculty/Admin only)
const createAnnouncement = async (req, res) => {
    try {
        const { title, description, priority } = req.body;
        
        if (!title || !description) {
            return res.status(400).json({ message: 'Title and description are required' });
        }

        const announcement = await Announcement.create({
            title,
            description,
            priority: priority || 'medium',
            author: req.user._id,
            authorRole: req.user.role
        });

        const populatedAnnouncement = await announcement.populate('author', 'name email');
        res.status(201).json(populatedAnnouncement);
    } catch (error) {
        res.status(500).json({ message: 'Server error creating announcement' });
    }
};

// Update announcement (only by author or admin)
const updateAnnouncement = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, description, priority } = req.body;
        
        const announcement = await Announcement.findById(id);
        if (!announcement) return res.status(404).json({ message: 'Announcement not found' });

        // Check if user is author or admin
        if (announcement.author.toString() !== req.user._id.toString() && req.user.role !== 'Admin') {
            return res.status(403).json({ message: 'Not authorized to update this announcement' });
        }

        if (title) announcement.title = title;
        if (description) announcement.description = description;
        if (priority) announcement.priority = priority;
        announcement.updatedAt = Date.now();

        await announcement.save();
        const populatedAnnouncement = await announcement.populate('author', 'name email');
        res.status(200).json(populatedAnnouncement);
    } catch (error) {
        res.status(500).json({ message: 'Server error updating announcement' });
    }
};

// Delete announcement (only by author or admin)
const deleteAnnouncement = async (req, res) => {
    try {
        const { id } = req.params;
        
        const announcement = await Announcement.findById(id);
        if (!announcement) return res.status(404).json({ message: 'Announcement not found' });

        // Check if user is author or admin
        if (announcement.author.toString() !== req.user._id.toString() && req.user.role !== 'Admin') {
            return res.status(403).json({ message: 'Not authorized to delete this announcement' });
        }

        await Announcement.findByIdAndDelete(id);
        res.status(200).json({ message: 'Announcement deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error deleting announcement' });
    }
};

module.exports = {
    getAnnouncements,
    createAnnouncement,
    updateAnnouncement,
    deleteAnnouncement
};
