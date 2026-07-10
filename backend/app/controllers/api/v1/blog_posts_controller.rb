class Api::V1::BlogPostsController < ApplicationController
  # GET /api/v1/blog_posts
  def index
    posts = BlogPost.published.latest
    render json: posts, status: :ok
  end

  # GET /api/v1/blog_posts/:id
  def show
    post = BlogPost.published.find_by(slug: params[:id]) || BlogPost.published.find_by(id: params[:id])

    if post
      render json: post, status: :ok
    else
      render json: { error: 'Blog post not found' }, status: :not_found
    end
  end
end
