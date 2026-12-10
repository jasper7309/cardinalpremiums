import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const { email, amount, orderId, metadata } = await req.json();

    if (!email || !amount || !orderId) {
      return new Response(
        JSON.stringify({
          success: false,
          error: "Email, amount, and orderId are required"
        }),
        {
          status: 400,
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
          },
        }
      );
    }

    const paystackSecretKey = Deno.env.get("PAYSTACK_SECRET_KEY");
    if (!paystackSecretKey) {
      return new Response(
        JSON.stringify({
          success: false,
          error: "Paystack secret key not configured"
        }),
        {
          status: 500,
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
          },
        }
      );
    }

    const amountInKobo = Math.round(amount * 100);
    const reference = `ORD-${orderId}-${Date.now()}`;
    const callbackUrl = `${req.headers.get("origin") || ""}/cart?payment=success&order_id=${orderId}`;

    const initializeResponse = await fetch(
      "https://api.paystack.co/transaction/initialize",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${paystackSecretKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          amount: amountInKobo,
          reference,
          callback_url: callbackUrl,
          metadata: {
            order_id: orderId,
            ...metadata,
          },
        }),
      }
    );

    if (!initializeResponse.ok) {
      const errorData = await initializeResponse.json();
      return new Response(
        JSON.stringify({
          success: false,
          error: errorData.message || "Failed to initialize payment"
        }),
        {
          status: initializeResponse.status,
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
          },
        }
      );
    }

    const initializeData = await initializeResponse.json();

    return new Response(
      JSON.stringify({
        success: true,
        data: initializeData.data,
      }),
      {
        status: 200,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message || "Internal server error"
      }),
      {
        status: 500,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    );
  }
});