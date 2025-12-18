const nodemailer = require("nodemailer");
require("dotenv").config();

const sendEmail = async (email, subject, text) => {
  try {
    // if (process.env.NODE_ENV != 'development'){
    //   console.log("Email not sent");
    //   return;
    // }
    //else{
    //  transporter
    const transporter = nodemailer.createTransport({
      service: "gmail",
      host: "smtp.gmail.com",
      port: 587,
      secure: false,
      auth: {
        user: process.env.USER,
        pass: process.env.PASSWORD,
      },
    });

    // Email options
    const mailOptions = {
      from: {
        name: "Foodbox",
        address: process.env.USER,
      },
      to: email,
      subject: subject,
      html: text,
    };

    // Send email
    transporter.sendMail(mailOptions);
    console.log("Email sent successfully");
    // }
  } catch (error) {
    console.error("Error sending email:", error);
  }
};

module.exports = sendEmail;
