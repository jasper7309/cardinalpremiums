import { Mail } from 'lucide-react';
import { useState, FormEvent } from 'react';

export default function Newsletter() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();

    if (!email || !email.includes('@')) {
      setStatus('error');
      return;
    }

    setStatus('success');
    setEmail('');

    setTimeout(() => {
      setStatus('idle');
    }, 3000);
  };

  return (
    <section className="py-20 bg-white">
      <div className="container mx-auto px-4">
        <div className="max-w-2xl mx-auto text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-900 text-white rounded-full mb-6">
            <Mail className="w-8 h-8" />
          </div>

          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">
            Join Our Comfort Circle
          </h2>

          <p className="text-base text-gray-600 mb-8">
            Be the first to know about new collections, exclusive offers, and comfort tips.
          </p>

          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              className="flex-1 px-6 py-4 border-2 border-gray-300 focus:border-gray-900 focus:outline-none transition-colors duration-200"
              required
            />
            <button
              type="submit"
              className="px-8 py-3 border-2 border-black rounded-full bg-white text-black font-semibold hover:bg-gold hover:border-gold hover:text-white transition-all duration-300 whitespace-nowrap"
            >
              Subscribe
            </button>
          </form>

          {status === 'success' && (
            <p className="mt-4 text-green-600 font-medium">
              Thank you for subscribing!
            </p>
          )}

          {status === 'error' && (
            <p className="mt-4 text-red-600 font-medium">
              Please enter a valid email address.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
