const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  // For development, we can use a fake SMTP or console log
  // If SMTP config is provided in .env, use it. Otherwise, fallback to a dummy.
  host: process.env.SMTP_HOST || 'smtp.ethereal.email',
  port: process.env.SMTP_PORT || 587,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

exports.sendInvitationEmail = async (email, name, token) => {
  const setupLink = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/setup-password?token=${token}`;
  
  const mailOptions = {
    from: `"Pharma Attendance" <${process.env.SMTP_FROM || 'no-reply@pharma.com'}>`,
    to: email,
    subject: 'Lời mời tham gia hệ thống Quản lý Điểm danh',
    html: `
      <h2>Chào ${name},</h2>
      <p>Bạn đã được tạo tài khoản trên hệ thống Quản lý Điểm danh Dược phẩm.</p>
      <p>Để bắt đầu sử dụng, vui lòng thiết lập mật khẩu cho tài khoản của mình bằng cách nhấn vào nút bên dưới:</p>
      <a href="${setupLink}" style="padding: 10px 20px; background-color: #1677ff; color: #ffffff; text-decoration: none; border-radius: 4px; display: inline-block;">Thiết lập mật khẩu</a>
      <p>Link này sẽ hết hạn sau 24 giờ.</p>
      <p>Nếu nút trên không hoạt động, bạn có thể copy link sau vào trình duyệt: <br/> ${setupLink}</p>
      <br/>
      <p>Trân trọng,<br/>Đội ngũ Quản trị</p>
    `
  };

  // If no SMTP configured, log to console
  if (!process.env.SMTP_USER) {
    console.log('--- INVITATION EMAIL (CONSOLE) ---');
    console.log(`To: ${email}`);
    console.log(`Link: ${setupLink}`);
    console.log('----------------------------------');
    return;
  }

  try {
    await transporter.sendMail(mailOptions);
  } catch (error) {
    console.error('Error sending email:', error);
    // Continue even if email fails in dev, just log it
  }
};
