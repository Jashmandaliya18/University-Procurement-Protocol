import nodemailer from 'nodemailer';

class EmailService {
    constructor() {
        this.transporter = nodemailer.createTransport({
            host: 'smtp.gmail.com',
            port: 587,
            secure: false, // true for 465, false for other ports
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS
            },
            tls: {
                rejectUnauthorized: false
            },
            connectionTimeout: 10000, 
            greetingTimeout: 5000,
            socketTimeout: 10000,
            family: 4 // Critical for Render/Docker IPv6 issues
        });

        // Verify connection configuration
        this.transporter.verify(function (error, success) {
            if (error) {
                console.error("Email Service connection error:", error);
            } else {
                console.log("Email Service is ready to take our messages");
            }
        });
    }

    async sendRFQ(to, vendorName, materialList, token) {
        const link = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/portal/rfq/${token}`;
        
        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: to,
            subject: 'Request for Quotation - University Procurement',
            html: `
                <h3>Dear ${vendorName},</h3>
                <p>We invite you to submit a quotation for the following materials:</p>
                <ul>
                    ${materialList.map(m => `<li>${m}</li>`).join('')}
                </ul>
                <p>Please click the link below to view details and submit your rates:</p>
                <a href="${link}" style="padding: 10px 20px; background-color: #6d28d9; color: white; text-decoration: none; border-radius: 5px;">Submit Quotation</a>
                <p>Or copy this link: ${link}</p>
            `
        };

        return await this.transporter.sendMail(mailOptions);
    }

    async sendPurchaseOrder(to, vendorName, items, orderDetails) {
        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: to,
            subject: `Purchase Order - ${orderDetails.id}`,
            html: `
                <h3>Dear ${vendorName},</h3>
                <p>We are pleased to inform you that your quotation for the following items has been accepted:</p>
                <table border="1" cellpadding="5" cellspacing="0" style="border-collapse: collapse; width: 100%;">
                    <thead>
                        <tr>
                            <th>Item</th>
                            <th>Qty</th>
                            <th>Unit Price</th>
                            <th>Total</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${items.map(item => `
                            <tr>
                                <td>${item.materialName}</td>
                                <td>${item.quantity}</td>
                                <td>${item.unitPrice}</td>
                                <td>${item.totalAmount}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
                <p><strong>Total Amount: ₹${orderDetails.totalAmount}</strong></p>
                <p>Please proceed with the delivery as per the agreed terms.</p>
                <p>Regards,<br>University Procurement Team</p>
            `
        };

        return await this.transporter.sendMail(mailOptions);
    }
}

export default EmailService;
