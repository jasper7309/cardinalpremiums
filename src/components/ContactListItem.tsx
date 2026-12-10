import { useState } from 'react';
import { Mail, Phone, Calendar, Clock, Trash2, CheckCircle, XCircle, MessageSquare } from 'lucide-react';
import { ContactSubmission, getInquiryTypeLabel, getStatusLabel, getStatusColor } from '../services/contact';

interface ContactListItemProps {
  submission: ContactSubmission;
  onUpdateStatus: (id: string, status: ContactSubmission['status'], notes?: string) => void;
  onDelete: (id: string) => void;
  deleteConfirm: string | null;
}

export default function ContactListItem({
  submission,
  onUpdateStatus,
  onDelete,
  deleteConfirm
}: ContactListItemProps) {
  const [showNotes, setShowNotes] = useState(false);
  const [notes, setNotes] = useState(submission.admin_notes || '');
  const [isUpdating, setIsUpdating] = useState(false);

  const handleStatusChange = async (newStatus: ContactSubmission['status']) => {
    setIsUpdating(true);
    await onUpdateStatus(submission.id, newStatus, notes);
    setIsUpdating(false);
  };

  const handleSaveNotes = async () => {
    setIsUpdating(true);
    await onUpdateStatus(submission.id, submission.status, notes);
    setShowNotes(false);
    setIsUpdating(false);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow border border-gray-200 overflow-hidden">
      <div className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <h3 className="text-lg font-bold text-gray-900">{submission.full_name}</h3>
              <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(submission.status)}`}>
                {getStatusLabel(submission.status)}
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-800">
                {getInquiryTypeLabel(submission.inquiry_type)}
              </span>
            </div>

            <div className="flex flex-wrap gap-4 text-sm text-gray-600 mb-3">
              <div className="flex items-center gap-1">
                <Mail className="w-4 h-4" />
                <a href={`mailto:${submission.email}`} className="hover:text-gold transition-colors">
                  {submission.email}
                </a>
              </div>
              {submission.phone && (
                <div className="flex items-center gap-1">
                  <Phone className="w-4 h-4" />
                  <a href={`tel:${submission.phone}`} className="hover:text-gold transition-colors">
                    {submission.phone}
                  </a>
                </div>
              )}
              <div className="flex items-center gap-1">
                <Calendar className="w-4 h-4" />
                {formatDate(submission.created_at)}
              </div>
              <div className="flex items-center gap-1">
                <Clock className="w-4 h-4" />
                {formatTime(submission.created_at)}
              </div>
            </div>

            <div className="bg-gray-50 rounded-lg p-4 mb-4">
              <p className="text-sm text-gray-700 whitespace-pre-wrap">{submission.message}</p>
            </div>

            {submission.admin_notes && !showNotes && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-3">
                <p className="text-xs font-semibold text-blue-900 mb-1">Admin Notes:</p>
                <p className="text-sm text-blue-800">{submission.admin_notes}</p>
              </div>
            )}

            {showNotes && (
              <div className="mb-4">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Admin Notes (Internal Only)
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold focus:border-transparent outline-none text-sm"
                  placeholder="Add internal notes about this inquiry..."
                />
                <div className="flex gap-2 mt-2">
                  <button
                    onClick={handleSaveNotes}
                    disabled={isUpdating}
                    className="px-4 py-2 bg-gold text-white rounded-lg text-sm font-semibold hover:bg-opacity-90 transition-colors disabled:opacity-50"
                  >
                    {isUpdating ? 'Saving...' : 'Save Notes'}
                  </button>
                  <button
                    onClick={() => {
                      setShowNotes(false);
                      setNotes(submission.admin_notes || '');
                    }}
                    className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg text-sm font-semibold hover:bg-gray-300 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => handleStatusChange('read')}
            disabled={isUpdating || submission.status === 'read'}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
              submission.status === 'read'
                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                : 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200'
            }`}
          >
            <CheckCircle className="w-4 h-4" />
            Mark as Read
          </button>

          <button
            onClick={() => handleStatusChange('responded')}
            disabled={isUpdating || submission.status === 'responded'}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
              submission.status === 'responded'
                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                : 'bg-green-100 text-green-800 hover:bg-green-200'
            }`}
          >
            <CheckCircle className="w-4 h-4" />
            Mark as Responded
          </button>

          <button
            onClick={() => handleStatusChange('closed')}
            disabled={isUpdating || submission.status === 'closed'}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
              submission.status === 'closed'
                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
            }`}
          >
            <XCircle className="w-4 h-4" />
            Close
          </button>

          <button
            onClick={() => setShowNotes(!showNotes)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-100 text-blue-800 rounded-lg text-sm font-semibold hover:bg-blue-200 transition-colors"
          >
            <MessageSquare className="w-4 h-4" />
            {showNotes ? 'Hide Notes' : 'Add Notes'}
          </button>

          <button
            onClick={() => onDelete(submission.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-colors ml-auto ${
              deleteConfirm === submission.id
                ? 'bg-red-600 text-white hover:bg-red-700'
                : 'bg-red-50 text-red-600 hover:bg-red-100'
            }`}
          >
            <Trash2 className="w-4 h-4" />
            {deleteConfirm === submission.id ? 'Confirm Delete' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  );
}
