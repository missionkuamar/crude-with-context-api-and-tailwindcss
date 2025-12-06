import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import App from '../../src/App';
import { authService } from '../../src/services/authService';
import { postService } from '../../src/services/postService';

// Mock all services
jest.mock('../../src/services/authService');
jest.mock('../../src/services/postService');

describe('App Integration Tests', () => {
  const mockLogin = jest.fn();
  const mockRegister = jest.fn();
  const mockGetPosts = jest.fn();
  const mockCreatePost = jest.fn();

  beforeEach(() => {
    // Setup mock implementations
    authService.login.mockImplementation(mockLogin);
    authService.register.mockImplementation(mockRegister);
    authService.getCurrentUser.mockReturnValue(null);
    
    postService.getPosts.mockImplementation(mockGetPosts);
    postService.createPost.mockImplementation(mockCreatePost);
  });

  afterEach(() => {
    jest.clearAllMocks();
    localStorage.clear();
  });

  describe('Authentication Flow', () => {
    it('should complete login flow and navigate to posts', async () => {
      // Mock successful login
      mockLogin.mockResolvedValue({
        success: true,
        token: 'test-token',
        user: {
          id: '1',
          name: 'Test User',
          email: 'test@test.com',
          role: 'user',
          isVerified: true
        }
      });

      // Mock posts data
      mockGetPosts.mockResolvedValue({
        success: true,
        data: [],
        total: 0,
        currentPage: 1,
        totalPages: 0
      });

      render(
        <BrowserRouter>
          <App />
        </BrowserRouter>
      );

      // Navigate to login
      fireEvent.click(screen.getByText(/login/i));

      // Fill login form
      fireEvent.change(screen.getByLabelText(/email address/i), {
        target: { value: 'test@test.com' }
      });
      fireEvent.change(screen.getByLabelText(/password/i), {
        target: { value: 'password123' }
      });

      // Submit form
      fireEvent.click(screen.getByRole('button', { name: /sign in/i }));

      // Wait for login to complete and redirect
      await waitFor(() => {
        expect(mockLogin).toHaveBeenCalledWith({
          email: 'test@test.com',
          password: 'password123'
        });
      });

      // Should now be on home page with posts
      await waitFor(() => {
        expect(screen.getByText(/all posts/i)).toBeInTheDocument();
      });
    });

    it('should complete registration flow', async () => {
      // Mock successful registration
      mockRegister.mockResolvedValue({
        success: true,
        token: 'test-token',
        user: {
          id: '1',
          name: 'New User',
          email: 'new@test.com',
          role: 'user',
          isVerified: false
        }
      });

      render(
        <BrowserRouter>
          <App />
        </BrowserRouter>
      );

      // Navigate to register
      fireEvent.click(screen.getByText(/register/i));

      // Fill registration form
      fireEvent.change(screen.getByLabelText(/full name/i), {
        target: { value: 'New User' }
      });
      fireEvent.change(screen.getByLabelText(/email address/i), {
        target: { value: 'new@test.com' }
      });
      fireEvent.change(screen.getByLabelText(/password/i), {
        target: { value: 'password123' }
      });
      fireEvent.change(screen.getByLabelText(/confirm password/i), {
        target: { value: 'password123' }
      });

      // Submit form
      fireEvent.click(screen.getByRole('button', { name: /create account/i }));

      await waitFor(() => {
        expect(mockRegister).toHaveBeenCalledWith({
          name: 'New User',
          email: 'new@test.com',
          password: 'password123'
        });
      });
    });
  });

  describe('Post Management Flow', () => {
    beforeEach(() => {
      // Mock authenticated user
      authService.getCurrentUser.mockReturnValue({
        id: '1',
        name: 'Test User',
        email: 'test@test.com',
        role: 'user',
        isVerified: true
      });

      // Mock existing posts
      mockGetPosts.mockResolvedValue({
        success: true,
        data: [
          {
            _id: '1',
            title: 'Existing Post',
            content: 'Existing content',
            user: { _id: '1', name: 'Test User', email: 'test@test.com' },
            createdAt: '2023-01-01T00:00:00.000Z'
          }
        ],
        total: 1,
        currentPage: 1,
        totalPages: 1
      });

      // Mock successful post creation
      mockCreatePost.mockResolvedValue({
        success: true,
        data: {
          _id: '2',
          title: 'New Post',
          content: 'New content',
          user: { _id: '1', name: 'Test User', email: 'test@test.com' },
          createdAt: '2023-01-02T00:00:00.000Z'
        }
      });
    });

    it('should create a new post when authenticated', async () => {
      render(
        <BrowserRouter>
          <App />
        </BrowserRouter>
      );

      // Should see existing posts
      await waitFor(() => {
        expect(screen.getByText('Existing Post')).toBeInTheDocument();
      });

      // Navigate to create post
      fireEvent.click(screen.getByText(/create post/i));

      // Fill post form
      fireEvent.change(screen.getByLabelText(/title/i), {
        target: { value: 'New Post' }
      });
      fireEvent.change(screen.getByLabelText(/content/i), {
        target: { value: 'New content' }
      });

      // Submit form
      fireEvent.click(screen.getByRole('button', { name: /create post/i }));

      await waitFor(() => {
        expect(mockCreatePost).toHaveBeenCalledWith({
          title: 'New Post',
          content: 'New content',
          image: null
        });
      });

      // Should redirect back to posts page
      await waitFor(() => {
        expect(screen.getByText(/all posts/i)).toBeInTheDocument();
      });
    });
  });
});