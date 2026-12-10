import { useState, useEffect } from 'react';
import { LogOut, Plus, Package, AlertCircle, Search, FileText, MessageCircle, MailOpen, ImageIcon, ShoppingCart, Phone, Mail as MailIcon, MapPin, Copy, Check } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import ProductUploadForm from '../components/ProductUploadForm';
import ProductListItem from '../components/ProductListItem';
import BlogUploadForm from '../components/BlogUploadForm';
import BlogListItem from '../components/BlogListItem';
import CommentListItem from '../components/CommentListItem';
import ContactListItem from '../components/ContactListItem';
import GalleryImageUploadForm from '../components/GalleryImageUploadForm';
import GalleryImageListItem from '../components/GalleryImageListItem';
import { Product } from '../types/product';
import { BlogPost } from '../lib/supabase';
import { GalleryImage } from '../types/gallery';
import {
  getAllProductsForAdmin,
  createProduct,
  updateProduct,
  deleteProduct,
  toggleProductStock,
} from '../services/products';
import {
  getAllBlogPostsForAdmin,
  deleteBlogPost,
  toggleBlogPostPublished,
} from '../services/blog';
import {
  getAllComments,
  deleteComment,
  toggleCommentApproval,
  BlogComment,
} from '../services/comments';
import {
  getAllContactSubmissions,
  updateContactSubmissionStatus,
  deleteContactSubmission,
  ContactSubmission,
} from '../services/contact';
import {
  getAllGalleryImages,
  deleteGalleryImage,
  migrateProductsToGallery,
  MigrationResult,
} from '../services/gallery';
import { OrderWithItems } from '../types/order';
import { supabase } from '../lib/supabase';

type ActiveTab = 'products' | 'blog' | 'comments' | 'contacts' | 'gallery' | 'orders';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { signOut } = useAuth();
  const [activeTab, setActiveTab] = useState<ActiveTab>('products');
  const [products, setProducts] = useState<Product[]>([]);
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>([]);
  const [comments, setComments] = useState<BlogComment[]>([]);
  const [contacts, setContacts] = useState<ContactSubmission[]>([]);
  const [galleryImages, setGalleryImages] = useState<GalleryImage[]>([]);
  const [orders, setOrders] = useState<OrderWithItems[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [editingPost, setEditingPost] = useState<BlogPost | null>(null);
  const [editingGalleryImage, setEditingGalleryImage] = useState<GalleryImage | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [migrating, setMigrating] = useState(false);
  const [migrationResult, setMigrationResult] = useState<MigrationResult | null>(null);
  const [showMigrationConfirm, setShowMigrationConfirm] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  useEffect(() => {
    loadProducts();
    loadBlogPosts();
    loadComments();
    loadContacts();
    loadGalleryImages();
    loadOrders();
  }, []);

  const loadProducts = async () => {
    setLoading(true);
    setError('');
    try {
      const fetchedProducts = await getAllProductsForAdmin();
      setProducts(fetchedProducts);
    } catch (err) {
      setError('Failed to load products');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadBlogPosts = async () => {
    setError('');
    try {
      const fetchedPosts = await getAllBlogPostsForAdmin();
      setBlogPosts(fetchedPosts);
    } catch (err) {
      setError('Failed to load blog posts');
      console.error(err);
    }
  };

  const loadComments = async () => {
    setError('');
    try {
      const fetchedComments = await getAllComments();
      setComments(fetchedComments);
    } catch (err) {
      setError('Failed to load comments');
      console.error(err);
    }
  };

  const loadGalleryImages = async () => {
    setError('');
    try {
      const fetchedImages = await getAllGalleryImages();
      setGalleryImages(fetchedImages);
    } catch (err) {
      setError('Failed to load gallery images');
      console.error(err);
    }
  };

  const loadContacts = async () => {
    setError('');
    try {
      const fetchedContacts = await getAllContactSubmissions();
      setContacts(fetchedContacts);
    } catch (err) {
      setError('Failed to load contact submissions');
      console.error(err);
    }
  };

  const loadOrders = async () => {
    setError('');
    try {
      const { data: ordersData, error: ordersError } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false });

      if (ordersError) throw ordersError;

      const ordersWithItems: OrderWithItems[] = [];

      for (const order of ordersData || []) {
        const { data: items, error: itemsError } = await supabase
          .from('order_items')
          .select('*')
          .eq('order_id', order.id)
          .order('created_at', { ascending: true });

        if (!itemsError && items) {
          ordersWithItems.push({
            ...order,
            items: items
          });
        }
      }

      setOrders(ordersWithItems);
    } catch (err) {
      setError('Failed to load orders');
      console.error(err);
    }
  };

  const handleLogout = async () => {
    await signOut();
    navigate('/');
  };

  const handleFormSuccess = async () => {
    if (activeTab === 'products') {
      await loadProducts();
      setEditingProduct(null);
    } else if (activeTab === 'blog') {
      await loadBlogPosts();
      setEditingPost(null);
    } else if (activeTab === 'gallery') {
      await loadGalleryImages();
      setEditingGalleryImage(null);
    }
    setShowForm(false);
  };

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setShowForm(true);
  };

  const handleEditPost = (post: BlogPost) => {
    setEditingPost(post);
    setShowForm(true);
  };

  const handleEditGalleryImage = (image: GalleryImage) => {
    setEditingGalleryImage(image);
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (deleteConfirm !== id) {
      setDeleteConfirm(id);
      setTimeout(() => setDeleteConfirm(null), 3000);
      return;
    }

    try {
      await deleteProduct(id);
      await loadProducts();
      setDeleteConfirm(null);
    } catch (err) {
      setError('Failed to delete product');
      console.error(err);
    }
  };

  const handleDeletePost = async (id: string) => {
    if (deleteConfirm !== id) {
      setDeleteConfirm(id);
      setTimeout(() => setDeleteConfirm(null), 3000);
      return;
    }

    try {
      await deleteBlogPost(id);
      await loadBlogPosts();
      setDeleteConfirm(null);
    } catch (err) {
      setError('Failed to delete blog post');
      console.error(err);
    }
  };

  const handleToggleStock = async (id: string, inStock: boolean) => {
    try {
      await toggleProductStock(id, inStock);
      await loadProducts();
    } catch (err) {
      setError('Failed to update product stock status');
      console.error(err);
    }
  };

  const handleTogglePublished = async (id: string, published: boolean) => {
    try {
      await toggleBlogPostPublished(id, published);
      await loadBlogPosts();
    } catch (err) {
      setError('Failed to update blog post published status');
      console.error(err);
    }
  };

  const handleApproveComment = async (id: string) => {
    try {
      await toggleCommentApproval(id, true);
      await loadComments();
    } catch (err) {
      setError('Failed to approve comment');
      console.error(err);
    }
  };

  const handleRejectComment = async (id: string) => {
    try {
      await toggleCommentApproval(id, false);
      await loadComments();
    } catch (err) {
      setError('Failed to reject comment');
      console.error(err);
    }
  };

  const handleDeleteComment = async (id: string) => {
    if (deleteConfirm !== id) {
      setDeleteConfirm(id);
      setTimeout(() => setDeleteConfirm(null), 3000);
      return;
    }

    try {
      await deleteComment(id);
      await loadComments();
      setDeleteConfirm(null);
    } catch (err) {
      setError('Failed to delete comment');
      console.error(err);
    }
  };

  const handleDeleteGalleryImage = async (id: string) => {
    if (deleteConfirm !== id) {
      setDeleteConfirm(id);
      setTimeout(() => setDeleteConfirm(null), 3000);
      return;
    }

    try {
      await deleteGalleryImage(id);
      await loadGalleryImages();
      setDeleteConfirm(null);
    } catch (err) {
      setError('Failed to delete gallery image');
      console.error(err);
    }
  };

  const handleMigrateProducts = async () => {
    setMigrating(true);
    setError('');
    setMigrationResult(null);

    try {
      const result = await migrateProductsToGallery();
      setMigrationResult(result);

      if (result.success && result.migratedCount > 0) {
        await loadGalleryImages();
      }

      setTimeout(() => {
        setMigrationResult(null);
        setShowMigrationConfirm(false);
      }, 5000);
    } catch (err) {
      setError('Failed to migrate products to gallery');
      console.error(err);
    } finally {
      setMigrating(false);
    }
  };

  const handleCancelEdit = () => {
    setEditingProduct(null);
    setEditingPost(null);
    setEditingGalleryImage(null);
    setShowForm(false);
  };

  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    product.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredPosts = blogPosts.filter(post =>
    post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    post.excerpt.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredComments = comments.filter(comment =>
    comment.author_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    comment.comment_text.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (comment.blog_post_title?.toLowerCase() || '').includes(searchQuery.toLowerCase())
  );

  const filteredContacts = contacts.filter(contact =>
    contact.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    contact.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    contact.message.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredGalleryImages = galleryImages.filter(image =>
    image.hover_text.toLowerCase().includes(searchQuery.toLowerCase()) ||
    image.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const pendingCommentsCount = comments.filter(c => !c.approved).length;
  const newContactsCount = contacts.filter(c => c.status === 'new').length;

  const handleUpdateContactStatus = async (id: string, status: ContactSubmission['status'], notes?: string) => {
    try {
      await updateContactSubmissionStatus(id, status, notes);
      await loadContacts();
    } catch (err) {
      setError('Failed to update contact submission status');
      console.error(err);
    }
  };

  const handleDeleteContact = async (id: string) => {
    if (deleteConfirm !== id) {
      setDeleteConfirm(id);
      setTimeout(() => setDeleteConfirm(null), 3000);
      return;
    }

    try {
      await deleteContactSubmission(id);
      await loadContacts();
      setDeleteConfirm(null);
    } catch (err) {
      setError('Failed to delete contact submission');
      console.error(err);
    }
  };

  const handleCopyToClipboard = async (text: string, fieldId: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(fieldId);
      setTimeout(() => setCopiedField(null), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
              <p className="text-sm text-gray-600 mt-1">Manage your product catalog</p>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-6 py-2 border-2 border-black rounded-full bg-white text-black font-semibold hover:bg-gold hover:border-gold hover:text-white transition-all duration-300"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <div className="flex gap-4 border-b border-gray-200">
            <button
              onClick={() => {
                setActiveTab('products');
                setShowForm(false);
                setEditingProduct(null);
                setEditingPost(null);
                setSearchQuery('');
              }}
              className={`flex items-center gap-2 px-6 py-3 font-semibold transition-all border-b-2 ${
                activeTab === 'products'
                  ? 'border-[#C5A13E] text-[#C5A13E]'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              <Package className="w-5 h-5" />
              Products
            </button>
            <button
              onClick={() => {
                setActiveTab('blog');
                setShowForm(false);
                setEditingProduct(null);
                setEditingPost(null);
                setSearchQuery('');
              }}
              className={`flex items-center gap-2 px-6 py-3 font-semibold transition-all border-b-2 ${
                activeTab === 'blog'
                  ? 'border-[#C5A13E] text-[#C5A13E]'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              <FileText className="w-5 h-5" />
              Blog Posts
            </button>
            <button
              onClick={() => {
                setActiveTab('comments');
                setShowForm(false);
                setEditingProduct(null);
                setEditingPost(null);
                setSearchQuery('');
              }}
              className={`flex items-center gap-2 px-6 py-3 font-semibold transition-all border-b-2 relative ${
                activeTab === 'comments'
                  ? 'border-[#C5A13E] text-[#C5A13E]'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              <MessageCircle className="w-5 h-5" />
              Comments
              {pendingCommentsCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                  {pendingCommentsCount}
                </span>
              )}
            </button>
            <button
              onClick={() => {
                setActiveTab('contacts');
                setShowForm(false);
                setEditingProduct(null);
                setEditingPost(null);
                setSearchQuery('');
              }}
              className={`flex items-center gap-2 px-6 py-3 font-semibold transition-all border-b-2 relative ${
                activeTab === 'contacts'
                  ? 'border-[#C5A13E] text-[#C5A13E]'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              <MailOpen className="w-5 h-5" />
              Contact Submissions
              {newContactsCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                  {newContactsCount}
                </span>
              )}
            </button>
            <button
              onClick={() => {
                setActiveTab('gallery');
                setShowForm(false);
                setEditingProduct(null);
                setEditingPost(null);
                setEditingGalleryImage(null);
                setSearchQuery('');
              }}
              className={`flex items-center gap-2 px-6 py-3 font-semibold transition-all border-b-2 ${
                activeTab === 'gallery'
                  ? 'border-[#C5A13E] text-[#C5A13E]'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              <ImageIcon className="w-5 h-5" />
              Gallery
            </button>
            <button
              onClick={() => {
                setActiveTab('orders');
                setShowForm(false);
                setEditingProduct(null);
                setEditingPost(null);
                setSearchQuery('');
              }}
              className={`flex items-center gap-2 px-6 py-3 font-semibold transition-all border-b-2 ${
                activeTab === 'orders'
                  ? 'border-[#C5A13E] text-[#C5A13E]'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              <ShoppingCart className="w-5 h-5" />
              Orders
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-red-800">{error}</p>
          </div>
        )}

        <div className="mb-8">
          <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-[#C5A13E] bg-opacity-10 rounded-lg">
                  {activeTab === 'products' ? (
                    <Package className="w-6 h-6 text-[#C5A13E]" />
                  ) : activeTab === 'blog' ? (
                    <FileText className="w-6 h-6 text-[#C5A13E]" />
                  ) : activeTab === 'comments' ? (
                    <MessageCircle className="w-6 h-6 text-[#C5A13E]" />
                  ) : activeTab === 'gallery' ? (
                    <ImageIcon className="w-6 h-6 text-[#C5A13E]" />
                  ) : activeTab === 'orders' ? (
                    <ShoppingCart className="w-6 h-6 text-[#C5A13E]" />
                  ) : (
                    <MailOpen className="w-6 h-6 text-[#C5A13E]" />
                  )}
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900">
                    {activeTab === 'products'
                      ? 'Products'
                      : activeTab === 'blog'
                      ? 'Blog Posts'
                      : activeTab === 'comments'
                      ? 'Comments'
                      : activeTab === 'gallery'
                      ? 'Gallery'
                      : activeTab === 'orders'
                      ? 'Orders'
                      : 'Contact Submissions'}
                  </h2>
                  <p className="text-sm text-gray-600">
                    {activeTab === 'products'
                      ? `${products.length} total products`
                      : activeTab === 'blog'
                      ? `${blogPosts.length} total blog posts`
                      : activeTab === 'comments'
                      ? `${comments.length} total comments (${pendingCommentsCount} pending)`
                      : activeTab === 'gallery'
                      ? `${galleryImages.length} total gallery images`
                      : activeTab === 'orders'
                      ? `${orders.length} total orders`
                      : `${contacts.length} total submissions (${newContactsCount} new)`}
                  </p>
                </div>
              </div>

              {activeTab !== 'comments' && activeTab !== 'contacts' && activeTab !== 'orders' && (
                <button
                  onClick={() => {
                    setEditingProduct(null);
                    setEditingPost(null);
                    setEditingGalleryImage(null);
                    setShowForm(!showForm);
                  }}
                  className="flex items-center gap-2 px-6 py-2 border-2 border-black rounded-full bg-white text-black font-semibold hover:bg-gold hover:border-gold hover:text-white transition-all duration-300"
                >
                  <Plus className="w-5 h-5" />
                  {showForm
                    ? 'Cancel'
                    : activeTab === 'products'
                    ? 'Add Product'
                    : activeTab === 'gallery'
                    ? 'Add Gallery Image'
                    : 'Add Blog Post'}
                </button>
              )}
            </div>

            {!showForm && (
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search products..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#C5A13E] focus:border-transparent outline-none"
                />
              </div>
            )}
          </div>

          {showForm && activeTab === 'products' && (
            <ProductUploadForm
              onSuccess={handleFormSuccess}
              existingProduct={editingProduct ? {
                id: editingProduct.id,
                name: editingProduct.name,
                price: editingProduct.price,
                image_url: editingProduct.image_url,
                secondary_image_url: editingProduct.secondary_image_url,
                category: editingProduct.category,
                sizes: editingProduct.sizes,
                fabric: editingProduct.fabric,
                in_stock: editingProduct.in_stock ?? true,
              } : undefined}
              onCancel={handleCancelEdit}
            />
          )}

          {showForm && activeTab === 'blog' && (
            <BlogUploadForm
              onSuccess={handleFormSuccess}
              existingPost={editingPost || undefined}
              onCancel={handleCancelEdit}
            />
          )}

          {showForm && activeTab === 'gallery' && (
            <GalleryImageUploadForm
              onSuccess={handleFormSuccess}
              existingImage={editingGalleryImage || undefined}
              onCancel={handleCancelEdit}
            />
          )}
        </div>

        {!showForm && activeTab === 'products' && (
          <div>
            {loading ? (
              <div className="text-center py-20">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-[#C5A13E]"></div>
                <p className="text-gray-500 text-lg mt-4">Loading products...</p>
              </div>
            ) : filteredProducts.length > 0 ? (
              <div className="space-y-4">
                {filteredProducts.map(product => (
                  <ProductListItem
                    key={product.id}
                    product={product}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                    onToggleStock={handleToggleStock}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-20 bg-white rounded-xl shadow-sm">
                <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 text-lg">
                  {searchQuery ? 'No products found matching your search.' : 'No products yet. Add your first product to get started!'}
                </p>
              </div>
            )}
          </div>
        )}

        {!showForm && activeTab === 'blog' && (
          <div>
            {loading ? (
              <div className="text-center py-20">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-[#C5A13E]"></div>
                <p className="text-gray-500 text-lg mt-4">Loading blog posts...</p>
              </div>
            ) : filteredPosts.length > 0 ? (
              <div className="space-y-4">
                {filteredPosts.map(post => (
                  <BlogListItem
                    key={post.id}
                    post={post}
                    onEdit={handleEditPost}
                    onDelete={handleDeletePost}
                    onTogglePublished={handleTogglePublished}
                    deleteConfirm={deleteConfirm}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-20 bg-white rounded-xl shadow-sm">
                <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 text-lg">
                  {searchQuery ? 'No blog posts found matching your search.' : 'No blog posts yet. Add your first blog post to get started!'}
                </p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'comments' && (
          <div>
            {loading ? (
              <div className="text-center py-20">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-[#C5A13E]"></div>
                <p className="text-gray-500 text-lg mt-4">Loading comments...</p>
              </div>
            ) : filteredComments.length > 0 ? (
              <div className="space-y-4">
                {filteredComments.map(comment => (
                  <CommentListItem
                    key={comment.id}
                    comment={comment}
                    onApprove={handleApproveComment}
                    onReject={handleRejectComment}
                    onDelete={handleDeleteComment}
                    deleteConfirm={deleteConfirm}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-20 bg-white rounded-xl shadow-sm">
                <MessageCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 text-lg">
                  {searchQuery ? 'No comments found matching your search.' : 'No comments yet.'}
                </p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'contacts' && (
          <div>
            {loading ? (
              <div className="text-center py-20">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-[#C5A13E]"></div>
                <p className="text-gray-500 text-lg mt-4">Loading contact submissions...</p>
              </div>
            ) : filteredContacts.length > 0 ? (
              <div className="space-y-4">
                {filteredContacts.map(contact => (
                  <ContactListItem
                    key={contact.id}
                    submission={contact}
                    onUpdateStatus={handleUpdateContactStatus}
                    onDelete={handleDeleteContact}
                    deleteConfirm={deleteConfirm}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-20 bg-white rounded-xl shadow-sm">
                <MailOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 text-lg">
                  {searchQuery ? 'No contact submissions found matching your search.' : 'No contact submissions yet.'}
                </p>
              </div>
            )}
          </div>
        )}

        {!showForm && activeTab === 'gallery' && (
          <div>
            {migrationResult && (
              <div className={`mb-6 p-4 rounded-lg border ${
                migrationResult.success && migrationResult.migratedCount > 0
                  ? 'bg-green-50 border-green-200'
                  : migrationResult.errors.length > 0
                  ? 'bg-yellow-50 border-yellow-200'
                  : 'bg-blue-50 border-blue-200'
              }`}>
                <div className="flex items-start gap-3">
                  <AlertCircle className={`w-5 h-5 flex-shrink-0 mt-0.5 ${
                    migrationResult.success && migrationResult.migratedCount > 0
                      ? 'text-green-600'
                      : migrationResult.errors.length > 0
                      ? 'text-yellow-600'
                      : 'text-blue-600'
                  }`} />
                  <div>
                    <p className={`text-sm font-semibold ${
                      migrationResult.success && migrationResult.migratedCount > 0
                        ? 'text-green-800'
                        : migrationResult.errors.length > 0
                        ? 'text-yellow-800'
                        : 'text-blue-800'
                    }`}>
                      {migrationResult.success && migrationResult.migratedCount > 0
                        ? `Successfully migrated ${migrationResult.migratedCount} images to gallery!`
                        : migrationResult.errors.length > 0
                        ? 'Migration completed with warnings'
                        : 'Migration status'}
                    </p>
                    {migrationResult.skippedCount > 0 && (
                      <p className="text-sm text-gray-600 mt-1">
                        Skipped {migrationResult.skippedCount} images (already exist in gallery)
                      </p>
                    )}
                    {migrationResult.errors.length > 0 && (
                      <p className="text-sm text-gray-600 mt-1">
                        {migrationResult.errors.join(', ')}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {galleryImages.length === 0 && !loading && (
              <div className="mb-6 bg-blue-50 border border-blue-200 rounded-lg p-6">
                <div className="flex items-start gap-4">
                  <AlertCircle className="w-6 h-6 text-blue-600 flex-shrink-0 mt-1" />
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-blue-900 mb-2">
                      Migrate Product Images to Gallery
                    </h3>
                    <p className="text-sm text-blue-800 mb-4">
                      You don't have any gallery images yet. Would you like to migrate your existing product images to the gallery? This will create gallery entries for all products, which you can then edit individually.
                    </p>
                    {!showMigrationConfirm ? (
                      <button
                        onClick={() => setShowMigrationConfirm(true)}
                        className="px-6 py-2 border-2 border-blue-600 rounded-full bg-white text-blue-600 font-semibold hover:bg-blue-600 hover:text-white transition-all duration-300"
                      >
                        Migrate Product Images
                      </button>
                    ) : (
                      <div className="flex gap-3">
                        <button
                          onClick={handleMigrateProducts}
                          disabled={migrating}
                          className="flex items-center gap-2 px-6 py-2 border-2 border-green-600 rounded-full bg-green-600 text-white font-semibold hover:bg-green-700 hover:border-green-700 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {migrating ? (
                            <>
                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                              Migrating...
                            </>
                          ) : (
                            'Confirm Migration'
                          )}
                        </button>
                        <button
                          onClick={() => setShowMigrationConfirm(false)}
                          disabled={migrating}
                          className="px-6 py-2 border-2 border-gray-300 rounded-full bg-white text-gray-700 font-semibold hover:border-gray-400 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          Cancel
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {loading ? (
              <div className="text-center py-20">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-[#C5A13E]"></div>
                <p className="text-gray-500 text-lg mt-4">Loading gallery images...</p>
              </div>
            ) : filteredGalleryImages.length > 0 ? (
              <div className="space-y-4">
                {filteredGalleryImages.map(image => (
                  <GalleryImageListItem
                    key={image.id}
                    image={image}
                    onEdit={handleEditGalleryImage}
                    onDelete={handleDeleteGalleryImage}
                    deleteConfirm={deleteConfirm}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-20 bg-white rounded-xl shadow-sm">
                <ImageIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 text-lg">
                  {searchQuery ? 'No gallery images found matching your search.' : 'No gallery images yet. Add your first gallery image to get started!'}
                </p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'orders' && (
          <div>
            {loading ? (
              <div className="text-center py-20">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-[#C5A13E]"></div>
                <p className="text-gray-500 text-lg mt-4">Loading orders...</p>
              </div>
            ) : orders.length > 0 ? (
              <div className="space-y-4">
                {orders.map((order) => (
                  <div
                    key={order.id}
                    className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <p className="text-base font-bold text-gray-900">{order.order_number}</p>
                        <p className="text-sm text-gray-500 mt-1">
                          {new Date(order.created_at).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </p>
                        {order.payment_reference && (
                          <p className="text-xs text-gray-500 mt-1">
                            Payment Ref: {order.payment_reference}
                          </p>
                        )}
                      </div>
                      <div className="flex flex-col gap-2 items-end">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            order.status === 'pending'
                              ? 'bg-yellow-100 text-yellow-800'
                              : order.status === 'processing'
                              ? 'bg-blue-100 text-blue-800'
                              : order.status === 'shipped'
                              ? 'bg-purple-100 text-purple-800'
                              : order.status === 'delivered'
                              ? 'bg-green-100 text-green-800'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                        </span>
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            order.payment_status === 'success'
                              ? 'bg-green-100 text-green-800'
                              : order.payment_status === 'pending'
                              ? 'bg-yellow-100 text-yellow-800'
                              : order.payment_status === 'failed'
                              ? 'bg-red-100 text-red-800'
                              : 'bg-gray-100 text-gray-800'
                          }`}
                        >
                          Payment: {order.payment_status.charAt(0).toUpperCase() + order.payment_status.slice(1)}
                        </span>
                      </div>
                    </div>

                    {order.customer_full_name && (
                      <div className="mb-4 pb-4 border-b border-gray-200">
                        <div className="flex items-center gap-2 mb-3">
                          <div className="p-2 bg-[#C5A13E] bg-opacity-10 rounded-lg">
                            <Phone className="w-4 h-4 text-[#C5A13E]" />
                          </div>
                          <h4 className="text-sm font-semibold text-gray-900">Customer Information</h4>
                        </div>
                        <div className="space-y-2 ml-10">
                          <div className="flex items-center justify-between">
                            <p className="text-sm text-gray-900 font-medium">{order.customer_full_name}</p>
                            <button
                              onClick={() => handleCopyToClipboard(order.customer_full_name || '', `name-${order.id}`)}
                              className="p-1 text-gray-400 hover:text-[#C5A13E] transition-colors"
                              title="Copy name"
                            >
                              {copiedField === `name-${order.id}` ? (
                                <Check className="w-4 h-4 text-green-600" />
                              ) : (
                                <Copy className="w-4 h-4" />
                              )}
                            </button>
                          </div>
                          {order.customer_email && (
                            <div className="flex items-center justify-between">
                              <a
                                href={`mailto:${order.customer_email}`}
                                className="text-sm text-[#C5A13E] hover:underline flex items-center gap-1"
                              >
                                <MailIcon className="w-3 h-3" />
                                {order.customer_email}
                              </a>
                              <button
                                onClick={() => handleCopyToClipboard(order.customer_email || '', `email-${order.id}`)}
                                className="p-1 text-gray-400 hover:text-[#C5A13E] transition-colors"
                                title="Copy email"
                              >
                                {copiedField === `email-${order.id}` ? (
                                  <Check className="w-4 h-4 text-green-600" />
                                ) : (
                                  <Copy className="w-4 h-4" />
                                )}
                              </button>
                            </div>
                          )}
                          {order.customer_phone && (
                            <div className="flex items-center justify-between">
                              <a
                                href={`tel:${order.customer_phone}`}
                                className="text-sm text-[#C5A13E] hover:underline flex items-center gap-1"
                              >
                                <Phone className="w-3 h-3" />
                                {order.customer_phone}
                              </a>
                              <button
                                onClick={() => handleCopyToClipboard(order.customer_phone || '', `phone-${order.id}`)}
                                className="p-1 text-gray-400 hover:text-[#C5A13E] transition-colors"
                                title="Copy phone"
                              >
                                {copiedField === `phone-${order.id}` ? (
                                  <Check className="w-4 h-4 text-green-600" />
                                ) : (
                                  <Copy className="w-4 h-4" />
                                )}
                              </button>
                            </div>
                          )}
                          {order.customer_alternative_phone && (
                            <div className="flex items-center justify-between">
                              <a
                                href={`tel:${order.customer_alternative_phone}`}
                                className="text-sm text-gray-600 hover:text-[#C5A13E] flex items-center gap-1"
                              >
                                <Phone className="w-3 h-3" />
                                {order.customer_alternative_phone} (Alt)
                              </a>
                              <button
                                onClick={() => handleCopyToClipboard(order.customer_alternative_phone || '', `alt-phone-${order.id}`)}
                                className="p-1 text-gray-400 hover:text-[#C5A13E] transition-colors"
                                title="Copy alternative phone"
                              >
                                {copiedField === `alt-phone-${order.id}` ? (
                                  <Check className="w-4 h-4 text-green-600" />
                                ) : (
                                  <Copy className="w-4 h-4" />
                                )}
                              </button>
                            </div>
                          )}
                          {order.shipping_street_address && (
                            <div className="mt-3">
                              <div className="flex items-start gap-1">
                                <MapPin className="w-3 h-3 text-gray-600 mt-0.5 flex-shrink-0" />
                                <div className="flex-1">
                                  <p className="text-sm text-gray-700">
                                    {order.shipping_street_address}
                                  </p>
                                  <p className="text-sm text-gray-700">
                                    {order.shipping_city}, {order.shipping_state} {order.shipping_postal_code}
                                  </p>
                                  <p className="text-sm text-gray-700">{order.shipping_country}</p>
                                </div>
                              </div>
                            </div>
                          )}
                          {order.special_instructions && (
                            <div className="mt-2 p-2 bg-yellow-50 border border-yellow-200 rounded">
                              <p className="text-xs font-semibold text-yellow-800 mb-1">Special Instructions:</p>
                              <p className="text-xs text-yellow-700">{order.special_instructions}</p>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    <div className="space-y-3 mb-4">
                      {order.items.map((item) => (
                        <div key={item.id} className="flex gap-4">
                          <div className="w-16 h-16 flex-shrink-0 bg-gray-100 rounded overflow-hidden">
                            <img
                              src={item.product_image_url}
                              alt={item.product_name}
                              className="w-full h-full object-contain"
                            />
                          </div>
                          <div className="flex-1">
                            <p className="text-sm font-semibold text-gray-900">{item.product_name}</p>
                            <p className="text-xs text-gray-600">Size: {item.size}</p>
                            <p className="text-xs text-gray-600">Quantity: {item.quantity}</p>
                            <p className="text-sm font-semibold text-gray-900 mt-1">{item.product_price}</p>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="border-t border-gray-200 pt-4">
                      <div className="flex justify-between items-center mb-2">
                        <p className="text-sm text-gray-600">Subtotal</p>
                        <p className="text-sm text-gray-900">
                          ₦{order.subtotal.toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </p>
                      </div>
                      <div className="flex justify-between items-center mb-2">
                        <p className="text-sm text-gray-600">Tax</p>
                        <p className="text-sm text-gray-900">
                          ₦{order.tax.toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </p>
                      </div>
                      <div className="flex justify-between items-center pt-2 border-t border-gray-200">
                        <p className="text-base font-bold text-gray-700">Total</p>
                        <p className="text-lg font-bold text-gray-900">
                          ₦{order.total.toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </p>
                      </div>
                      {order.paid_at && (
                        <div className="mt-2">
                          <p className="text-xs text-gray-500">
                            Paid: {new Date(order.paid_at).toLocaleDateString('en-US', {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-20 bg-white rounded-xl shadow-sm">
                <ShoppingCart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 text-lg">No orders yet</p>
              </div>
            )}
          </div>
        )}

        {deleteConfirm && (
          <div className="fixed bottom-4 right-4 bg-red-600 text-white px-6 py-3 rounded-lg shadow-lg">
            <p className="font-medium">Click delete again to confirm</p>
          </div>
        )}
      </div>
    </div>
  );
}
