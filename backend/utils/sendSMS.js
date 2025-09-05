let client = null;
if (process.env.TWILIO_SID && process.env.TWILIO_AUTH) {
  const twilio = await import("twilio");
  client = twilio.default(process.env.TWILIO_SID, process.env.TWILIO_AUTH);
}

export const sendSMS = async ({ to, body }) => {
  if (!client || !process.env.TWILIO_FROM) {
    console.log("[SMS skipped] To:", to, "| Body:", body);
    return false;
  }
  try {
    await client.messages.create({
      from: process.env.TWILIO_FROM,
      to,
      body,
    });
    return true;
  } catch (err) {
    console.error("SMS send error:", err.message);
    return false;
  }
};
