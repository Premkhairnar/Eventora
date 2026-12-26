const event = require("../models/event");

exports.getEvents = async (req, res) => {
    try {
        const filters={};
        if(req.query.category){
            filters.category=req.query.category;
        }
        if(req.query.location){
            filters.location=req.query.location;
        }
        if(req.query.date){
            filters.date=req.query.date;
        }
        if (req.query.search) {
            filters.title = { $regex: req.query.search, $options: 'i' };
        }
        const events = await event.find(filters);
        res.json(events.map(item => {
            const data = item.toObject();
            data.totalSeats ??= data.availableSeats;
            return data;
        }));
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getEventById = async (req, res) => {
    try {
        const eventId = req.params.id;
        const eventData = await event.findById(eventId);
        if (!eventData) {
            return res.status(404).json({ message: "Event not found" });
        }
        const data = eventData.toObject();
        data.totalSeats ??= data.availableSeats;
        res.json(data);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.createEvent = async (req, res) => {
    try {
        const { title, description, date, location, category, totalSeats, ticketPrice, imageUrl } = req.body;
        const newEvent = new event({
            title,
            description,
            date,
            location,
            category,
            availableSeats: Number(totalSeats),
            totalSeats: Number(totalSeats),
            ticketPrice,
            imageUrl,
            createdBy: req.user.id
        });
        const savedEvent = await newEvent.save();
        res.status(201).json(savedEvent);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.updateEvent = async (req, res) => {
    try {
        const eventId = req.params.id;
        const { title, description, date, location, category, availableSeats, totalSeats, ticketPrice, imageUrl } = req.body;
        const updatedEvent = await event.findByIdAndUpdate(
            eventId,
            {
                title,
                description,
                date,
                location,
                category,
                availableSeats,
                totalSeats,
                ticketPrice,
                imageUrl
            },
            { new: true }
        );
        if (!updatedEvent) {
            return res.status(404).json({ message: "Event not found" });
        }
        res.json(updatedEvent);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.deleteEvent = async (req, res) => {
    try {
        const eventId = req.params.id;
        const deletedEvent = await event.findByIdAndDelete(eventId);
        if (!deletedEvent) {
            return res.status(404).json({ message: "Event not found" });
        }
        res.json({ message: "Event deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
