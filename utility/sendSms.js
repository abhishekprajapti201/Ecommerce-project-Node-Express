import twilio from "twilio";
const client = new twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
export const sendSMS = async(to, body) => {
    await client.messages.create({
        body,
         from: process.env.TWILIO_PHONE,
    to,
    });
};