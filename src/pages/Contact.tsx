import { useState } from 'react';
import { Mail, MapPin, Phone, CheckCircle, AlertCircle } from 'lucide-react';
import WhatsAppButton from '../components/WhatsAppButton';
import { submitContactForm, type ContactFormData } from '../services/contact';

export default function Contact() {
  const [formData, setFormData] = useState<ContactFormData>({
    full_name: '',
    email: '',
    phone: '',
    inquiry_type: 'product_inquiry',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitStatus('idle');
    setErrorMessage('');

    const result = await submitContactForm(formData);

    if (result.success) {
      setSubmitStatus('success');
      setFormData({
        full_name: '',
        email: '',
        phone: '',
        inquiry_type: 'product_inquiry',
        message: ''
      });
      setTimeout(() => setSubmitStatus('idle'), 5000);
    } else {
      setSubmitStatus('error');
      setErrorMessage(result.error || 'Failed to submit form. Please try again.');
    }

    setIsSubmitting(false);
  };

  const faqs = [
    {
      question: 'Do you deliver nationwide?',
      answer: 'Yes, we ship anywhere in Nigeria.'
    },
    {
      question: 'Do you offer bulk or wholesale pricing?',
      answer: 'Yes, contact us for distributor rates.'
    },
    {
      question: 'How long does delivery take?',
      answer: '1-3 business days depending on location.'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-gray-50">
      <div className="container mx-auto px-4 py-24 max-w-6xl">
        <div className="text-center mb-12">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Get In Touch With Us
          </h1>
          <p className="text-base text-gray-600 max-w-2xl mx-auto">
            Have a question about sizing, delivery, or bulk orders? We're always here to help.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-12 mb-16">
          <div className="space-y-8">
            <div>
              <h2 className="text-xl font-bold text-gray-900 mb-6">Send Us a Message</h2>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label htmlFor="full_name" className="block text-sm font-semibold text-gray-700 mb-2">
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    id="full_name"
                    name="full_name"
                    value={formData.full_name}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold focus:border-transparent transition-all outline-none"
                    placeholder="John Doe"
                  />
                </div>

                <div>
                  <label htmlFor="email" className="block text-sm font-semibold text-gray-700 mb-2">
                    Email Address <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold focus:border-transparent transition-all outline-none"
                    placeholder="john@example.com"
                  />
                </div>

                <div>
                  <label htmlFor="phone" className="block text-sm font-semibold text-gray-700 mb-2">
                    Phone Number <span className="text-gray-400 text-xs">(Optional)</span>
                  </label>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold focus:border-transparent transition-all outline-none"
                    placeholder="+234 800 000 0000"
                  />
                </div>

                <div>
                  <label htmlFor="inquiry_type" className="block text-sm font-semibold text-gray-700 mb-2">
                    What are you contacting us about? <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="inquiry_type"
                    name="inquiry_type"
                    value={formData.inquiry_type}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold focus:border-transparent transition-all outline-none bg-white"
                  >
                    <option value="product_inquiry">Product Inquiry</option>
                    <option value="order_issue">Order Issue</option>
                    <option value="wholesale">Wholesale / Bulk Order</option>
                    <option value="return_exchange">Return / Exchange</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="message" className="block text-sm font-semibold text-gray-700 mb-2">
                    Message <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    required
                    rows={5}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold focus:border-transparent transition-all outline-none resize-none"
                    placeholder="Tell us more about your inquiry..."
                  />
                </div>

                {submitStatus === 'success' && (
                  <div className="flex items-center gap-2 p-4 bg-green-50 border border-green-200 rounded-lg text-green-800">
                    <CheckCircle className="w-5 h-5 flex-shrink-0" />
                    <p className="text-sm font-medium">
                      Thank you! Your message has been sent successfully. We'll respond within 24 hours.
                    </p>
                  </div>
                )}

                {submitStatus === 'error' && (
                  <div className="flex items-center gap-2 p-4 bg-red-50 border border-red-200 rounded-lg text-red-800">
                    <AlertCircle className="w-5 h-5 flex-shrink-0" />
                    <p className="text-sm font-medium">{errorMessage}</p>
                  </div>
                )}

                <div className="flex flex-col items-start">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full md:w-auto px-8 py-3 bg-black text-white rounded-full font-semibold hover:bg-gold transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSubmitting ? 'Sending...' : 'Send Message'}
                  </button>
                  <p className="text-sm text-gray-500 mt-3">
                    We typically respond within 24 hours — often sooner.
                  </p>
                </div>
              </form>
            </div>
          </div>

          <div className="space-y-8">
            <div>
              <h2 className="text-xl font-bold text-gray-900 mb-6">Contact Information</h2>
              <div className="space-y-6">
                <div className="flex items-start gap-4 p-4 bg-white rounded-lg border border-gray-200 hover:border-gold transition-colors">
                  <Mail className="w-6 h-6 text-gold flex-shrink-0 mt-1" />
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-1">Email Us</h3>
                    <a href="mailto:cardinalohamsltd@gmail.com" className="text-gray-600 hover:text-gold transition-colors">
                      cardinalohamsltd@gmail.com
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-4 p-4 bg-white rounded-lg border border-gray-200 hover:border-gold transition-colors">
                  <Phone className="w-6 h-6 text-gold flex-shrink-0 mt-1" />
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-1">Call or WhatsApp</h3>
                    <a href="https://wa.me/2347047173723" className="text-gray-600 hover:text-gold transition-colors block">
                      +234 704 717 3723 (WhatsApp)
                    </a>
                    <a href="tel:+2347081248351" className="text-gray-600 hover:text-gold transition-colors block mt-1">
                      +234 708 124 8351 (Direct Calls)
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-4 p-4 bg-white rounded-lg border border-gray-200 hover:border-gold transition-colors">
                  <MapPin className="w-6 h-6 text-gold flex-shrink-0 mt-1" />
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-1">Our Locations</h3>
                    <p className="text-gray-600">
                      <span className="font-semibold">Main Branch:</span><br />
                      44 Docemu Street, Idumota, Lagos Island<br />
                      <span className="font-semibold mt-2 inline-block">Sub Branch:</span><br />
                      92 Nnamdi Azikiwe Street, Lagos Island
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-[#25D366]/10 to-[#25D366]/5 p-6 rounded-lg border border-[#25D366]/20">
              <h3 className="font-bold text-gray-900 mb-3 text-lg">Prefer Instant Messaging?</h3>
              <p className="text-gray-600 mb-4 text-sm">
                Get quick answers to your questions via WhatsApp. We're online and ready to help!
              </p>
              <WhatsAppButton variant="inline" className="w-full" />
            </div>

            <div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">Quick Answers</h3>
              <div className="space-y-4">
                {faqs.map((faq, index) => (
                  <div key={index} className="p-4 bg-white rounded-lg border border-gray-200">
                    <h4 className="font-semibold text-gray-900 mb-2 flex items-start">
                      <span className="text-gold mr-2">Q:</span>
                      {faq.question}
                    </h4>
                    <p className="text-gray-600 text-sm ml-6">
                      <span className="font-semibold text-gold">A:</span> {faq.answer}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="text-center py-8 border-t border-gray-200">
          <p className="text-gray-600 font-medium">
            Trusted by hundreds of men who care about comfort and quality.
          </p>
        </div>
      </div>

      <WhatsAppButton variant="floating" />
    </div>
  );
}
