const nodeMailer = require("nodemailer");
const dotenv = require("dotenv");   
const transporter = nodeMailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

exports.sendEmail = async (email, otp,type) => {
  try{
    const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: "OTP Verification",
    text: `Your OTP for ${type} is: ${otp}. It will expire in 5 minutes.`
  };
  await transporter.sendMail(mailOptions);
    }catch(error){
      console.error("Error sending email:", error);
    }
};

const sendbookingEmail = async (email, otp) => {
  try{
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: "Booking Confirmation",
      text: `Your booking is confirmed. OTP: ${otp}`
    };
    await transporter.sendMail(mailOptions);
  } catch (error) {
    console.error("Error sending booking email:", error);
  }
};

exports.sendbookingEmail = sendbookingEmail;

const  sendOTPEmail = async (email, otp) => {
  try{
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: "OTP for Account Verification",
      text: `Your OTP for account verification is: ${otp}. It will expire in 5 minutes.`
    };
    await transporter.sendMail(mailOptions);
  } catch (error) {
    console.error("Error sending OTP email:", error);
  }
};

exports.sendOTPEmail = sendOTPEmail;
