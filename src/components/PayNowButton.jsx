"use client";

export default function PayNowButton({ dueId }) {
  async function handlePayment() {
    try {
      const orderRes = await fetch("/api/payments/create-order", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          dueId,
        }),
      });

      const data = await orderRes.json();

      if (!orderRes.ok) {
        alert(data.error || "Unable to create payment.");
        return;
      }

      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,

        amount: data.order.amount,

        currency: data.order.currency,

        name: "HallWise",

        description: "Hall Fee Payment",

        order_id: data.order.id,

        prefill: {
          name: data.student.name,
          email: data.student.email,
        },

        theme: {
          color: "#173f34",
        },

        handler: async function (response) {
          const verifyRes = await fetch(
            "/api/payments/verify",
            {
              method: "POST",

              headers: {
                "Content-Type": "application/json",
              },

              body: JSON.stringify({
                dueId,

                razorpay_order_id:
                  response.razorpay_order_id,

                razorpay_payment_id:
                  response.razorpay_payment_id,

                razorpay_signature:
                  response.razorpay_signature,
              }),
            }
          );

          const verify = await verifyRes.json();

          if (!verify.success) {
            alert("Payment verification failed.");
            return;
          }

          alert("Payment Successful!");

          window.location.href =
            "/dashboard/payments/receipts/" +
            verify.receiptId;
        },
      };

      const paymentObject = new window.Razorpay(
        options
      );

      paymentObject.open();
    } catch (err) {
      console.error(err);

      alert("Unable to initiate payment.");
    }
  }

  return (
    <button
      type="button"
      onClick={handlePayment}
      style={{
        background: "#1976d2",
        color: "white",
        border: "none",
        padding: "10px 18px",
        borderRadius: "8px",
        cursor: "pointer",
      }}
    >
      Pay Now
    </button>
  );
}