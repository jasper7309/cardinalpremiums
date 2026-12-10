import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle, Copy, Check, MessageCircle, ShoppingBag, User, X } from 'lucide-react';
import { OrderWithItems } from '../types/order';

interface PaymentSuccessModalProps {
  order: OrderWithItems;
  onClose: () => void;
}

export default function PaymentSuccessModal({ order, onClose }: PaymentSuccessModalProps) {
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);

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

  const handleViewOrder = () => {
    onClose();
    navigate('/profile');
  };

  const handleContinueShopping = () => {
    onClose();
    navigate('/shop');
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 animate-fadeIn">
      <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto animate-slideUp">
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center rounded-t-2xl">
          <h2 className="text-xl font-bold text-gray-900">Payment Successful</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <div className="p-6 md:p-8">
          <div className="text-center mb-8">
            <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6 animate-scaleIn">
              <CheckCircle className="w-12 h-12 text-green-500" />
            </div>
            <h3 className="text-2xl md:text-3xl font-bold text-gray-900 mb-3">
              Payment Successful!
            </h3>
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
                onClick={handleViewOrder}
                className="flex items-center justify-center gap-2 py-3 px-6 border-2 border-black rounded-full text-black font-semibold hover:bg-[#C5A13E] hover:border-[#C5A13E] hover:text-white transition-all duration-300"
              >
                <User className="w-5 h-5" />
                View Order Details
              </button>
              <button
                onClick={handleContinueShopping}
                className="flex items-center justify-center gap-2 py-3 px-6 border-2 border-black rounded-full text-black font-semibold hover:bg-[#C5A13E] hover:border-[#C5A13E] hover:text-white transition-all duration-300"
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
      </div>
    </div>
  );
}
