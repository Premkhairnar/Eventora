const express= require('express');
const cors= require('cors');
const mongoose= require('mongoose');
require('dotenv').config(); 
const mongoURI= require("mongoose");
const auth = require('./routes/auth');
const event = require('./routes/events');
const booking = require('./routes/bookings');
// console.log("Auth:", typeof auth);
// console.log("Event:", typeof event);
// console.log("Booking:", typeof booking);

const app= express();
app.use(cors());
app.use(express.json());
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' });
});
//routes
app.use('/api/auth',auth);
app.use('/api/events', event);
app.use('/api/bookings', booking);

mongoose.connect(process.env.MONGO_URI)
.then(()=> console.log("MongoDB connected"))
.catch((err)=> console.log(err));


const PORT= process.env.PORT || 5000;
app.listen(PORT, ()=>{
    console.log(`Server is running on port ${PORT}`);
});
