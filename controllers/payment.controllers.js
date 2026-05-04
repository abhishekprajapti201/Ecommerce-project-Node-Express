import Order from "../models/order.model.js";
import Razorpay from "razorpay";
import crypto from "crypto";

// const razorpay = new Razorpay({
//   key_id: process.env.RAZORPAY_KEY_ID,
//   key_secret: process.env.RAZORPAY_KEY_SECRET,
// });

export const createPayment = async(req, res) => {
    try {
        const data = req.body;
        const order = await Order.findOne({id: data.id})
        if(!order)
        {
            return res.status(404).json({
                message: "Order not found",
                success: false
            })
        }
        const amountInPaise = order.amountInPaisa
        const payment = {
            amount: amountInPaise,
            currency: "INR",
            receipt: order.id,
            payment_capture: 1,
        };

        const paymentOrder = await razorpay.orders.create(payment);
        order.gatewayOrderId = paymentOrder.id;
        await order.save();
        return res.status({
            message: "Payment created successfully",
            success: true,
            orderId: order.id,
            razorpayOrder: paymentOrder
        });
    } catch (error) {
        return res.status(500).json({
            message: "Internal server error",
            success: false,
            error: error.message
        })  
    }
}

export const verifyPayment = async(req, res) => {
    try {
        const { razorpay_order_id, razorpay_payment_id, razorpay_signature, orderId } = req.body;
        const sign = razorpay_order_id + "|" + razorpay_payment_id;

        const expectedSign = crypto.createHmac("sha256", process.env.RAZORPAY_KEY_SECRET).update(sign).digest(hex)
        if(expectedSign === razorpay_signature)
        {
            const order = await Order.findOne({id: orderId})
            if(!order)
            {
                return res.status(404).json({
                    message: "Order not found",
                    success: false
                })
            }
            order.orderStatus = "paid";
            order.paymentId = razorpay_payment_id;
            await order.save();

        const emailHtml = `
        <h2>Payment Successful</h2>
        <p>Hi ${order.orderedBy.name},</p>
        <p>Your payment for order <b>${order.id}</b> has been successfully received.</p>
        <p>Amount: ₹${order.amountInPaisa / 100}</p>
        <p>Thank you for shopping with us!</p>
      `;
      await sendEmail(order.orderedBy.email, "Payment Successful", emailHtml);

      const smsText = `Hey ${order.orderedBy.name}, your payment for order ${order.id} of ₹${order.amountInPaisa / 100} was successful!`;
      await sendSMS(`+91${order.orderedBy.phone}`, smsText);

            return res.status(200).json({message: "Payment verified successfully", success: true});
        }
        else{
            return res.status(400).json({message: "Invalid signature", sucess: false});
        }
        }
    catch (error) {
        return res.status(500).json({
            message: "Internal server error",
            success: false,
            error: error.message
        })   
    }
}