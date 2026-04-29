require("dotenv").config();
const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    type: "OAuth2",
    user: process.env.EMAIL_USER,
    clientId: process.env.CLIENT_ID,
    clientSecret: process.env.CLIENT_SECRET,
    refreshToken: process.env.REFRESH_TOKEN,
  },
});

// Verify the connection configuration
transporter.verify((error, success) => {
  if (error) {
    console.error("Error connecting to email server:", error);
  } else {
    console.log("Email server is ready to send messages");
  }
});

// Function to send email
const sendEmail = async (to, subject, text, html) => {
  try {
    const info = await transporter.sendMail({
      from: `"Aryan Dev" <${process.env.EMAIL_USER}>`, // sender address
      to, // list of receivers
      subject, // Subject line
      text, // plain text body
      html, // html body
    });

    console.log("Message sent: %s", info.messageId);
    console.log("Preview URL: %s", nodemailer.getTestMessageUrl(info));
  } catch (error) {
    console.error("Error sending email:", error);
  }
};

async function sendRegisterationEmail(to, name) {
  const subject = "Welcome to Bank System";
  const text = `Hi ${name},\n\nThank you for registering with our bank system. We are excited to have you on board!\n\nBest regards,\nBank System Team`;
  const html = `
<div style="font-family: Arial, sans-serif; background-color: #f4f6f8; padding: 20px;">
  <div style="max-width: 600px; margin: auto; background: #ffffff; border-radius: 10px; overflow: hidden; box-shadow: 0 4px 10px rgba(0,0,0,0.1);">
    
    <!-- Header -->
    <div style="background: #1a73e8; color: white; padding: 20px; text-align: center;">
      <h2 style="margin: 0;">🏦 Bank System</h2>
    </div>

    <!-- Body -->
    <div style="padding: 30px; color: #333;">
      <h3 style="margin-top: 0;">Hi ${name}, 👋</h3>
      
      <p style="font-size: 16px; line-height: 1.6;">
        Welcome to <strong>Bank System</strong>! We're excited to have you on board.
      </p>

      <p style="font-size: 16px; line-height: 1.6;">
        Your account has been successfully created. You can now securely manage your banking services with us.
      </p>

      <!-- Button -->
      <div style="text-align: center; margin: 30px 0;">
        <a href="#" 
           style="background: #1a73e8; color: white; padding: 12px 25px; text-decoration: none; border-radius: 5px; font-size: 16px;">
          Get Started
        </a>
      </div>

      <p style="font-size: 14px; color: #777;">
        If you have any questions, feel free to reach out to our support team.
      </p>
    </div>

    <!-- Footer -->
    <div style="background: #f1f1f1; padding: 15px; text-align: center; font-size: 12px; color: #888;">
      © ${new Date().getFullYear()} Bank System. All rights reserved.
    </div>

  </div>
</div>
`;

  await sendEmail(to, subject, text, html);
}

async function sendDebitEmail({ to, name, amount, toAccount }) {
  const safeAmount = Number(amount || 0);

  const subject = "💸 Debit Alert - Transaction Successful";

  const html = `
  <div style="font-family: Arial; background:#f4f6f8; padding:20px;">
    <div style="max-width:600px; margin:auto; background:white; border-radius:10px; overflow:hidden;">
      
      <div style="background:#e53935; color:white; padding:20px; text-align:center;">
        <h2>💸 Debit Alert</h2>
      </div>

      <div style="padding:25px;">
        <h3>Hi ${name},</h3>
        
        <p>Your account has been <strong>debited</strong> successfully.</p>

        <div style="background:#fff3f3; padding:15px; border-radius:8px;">
          <p><strong>Amount:</strong> Rs.${safeAmount.toFixed(2)}</p>
          <p><strong>Transferred To:</strong> ${toAccount}</p>
        </div>

        <p style="margin-top:20px;">If this wasn't you, contact support immediately.</p>
      </div>

      <div style="background:#f1f1f1; padding:10px; text-align:center; font-size:12px;">
        Bank System © ${new Date().getFullYear()}
      </div>
    </div>
  </div>
  `;

  await sendEmail(to, subject, "", html);
}

async function sendCreditEmail({ to, name, amount, fromAccount }) {
  const safeAmount = Number(amount || 0);

  const subject = "💰 Credit Alert - Amount Received";

  const html = `
  <div style="font-family: Arial; background:#f4f6f8; padding:20px;">
    <div style="max-width:600px; margin:auto; background:white; border-radius:10px; overflow:hidden;">
      
      <div style="background:#2e7d32; color:white; padding:20px; text-align:center;">
        <h2>💰 Credit Alert</h2>
      </div>

      <div style="padding:25px;">
        <h3>Hi ${name},</h3>

        <p>You have received a payment successfully.</p>

        <div style="background:#e8f5e9; padding:15px; border-radius:8px;">
          <p><strong>Amount:</strong> Rs.${safeAmount.toFixed(2)}</p>
          <p><strong>From Account:</strong> ${fromAccount}</p>
        </div>

        <p style="margin-top:20px;">Thank you for using our banking system.</p>
      </div>

      <div style="background:#f1f1f1; padding:10px; text-align:center; font-size:12px;">
        Bank System © ${new Date().getFullYear()}
      </div>
    </div>
  </div>
  `;

  await sendEmail(to, subject, "", html);
}

async function sendTransactionFailureEmail(to, name, amount, toAccount) {
  const safeAmount = Number(amount || 0);
  const subject = "Transaction FAILED";
  const text = `Hi ${name},\n\nA transaction for Rs.${safeAmount.toFixed(2)} to account ${toAccount} has failed. Please check your account and try again.\n\nBest regards,\nBank System Team`;
  const html = `
<div style="font-family: Arial, sans-serif; background-color: #f4f6f8; padding: 20px;">
  <div style="max-width: 600px; margin: auto; background: #ffffff; border-radius: 10px; overflow: hidden; box-shadow: 0 4px 10px rgba(0,0,0,0.1%;">
    
    <!-- Header -->
    <div style="background: #1a73e8; color: white; padding: 20px; text-align: center;">
      <h2 style="margin: 0;">🏦 Bank System</h2>
    </div>

    <!-- Body -->
    <div style="padding: 30px; color: #333;">
      <h3 style="margin-top: 0;">Hi ${name}, 👋</h3>
      
      <p style="font-size: 16px; line-height: 1.6;">
        A transaction for <strong>Rs.${safeAmount.toFixed(2)}</strong> to account <strong>${toAccount}</strong> has failed.
      </p>

      <p style="font-size: 16px; line-height: 1.6;">
        Please check your account and try again.
      </p>
    </div>

    <!-- Footer -->
    <div style="background: #f1f1f1; padding: 15px; text-align: center; font-size: 12px; color: #888;">
      © ${new Date().getFullYear()} Bank System. All rights reserved.
    </div>

  </div>
</div>
`;

  await sendEmail(to, subject, text, html);
}

module.exports = { sendEmail, sendRegisterationEmail, sendTransactionFailureEmail, sendDebitEmail, sendCreditEmail };
