import { useAuth } from '../contexts/AuthContext';
import { Link } from 'react-router-dom';

const Dashboard = () => {
  const { user } = useAuth();

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h1 className="text-3xl font-bold mb-4">Dashboard</h1>
        
        <div className="bg-blue-50 border-l-4 border-blue-600 p-4 mb-6">
          <p className="text-lg">
            Welcome back, <span className="font-bold">{user?.name}</span>!
          </p>
          <p className="text-gray-600">Email: {user?.email}</p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-gray-50 p-6 rounded-lg">
            <h2 className="text-xl font-bold mb-4">Quick Actions</h2>
            <div className="space-y-3">
              <Link
                to="/posts"
                className="block w-full text-center btn-primary"
              >
                View All Posts
              </Link>
              <Link
                to="/posts/new"
                className="block w-full text-center btn-secondary"
              >
                Create New Post
              </Link>
            </div>
          </div>

          <div className="bg-gray-50 p-6 rounded-lg">
            <h2 className="text-xl font-bold mb-4">Getting Started</h2>
            <p className="text-gray-600 mb-3">
              Welcome to the MERN CRUD application! Here's what you can do:
            </p>
            <ul className="list-disc list-inside text-gray-600 space-y-1">
              <li>Create blog posts</li>
              <li>View all your posts</li>
              <li>Edit existing posts</li>
              <li>Delete posts you don't need</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;