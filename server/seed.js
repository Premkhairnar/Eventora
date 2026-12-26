
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');

const User = require('./models/user');
const Event = require('./models/event');
const Booking = require('./models/booking');

dotenv.config();

const users = [
    { name: 'Admin User', email: 'admin@eventora.com', password: 'password123', role: 'admin' },
    { name: 'Demo User', email: 'user@eventora.com', password: 'password123', role: 'user' },
    { name: 'Alice Smith', email: 'alice@eventora.com', password: 'password123', role: 'user' },
    { name: 'Bob Johnson', email: 'bob@eventora.com', password: 'password123', role: 'user' },
    { name: 'Charlie Dave', email: 'charlie@eventora.com', password: 'password123', role: 'user' },
    { name: 'Diana Prince', email: 'diana@eventora.com', password: 'password123', role: 'user' },
    { name: 'Ethan Hunt', email: 'ethan@eventora.com', password: 'password123', role: 'user' },
    { name: 'Fiona Gallagher', email: 'fiona@eventora.com', password: 'password123', role: 'user' },
    { name: 'George Miller', email: 'george@eventora.com', password: 'password123', role: 'user' },
    { name: 'Hannah Montana', email: 'hannah@eventora.com', password: 'password123', role: 'user' }
];

const events = [
    {
        title: 'React & Node.js Developer Retreat',
        description: 'Join us for a 3-day deep dive into modern full-stack web development.',
        date: new Date(Date.now() + 10 * 86400000),
        location: 'Silicon Valley Innovation Center, CA',
        category: 'Technology',
        availableSeats: 200,
        totalSeats: 200,
        ticketPrice: 0,
        imageUrl: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&q=80&w=800'
    },
    {
        title: 'Neon Nights EDM Festival',
        description: 'Experience an unforgettable night of EDM, techno, and dazzling light shows.',
        date: new Date(Date.now() + 20 * 86400000),
        location: 'Grand Arena, New York',
        category: 'Music',
        availableSeats: 500,
        totalSeats: 500,
        ticketPrice: 1500,
        imageUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&q=80&w=800'
    },
    {
        title: 'Global Leaders Business Summit',
        description: 'A premium gathering of CEOs, founders, and investors.',
        date: new Date(Date.now() + 15 * 86400000),
        location: 'The Ritz-Carlton, London',
        category: 'Business',
        availableSeats: 150,
        totalSeats: 150,
        ticketPrice: 5000,
        imageUrl: 'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&q=80&w=800'
    },
    {
        title: 'Modern Art Expo',
        description: 'Discover breathtaking contemporary and modern arts.',
        date: new Date(Date.now() + 5 * 86400000),
        location: 'Downtown Art Museum',
        category: 'Art',
        availableSeats: 300,
        totalSeats: 300,
        ticketPrice: 200,
        imageUrl: 'https://images.unsplash.com/photo-1536924940846-227afb31e2a5?auto=format&fit=crop&q=80&w=800'
    },
    {
        title: 'Startup Pitch Competition',
        description: 'Watch startups pitch for seed funding and network with entrepreneurs.',
        date: new Date(Date.now() + 30 * 86400000),
        location: 'Convention Center, Miami',
        category: 'Business',
        availableSeats: 250,
        totalSeats: 250,
        ticketPrice: 100,
        imageUrl: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&q=80&w=800'
    },
    {
        title: 'Cloud Computing Architecture Seminar',
        description: 'Learn about scalable cloud solutions and serverless computing.',
        date: new Date(Date.now() + 12 * 86400000),
        location: 'Tech Hub, Seattle',
        category: 'Technology',
        availableSeats: 100,
        totalSeats: 100,
        ticketPrice: 600,
        imageUrl: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&q=80&w=800'
    }
];

const seedDatabase = async () => {
    try {
        await mongoose.connect(
            process.env.MONGO_URI || 'mongodb://localhost:27017/eventora'
        );

        console.log('✅ MongoDB connected');

        // Clear existing data
        await Booking.deleteMany({});
        await Event.deleteMany({});
        await User.deleteMany({});

        console.log('🗑️ Existing data cleared');

        // Create users with hashed passwords
        const hashedUsers = await Promise.all(
            users.map(async (user) => ({
                ...user,
                password: await bcrypt.hash(user.password, 10),
                isVerified: true
            }))
        );

        const createdUsers = await User.insertMany(hashedUsers);

        const adminUser = createdUsers.find(
            user => user.role === 'admin'
        );

        const normalUsers = createdUsers.filter(
            user => user.role === 'user'
        );

        console.log(`👤 Created ${createdUsers.length} users`);

        // Create events
        const eventsWithAdmin = events.map(event => ({
            ...event,
            createdBy: adminUser._id
        }));

        const createdEvents = await Event.insertMany(eventsWithAdmin);

        console.log(`🎉 Created ${createdEvents.length} events`);

        // Generate bookings
        const bookingsData = [];

        for (const event of createdEvents) {

            const shuffledUsers = [...normalUsers]
                .sort(() => Math.random() - 0.5);

            const randomCount = Math.floor(Math.random() * 4) + 3;

            const selectedUsers = shuffledUsers.slice(0, randomCount);

            let confirmedCount = 0;

            for (const user of selectedUsers) {

                const statuses = [
                    'pending',
                    'confirmed',
                    'cancelled'
                ];

                const status = statuses[
                    Math.floor(Math.random() * statuses.length)
                ];

                let paymentStatus = 'pending';

                if (status === 'confirmed') {
                    paymentStatus = event.ticketPrice === 0
                        ? 'completed'
                        : (Math.random() > 0.1 ? 'completed' : 'pending');

                    confirmedCount++;
                }

                bookingsData.push({
                    user: user._id,
                    event: event._id,
                    status: status,
                    paymentStatus: paymentStatus,
                    amount: event.ticketPrice
                });
            }

            // Update available seats
            event.availableSeats -= confirmedCount;
            await event.save();
        }

        // Insert bookings
        await Booking.insertMany(bookingsData);

        console.log(`🎫 Created ${bookingsData.length} bookings`);

        console.log('\n🚀 Database seeded successfully!');
        console.log('-----------------------------------');
        console.log('Admin: admin@eventora.com');
        console.log('User:  user@eventora.com');
        console.log('Password: password123');
        console.log('-----------------------------------');

    } catch (error) {
        console.error('❌ Error seeding data:', error);
        process.exitCode = 1;
    } finally {
        await mongoose.connection.close();
    }
};

seedDatabase();
