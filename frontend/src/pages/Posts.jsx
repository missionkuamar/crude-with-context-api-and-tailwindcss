import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { usePosts } from '../contexts/PostContext';
import PostCard from '../components/PostCard';
import Spinner from '../components/Spinner';

const Posts = () => {
  const { posts, loading, error, fetchPosts, deletePost } = usePosts();

  useEffect(() => {
    fetchPosts();
  }, []);

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this post?')) {
      try {
        await deletePost(id);
      } catch (err) {
        console.error('Delete failed:', err);
      }
    }
  };

  if (loading && posts.length === 0) {
    return <Spinner />;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">My Posts</h1>
        <Link to="/posts/new" className="btn-primary">
          Create New Post
        </Link>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      {posts.length === 0 && !loading ? (
        <div className="text-center py-12 bg-white rounded-lg shadow">
          <p className="text-gray-500 text-lg">No posts yet.</p>
          <p className="text-gray-400">Click "Create New Post" to get started!</p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <PostCard key={post._id} post={post} onDelete={handleDelete} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Posts;