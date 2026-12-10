import { useState, useEffect } from 'react';
import { Minus, Plus, Trash2, ShoppingBag, CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import AuthModal from '../components/AuthModal';
import CheckoutForm from '../components/CheckoutForm';
import PaymentSuccessModal from '../components/PaymentSuccessModal';
import { createOrder, getUserProfile, getOrderById } from '../services/orders';
import { initializePayment, verifyPayment, updateOrderPaymentStatus } from '../services/paystack';
import { clearCart } from '../services/cart';
import { CheckoutFormData } from '../types/order';
import { OrderWithItems } from '../types/order';

export default function Cart() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { items, itemCount, loading, updateQuantity, removeItem, refreshCart } = useCart();
  const { user } = useAuth();
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showCheckoutForm, setShowCheckoutForm] = useState(false);
  const [checkoutFormData, setCheckoutFormData] = useState<CheckoutFormData | null>(null);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [paymentMessage, setPaymentMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [successOrder, setSuccessOrder] = useState<OrderWithItems | null>(null);

  useEffect(() => {
    const handlePaymentReturn = async () => {
      const paymentStatus = searchParams.get('payment');
      const reference = searchParams.get('reference');
      const orderId = searchParams.get('order_id');

      if (paymentStatus === 'success' && reference && orderId) {
        setCheckoutLoading(true);

        try {
          const verified = await verifyPayment(reference);

          if (verified) {
            await updateOrderPaymentStatus(orderId, reference, 'success');
            await clearCart(user?.id || '');
            await refreshCart();

            const orderData = await getOrderById(orderId);
            if (orderData) {
              setSuccessOrder(orderData);
              setShowSuccessModal(true);
            }

            searchParams.delete('payment');
            searchParams.delete('reference');
            searchParams.delete('order_id');
            setSearchParams(searchParams, { replace: true });
          } else {
            await updateOrderPaymentStatus(orderId, reference, 'failed');
            setPaymentMessage({
              type: 'error',
              text: 'Payment verification failed. Please contact support.',
            });

            searchParams.delete('payment');
            searchParams.delete('reference');
            searchParams.delete('order_id');
            setSearchParams(searchParams, { replace: true });
          }
        } catch (error) {
          console.error('Payment verification error:', error);
          setPaymentMessage({
            type: 'error',
            text: 'Error verifying payment. Please contact support.',
          });

          searchParams.delete('payment');
          searchParams.delete('reference');
          searchParams.delete('order_id');
          setSearchParams(searchParams, { replace: true });
        } finally {
          setCheckoutLoading(false);
        }
      }
    };

    if (user) {
      handlePaymentReturn();
    }
  }, [searchParams, user, navigate, refreshCart, setSearchParams]);

  const handleQuantityChange = async (itemId: string, currentQuantity: number, change: number) => {
    const newQuantity = currentQuantity + change;
    if (newQuantity > 0) {
      await updateQuantity(itemId, newQuantity);
    }
  };

  const handleRemoveItem = async (itemId: string) => {
    if (window.confirm('Remove this item from your cart?')) {
      await removeItem(itemId);
    }
  };

  const handleCheckout = async () => {
    if (!user) {
      setShowAuthModal(true);
      return;
    }

    const profile = await getUserProfile(user.id);
    const initialFormData: Partial<CheckoutFormData> = {
      fullName: profile?.full_name || '',
      email: user.email || '',
      phone: profile?.phone || '',
      streetAddress: profile?.shipping_address || '',
      country: 'Nigeria',
    };

    setCheckoutFormData(initialFormData as CheckoutFormData);
    setShowCheckoutForm(true);
  };

  const handleCheckoutFormSubmit = async (formData: CheckoutFormData) => {
    if (!user) return;

    setCheckoutLoading(true);
    setPaymentMessage(null);

    try {
      const orderItems = items.map(item => ({
        product_id: item.product_id,
        product_name: item.product_name,
        product_price: item.product_price,
        product_image_url: item.product_image_url,
        size: item.size,
        quantity: item.quantity,
      }));

      const fullAddress = `${formData.streetAddress}, ${formData.city}, ${formData.state} ${formData.postalCode}, ${formData.country}`;

      const order = await createOrder({
        user_id: user.id,
        subtotal,
        tax,
        total,
        shipping_address: fullAddress,
        customer_full_name: formData.fullName,
        customer_email: formData.email,
        customer_phone: formData.phone,
        customer_alternative_phone: formData.alternativePhone || '',
        shipping_street_address: formData.streetAddress,
        shipping_city: formData.city,
        shipping_state: formData.state,
        shipping_postal_code: formData.postalCode,
        shipping_country: formData.country,
        special_instructions: formData.specialInstructions || '',
        items: orderItems,
      });

      if (!order) {
        throw new Error('Failed to create order');
      }

      const paymentData = await initializePayment({
        email: formData.email,
        amount: total,
        orderId: order.id,
        metadata: {
          order_number: order.order_number,
          user_id: user.id,
          customer_name: formData.fullName,
          customer_phone: formData.phone,
        },
      });

      window.location.href = paymentData.data.authorization_url;
    } catch (error) {
      console.error('Checkout error:', error);
      setPaymentMessage({
        type: 'error',
        text: error instanceof Error ? error.message : 'Failed to initiate payment. Please try again.',
      });
      setCheckoutLoading(false);
      setShowCheckoutForm(false);
    }
  };

  const calculateSubtotal = () => {
    return items.reduce((total, item) => {
      const price = parseFloat(item.product_price.replace(/[^0-9.]/g, ''));
      return total + (price * item.quantity);
    }, 0);
  };

  const subtotal = calculateSubtotal();
  const tax = subtotal * 0.075;
  const total = subtotal + tax;

  if (loading) {
    return (
      <div className="min-h-screen bg-white">
        <div className="container mx-auto px-4 pt-32 pb-12">
          <div className="text-center py-20">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-[#C5A13E]"></div>
            <p className="text-gray-500 text-base mt-4">Loading cart...</p>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-white">
        <div className="container mx-auto px-4 pt-32 pb-12">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">Shopping Cart</h1>
          <p className="text-sm text-gray-600 mb-12">Your cart is currently empty</p>

          <div className="flex flex-col items-center justify-center py-20">
            <ShoppingBag className="w-24 h-24 text-gray-300 mb-6" />
            <p className="text-lg text-gray-600 mb-8">Your cart is empty</p>
            <button
              onClick={() => {
                navigate('/shop');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="px-8 py-3 border-2 border-black rounded-full text-black font-semibold hover:bg-gold hover:border-gold hover:text-white transition-all duration-300"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="container mx-auto px-4 pt-32 pb-12">
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">Shopping Cart</h1>
        <p className="text-sm text-gray-600 mb-12">{itemCount} {itemCount === 1 ? 'item' : 'items'} in your cart</p>

        {paymentMessage && (
          <div
            className={`mb-6 p-4 rounded-lg flex items-center gap-3 ${
              paymentMessage.type === 'success'
                ? 'bg-green-50 text-green-800 border border-green-200'
                : 'bg-red-50 text-red-800 border border-red-200'
            }`}
          >
            {paymentMessage.type === 'success' ? (
              <CheckCircle className="w-6 h-6 flex-shrink-0" />
            ) : (
              <XCircle className="w-6 h-6 flex-shrink-0" />
            )}
            <p className="text-sm font-medium">{paymentMessage.text}</p>
          </div>
        )}

        {checkoutLoading && (
          <div className="mb-6 p-4 rounded-lg bg-blue-50 text-blue-800 border border-blue-200 flex items-center gap-3">
            <Loader2 className="w-6 h-6 animate-spin flex-shrink-0" />
            <p className="text-sm font-medium">Processing your payment...</p>
          </div>
        )}

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <div className="space-y-4">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow duration-300"
                >
                  <div className="flex gap-6">
                    <div className="w-32 h-32 flex-shrink-0 bg-gray-100 rounded-lg overflow-hidden">
                      <img
                        src={item.product_image_url}
                        alt={item.product_name}
                        className="w-full h-full object-contain"
                      />
                    </div>

                    <div className="flex-1">
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="text-base font-semibold text-gray-900">{item.product_name}</h3>
                        <button
                          onClick={() => handleRemoveItem(item.id)}
                          className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                          title="Remove item"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>

                      <p className="text-sm text-gray-600 mb-2">Size: {item.size}</p>
                      <p className="text-lg font-bold text-gray-900 mb-4">{item.product_price}</p>

                      <div className="flex items-center gap-3">
                        <span className="text-sm text-gray-600">Quantity:</span>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleQuantityChange(item.id, item.quantity, -1)}
                            className="w-8 h-8 flex items-center justify-center border-2 border-black rounded-full hover:bg-gold hover:border-gold hover:text-white transition-all duration-300"
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <span className="w-12 text-center font-semibold">{item.quantity}</span>
                          <button
                            onClick={() => handleQuantityChange(item.id, item.quantity, 1)}
                            className="w-8 h-8 flex items-center justify-center border-2 border-black rounded-full hover:bg-gold hover:border-gold hover:text-white transition-all duration-300"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={() => {
                navigate('/shop');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="mt-6 px-6 py-3 border-2 border-black rounded-full text-black font-semibold hover:bg-gold hover:border-gold hover:text-white transition-all duration-300"
            >
              Continue Shopping
            </button>
          </div>

          <div className="lg:col-span-1">
            <div className="bg-gray-50 rounded-lg p-6 sticky top-24">
              <h2 className="text-lg font-bold text-gray-900 mb-6">Order Summary</h2>

              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>
                  <span>₦{subtotal.toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Tax (7.5%)</span>
                  <span>₦{tax.toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                </div>
                <div className="border-t border-gray-300 pt-3">
                  <div className="flex justify-between text-lg font-bold text-gray-900">
                    <span>Total</span>
                    <span>₦{total.toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                  </div>
                </div>
              </div>

              <button
                onClick={handleCheckout}
                disabled={checkoutLoading}
                className="w-full py-4 px-6 border-2 border-black rounded-full bg-gold border-gold text-white font-semibold hover:bg-[#B39135] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {checkoutLoading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Processing...
                  </>
                ) : (
                  'Proceed to Checkout'
                )}
              </button>

              <div className="mt-6 pt-6 border-t border-gray-300">
                <h3 className="text-sm font-semibold text-gray-700 mb-3">Order Information</h3>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li>• Free shipping on orders over ₦50,000</li>
                  <li>• Secure payment processing</li>
                  <li>• 30-day return policy</li>
                  <li>• Premium quality guarantee</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>

      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        onSuccess={() => {
          setShowAuthModal(false);
        }}
        initialMode="signup"
      />

      {showCheckoutForm && checkoutFormData && (
        <CheckoutForm
          onSubmit={handleCheckoutFormSubmit}
          onCancel={() => setShowCheckoutForm(false)}
          initialData={checkoutFormData}
          loading={checkoutLoading}
        />
      )}

      {showSuccessModal && successOrder && (
        <PaymentSuccessModal
          order={successOrder}
          onClose={() => setShowSuccessModal(false)}
        />
      )}
    </div>
  );
}
