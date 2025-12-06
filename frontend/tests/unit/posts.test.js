import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { PostProvider } from '../../src/context/PostContext';
import { AuthProvider } from '../../src/context/AuthContext';
import PostList from '../../src/components/posts/PostList';
import PostForm from '../../src/components/posts/PostForm';
import { postService } from '../../src/services/postService';

// Mock the postService
jest.mock('../../src/services/postService');

describe('Post Components Unit Tests', () => {
  const mockGetPosts = jest.fn();
  const mockCreatePost = jest.fn();
  const mockUpdatePost = jest.fn();
  const mockDeletePost = jest.fn();

  beforeEach(() => {
    postService.getPosts.mockImplementation(mockGetPosts);
    postService.createPost.mockImplementation(mockCreatePost);
    postService.updatePost.mockImplementation(mockUpdatePost);
    postService.deletePost.mockImplementation(mockDeletePost);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('PostList Component', () => {
    it('should render loading state', () => {
      mockGetPosts.mockReturnValue(new Promise(() => {})); // Never resolves

      render(
        <BrowserRouter>
          <AuthProvider>
            <PostProvider>
              <PostList />
            </PostProvider>
          </AuthProvider>
        </BrowserRouter>
      );

      expect(screen.getByRole('status')).toBeInTheDocument(); // Loading spinner
    });

    it('should render posts', async () => {
      const mockPosts = {
        success: true,
        data: [
          {
            _id: '1',
            title: 'Test Post 1',
            content: 'Content 1',
            user: { name: 'User 1', email: 'user1@test.com' },
            createdAt: '2023-01-01T00:00:00.000Z'
          },
          {
            _id: '2',
            title: 'Test Post 2',
            content: 'Content 2',
            user: { name: 'User 2', email: 'user2@test.com' },
            createdAt: '2023-01-02T00:00:00.000Z'
          }
        ],
        total: 2,
        currentPage: 1,
        totalPages: 1
      };

      mockGetPosts.mockResolvedValue(mockPosts);

      render(
        <BrowserRouter>
          <AuthProvider>
            <PostProvider>
              <PostList />
            </PostProvider>
          </AuthProvider>
        </BrowserRouter>
      );

      await waitFor(() => {
        expect(screen.getByText('Test Post 1')).toBeInTheDocument();
        expect(screen.getByText('Test Post 2')).toBeInTheDocument();
      });
    });

    it('should render empty state', async () => {
      mockGetPosts.mockResolvedValue({
        success: true,
        data: [],
        total: 0,
        currentPage: 1,
        totalPages: 0
      });

      render(
        <BrowserRouter>
          <AuthProvider>
            <PostProvider>
              <PostList />
            </PostProvider>
          </AuthProvider>
        </BrowserRouter>
      );

      await waitFor(() => {
        expect(screen.getByText(/no posts found/i)).toBeInTheDocument();
      });
    });
  });

  describe('PostForm Component', () => {
    it('should render create post form', () => {
      render(
        <BrowserRouter>
          <AuthProvider>
            <PostProvider>
              <PostForm />
            </PostProvider>
          </AuthProvider>
        </BrowserRouter>
      );

      expect(screen.getByLabelText(/title/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/content/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/image/i)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /create post/i })).toBeInTheDocument();
    });

    it('should render edit post form', () => {
      const post = {
        _id: '1',
        title: 'Existing Post',
        content: 'Existing Content',
        user: { _id: 'user1' }
      };

      render(
        <BrowserRouter>
          <AuthProvider>
            <PostProvider>
              <PostForm post={post} isEdit={true} />
            </PostProvider>
          </AuthProvider>
        </BrowserRouter>
      );

      expect(screen.getByDisplayValue('Existing Post')).toBeInTheDocument();
      expect(screen.getByDisplayValue('Existing Content')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /update post/i })).toBeInTheDocument();
    });

    it('should validate required fields', async () => {
      render(
        <BrowserRouter>
          <AuthProvider>
            <PostProvider>
              <PostForm />
            </PostProvider>
          </AuthProvider>
        </BrowserRouter>
      );

      fireEvent.click(screen.getByRole('button', { name: /create post/i }));

      await waitFor(() => {
        expect(screen.getByText(/title is required/i)).toBeInTheDocument();
      });
    });

    it('should handle form submission', async () => {
      mockCreatePost.mockResolvedValue({
        success: true,
        data: { _id: '1', title: 'New Post', content: 'New Content' }
      });

      render(
        <BrowserRouter>
          <AuthProvider>
            <PostProvider>
              <PostForm />
            </PostProvider>
          </AuthProvider>
        </BrowserRouter>
      );

      fireEvent.change(screen.getByLabelText(/title/i), {
        target: { value: 'New Post' }
      });
      fireEvent.change(screen.getByLabelText(/content/i), {
        target: { value: 'New Content' }
      });

      fireEvent.click(screen.getByRole('button', { name: /create post/i }));

      await waitFor(() => {
        expect(mockCreatePost).toHaveBeenCalledWith({
          title: 'New Post',
          content: 'New Content',
          image: null
        });
      });
    });
  });
});