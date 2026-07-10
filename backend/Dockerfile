FROM ruby:3.2.9

# Install system dependencies
RUN apt-get update -qq && apt-get install -y \
  build-essential \
  libpq-dev \
  postgresql-client \
  libvips \
  git \
  curl

# Set working directory
WORKDIR /app

# Install bundler
RUN gem install bundler -v 2.5.21

# Copy Gemfile and lockfile
COPY Gemfile Gemfile.lock ./

# Install gems
RUN bundle install

# Copy the rest of the application code
COPY . .

# Add entrypoint script
COPY entrypoint.sh /usr/bin/
RUN chmod +x /usr/bin/entrypoint.sh
ENTRYPOINT ["entrypoint.sh"]

EXPOSE 3000

# Start rails server
CMD ["rails", "server", "-b", "0.0.0.0", "-p", "3000"]
