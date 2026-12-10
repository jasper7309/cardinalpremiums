import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { CheckCircle, Copy, Check, MessageCircle, ShoppingBag, User } from 'lucide-react';
import { getOrderById } from '../services/orders';
import { Order } from '../types/order';

export default function PaymentSuccess() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const fetchOrder = async () => {
      const orderId = searchParams.get('order_id');

      if (!orderId) {
        setError('No order ID provided');
        setLoading(false);
        return;
      }

      try {
        const orderData = await getOrderById(orderId);
        if (orderData) {
          setOrder(orderData);
        } else {
          setError('Order not found');
        }
      } catch (err) {
        console.error('Error fetching order:', err);
        setError('Failed to load order details');
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [searchParams]);

  const handleCopyOrderId = async () => {
    if (!order?.order_number) return;

    try {
      await navigator.clipboard.writeText(order.order_number);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const getWhatsAppLink = () => {
    if (!order?.order_number) return '#';

    const phone = '2347047173723';
    const message = `Hello, my order ID is ${order.order_number}`;
    const encodedMessage = encodeURIComponent(message);
    return `https://wa.me/${phone}?text=${encodedMessage}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white">
        <div className="container mx-auto px-4 pt-32 pb-12">
          <div className="text-center py-20">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-[#C5A13E]"></div>
            <p className="text-gray-500 text-base mt-4">Loading order details...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-screen bg-white">
        <div className="container mx-auto px-4 pt-32 pb-12">
          <div className="max-w-2xl mx-auto text-center">
            <div className="w-20 h-20 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-6">
              <div className="text-red-500 text-4xl">!</div>
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-4">Order Not Found</h1>
            <p className="text-gray-600 mb-8">{error || 'Unable to load order details'}</p>
            <div className="flex gap-4 justify-center">
              <button
                onClick={() => navigate('/shop')}
                className="px-6 py-3 border-2 border-black rounded-full text-black font-semibold hover:bg-gold hover:border-gold hover:text-white transition-all duration-300"
              >
                Continue Shopping
              </button>
              <button
                onClick={() => navigate('/profile')}
                className="px-6 py-3 border-2 border-black rounded-full text-black font-semibold hover:bg-gold hover:border-gold hover:text-white transition-all duration-300"
              >
                View Orders
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-gray-50">
      <div className="container mx-auto px-4 pt-32 pb-12">
        <div className="max-w-3xl mx-auto">
          <div className="bg-white rounded-2xl shadow-lg p-8 md:p-12">
            <div className="text-center mb-8">
              <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6">
                <CheckCircle className="w-12 h-12 text-green-500" />
              </div>
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-3">
                Payment Successful!
              </h1>
              <p className="text-lg text-gray-600">
                Thank you for your order
              </p>
            </div>

            <div className="bg-gradient-to-r from-[#C5A13E]/10 to-[#C5A13E]/5 rounded-xl p-6 mb-8">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
                  Order ID
                </span>
                <button
                  onClick={handleCopyOrderId}
                  className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white rounded-lg hover:bg-gray-50 transition-all duration-200 border border-gray-200"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 text-green-500" />
                      <span className="text-green-500">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      Copy
                    </>
                  )}
                </button>
              </div>
              <p className="text-2xl md:text-3xl font-bold text-gray-900">
                {order.order_number}
              </p>
            </div>

            <div className="bg-blue-50 border-l-4 border-blue-400 p-6 mb-8 rounded-r-lg">
              <p className="text-gray-700 leading-relaxed">
                Your payment has been processed successfully. The Cardinal Premiums team will contact you through WhatsApp/email regarding how and when you will receive your order. Use the link below to send your order ID to our team on WhatsApp.
              </p>
            </div>

            <div className="space-y-4 mb-8">
              <a
                href={getWhatsAppLink()}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-3 w-full py-4 px-6 bg-[#25D366] text-white font-semibold rounded-full hover:bg-[#20BA5A] transition-all duration-300 shadow-md hover:shadow-lg"
              >
                <MessageCircle className="w-5 h-5" />
                Contact Us on WhatsApp
              </a>

              <div className="grid md:grid-cols-2 gap-4">
                <button
                  onClick={() => navigate('/profile')}
                  className="flex items-center justify-center gap-2 py-3 px-6 border-2 border-black rounded-full text-black font-semibold hover:bg-gold hover:border-gold hover:text-white transition-all duration-300"
                >
                  <User className="w-5 h-5" />
                  View Order Details
                </button>
                <button
                  onClick={() => navigate('/shop')}
                  className="flex items-center justify-center gap-2 py-3 px-6 border-2 border-black rounded-full text-black font-semibold hover:bg-gold hover:border-gold hover:text-white transition-all duration-300"
                >
                  <ShoppingBag className="w-5 h-5" />
                  Continue Shopping
                </button>
              </div>
            </div>

            <div className="border-t border-gray-200 pt-6">
              <h3 className="text-sm font-semibold text-gray-700 mb-3">What happens next?</h3>
              <ul className="space-y-2 text-sm text-gray-600">
                <li className="flex items-start">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#C5A13E] mt-2 mr-3 flex-shrink-0"></span>
                  <span>You will receive a confirmation email shortly</span>
                </li>
                <li className="flex items-start">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#C5A13E] mt-2 mr-3 flex-shrink-0"></span>
                  <span>Our team will contact you to confirm delivery details</span>
                </li>
                <li className="flex items-start">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#C5A13E] mt-2 mr-3 flex-shrink-0"></span>
                  <span>Track your order status in your profile</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="text-center mt-8">
            <p className="text-sm text-gray-500">
              Need help?{' '}
              <button
                onClick={() => navigate('/contact')}
                className="text-[#C5A13E] hover:text-[#B39135] font-semibold"
              >
                Contact our support team
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
