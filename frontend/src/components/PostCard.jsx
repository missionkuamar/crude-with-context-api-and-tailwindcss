import { Link } from 'react-router-dom';

const PostCard = ({ post, onDelete }) => {
  return (
    <div className="bg-white rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition-shadow">
      <div className="p-6">
        <h3 className="text-xl font-bold mb-2 text-gray-800">{post.title}</h3>
        <p className="text-gray-600 mb-4">
          {post.content.length > 150
            ? `${post.content.substring(0, 150)}...`
            : post.content}
        </p>
        <div className="text-sm text-gray-500 mb-4">
          Created: {new Date(post.createdAt).toLocaleDateString()}
        </div>
        <div className="flex space-x-2">
          <Link
            to={`/posts/${post._id}/edit`}
            className="flex-1 text-center bg-yellow-500 text-white px-3 py-2 rounded hover:bg-yellow-600 transition"
          >
            Edit
          </Link>
          <button
            onClick={() => onDelete(post._id)}
            className="flex-1 bg-red-500 text-white px-3 py-2 rounded hover:bg-red-600 transition"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
};

export default PostCard;