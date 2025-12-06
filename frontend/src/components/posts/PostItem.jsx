import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { usePosts } from '../../context/PostContext';
import { useAuth } from '../../context/AuthContext';

const PostItem = ({ post }) => {
  const { deletePost } = usePosts();
  const { user } = useAuth();
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this post?')) {
      setDeleting(true);
      try {
        await deletePost(post._id);
      } catch (error) {
        console.error('Failed to delete post:', error);
      } finally {
        setDeleting(false);
      }
    }
  };

  const isOwner = user && (user.id === post.user?._id || user.role === 'admin');

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden">
      {post.image && post.image.url && (
        <img
          src={post.image.url}
          alt={post.title}
          className="w-full h-48 object-cover"
        />
      )}
      
      <div className="p-6">
        <h2 className="text-xl font-bold mb-2">{post.title}</h2>
        
        <p className="text-gray-600 mb-4 line-clamp-3">{post.content}</p>
        
        <div className="flex justify-between items-center">
          <div className="text-sm text-gray-500">
            <span>By {post.user?.name}</span>
            <span className="mx-2">•</span>
            <span>{new Date(post.createdAt).toLocaleDateString()}</span>
          </div>
          
          {isOwner && (
            <div className="flex space-x-2">
              <Link
                to={`/edit-post/${post._id}`}
                className="text-blue-600 hover:text-blue-800 px-3 py-1 rounded text-sm font-medium"
              >
                Edit
              </Link>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="text-red-600 hover:text-red-800 px-3 py-1 rounded text-sm font-medium disabled:opacity-50"
              >
                {deleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PostItem;