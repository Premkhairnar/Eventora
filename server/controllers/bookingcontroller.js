const Booking = require("../models/booking");
const OTP = require("../models/OTP");
const { sendOTPEmail,sendbookingEmail } = require("../utils/email");
const User = require("../models/user");
const Event = require("../models/event");

const generateOTP = () => {
    return Math.floor(100000 + Math.random() * 900000).toString();
};

exports.sendBookingOtp= async (req, res) => {
    const otp = generateOTP();
    await OTP.findOneAndDelete({ email: req.user.email, action: "event_booking" });
    await OTP.create({ email: req.user.email, otp, action: "event_booking" });
    await sendbookingEmail(req.user.email, otp);
    res.json({ message: "OTP sent to your email for booking confirmation." });
};

exports.bookEvent = async (req, res) => {
    const { eventId, otp } = req.body;
    const otpRecord = await OTP.findOne({ email: req.user.email, action: "event_booking" });
    if (!otpRecord || otpRecord.otp !== otp) {
        return res.status(400).json({ message: "Invalid or expired OTP." });
    }
    const event= await Event.findById(eventId);
    if(!event){
        return res.status(404).json({ message: "Event not found." });
    }
    if(event.availableSeats <= 0){
        return res.status(400).json({ message: "No available seats for this event." });
    }
    const existingBooking = await Booking.findOne({ user: req.user._id, event: eventId });
    if (existingBooking) {
        return res.status(400).json({ message: "You have already booked this event." });
    }
    const booking = new Booking({
        user: req.user._id,
        event: eventId,
        status: "pending",
        paymentStatus: "pending",
        amount : event.ticketPrice,
    });
    await booking.save();
    await OTP.deleteMany({ email: req.user.email, action: "event_booking" });
    res.status(201).json({ message: "Booking created successfully. Please check your email for further instructions.", bookingId: booking._id });
}


exports.confirmBooking = async (req, res) => {
    try {
        const { paymentStatus } = req.body;

        if (!["completed", "failed"].includes(paymentStatus)) {
            return res.status(400).json({
                message: "Invalid payment status."
            });
        }

        const booking = await Booking.findById(req.params.id);

        if (!booking) {
            return res.status(404).json({
                message: "Booking not found."
            });
        }

        if (booking.status !== "pending") {
            return res.status(400).json({
                message: "Booking is not pending."
            });
        }

        const event = await Event.findById(booking.event);

        if (!event) {
            return res.status(404).json({
                message: "Event not found."
            });
        }

        if (paymentStatus === "completed") {
            if (event.availableSeats <= 0) {
                return res.status(400).json({
                    message: "No available seats."
                });
            }

            // Older events may not have totalSeats because the field was added later.
            // Initialize it before saving so Mongoose validation succeeds.
            if (event.totalSeats == null) {
                event.totalSeats = event.availableSeats;
            }

            booking.status = "confirmed";
            booking.paymentStatus = "completed";

            event.availableSeats -= 1;
            await event.save();

        } else {
            booking.status = "cancelled";
            booking.paymentStatus = "failed";
        }

        await booking.save();

        res.json({
            message: "Booking confirmation processed successfully.",
            booking
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


exports.getMyBookings = async (req, res) => {
    try {
        const bookings = await Booking.find({ user: req.user._id }).populate('event');
        res.json(bookings);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getAllBookings = async (req, res) => {
    try {
        const bookings = await Booking.find().populate('event').populate('user', 'name email').sort({ createdAt: -1 });
        res.json(bookings);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


exports.cancelBooking = async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.id);

        if (!booking) {
            return res.status(404).json({
                message: "Booking not found."
            });
        }

        if (req.user.role !== 'admin' && booking.user.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: "You can only cancel your own booking." });
        }

        if (booking.status !== "pending") {
            return res.status(400).json({
                message: "Only pending bookings can be cancelled."
            });
        }

        booking.status = "cancelled";
        await booking.save();

        res.json({
            message: "Booking cancelled successfully."
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
