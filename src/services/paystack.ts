import { supabase } from '../lib/supabase';

export interface PaystackInitializeParams {
  email: string;
  amount: number;
  orderId: string;
  metadata?: Record<string, any>;
}

export interface PaystackInitializeResponse {
  status: boolean;
  message: string;
  data: {
    authorization_url: string;
    access_code: string;
    reference: string;
  };
}

export interface PaystackVerifyResponse {
  status: boolean;
  message: string;
  data: {
    id: number;
    status: string;
    reference: string;
    amount: number;
    paid_at: string;
    channel: string;
    customer: {
      email: string;
    };
  };
}

export const initializePayment = async (
  params: PaystackInitializeParams
): Promise<PaystackInitializeResponse> => {
  try {
    const { data: functionData, error: functionError } = await supabase.functions.invoke(
      'initialize-payment',
      {
        body: {
          email: params.email,
          amount: params.amount,
          orderId: params.orderId,
          metadata: params.metadata,
        },
      }
    );

    if (functionError) {
      throw new Error(functionError.message || 'Failed to initialize payment');
    }

    if (!functionData?.success) {
      throw new Error(functionData?.error || 'Failed to initialize payment');
    }

    return {
      status: true,
      message: 'Payment initialized successfully',
      data: functionData.data,
    };
  } catch (error) {
    console.error('Payment initialization error:', error);
    throw error;
  }
};

export const verifyPayment = async (reference: string): Promise<boolean> => {
  try {
    const { data: functionData, error: functionError } = await supabase.functions.invoke(
      'verify-payment',
      {
        body: { reference },
      }
    );

    if (functionError) throw functionError;

    return functionData?.success || false;
  } catch (error) {
    console.error('Payment verification error:', error);
    return false;
  }
};

export const updateOrderPaymentStatus = async (
  orderId: string,
  reference: string,
  status: 'success' | 'failed'
) => {
  const updates: any = {
    payment_reference: reference,
    payment_status: status,
    updated_at: new Date().toISOString(),
  };

  if (status === 'success') {
    updates.paid_at = new Date().toISOString();
    updates.status = 'processing';
  }

  const { error } = await supabase
    .from('orders')
    .update(updates)
    .eq('id', orderId);

  if (error) throw error;
};
