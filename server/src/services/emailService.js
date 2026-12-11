export const sendOrderConfirmationEmail = async (order) => {
  console.log(`[EmailService] Order confirmation email prepared for: ${order.customer.email}`);
  console.log(`[EmailService] Order Number: ${order.orderNumber}, Total: ₹${(order.total / 100).toFixed(2)}`);
  return true;
};

export const sendEnquiryNotificationEmail = async (enquiry) => {
  console.log(`[EmailService] New B2B/Contact Enquiry alert sent to admin:`);
  console.log(`[EmailService] Type: ${enquiry.type}, From: ${enquiry.name} (${enquiry.mobile}), Company: ${enquiry.company || 'N/A'}`);
  return true;
};

