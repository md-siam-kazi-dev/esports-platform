# Start from an official Node.js image (pick a version matching your project)
FROM node:20-alpine

# Set the working directory inside the container
WORKDIR /app

# Copy package files first (for caching — see note below)
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy the rest of your app's code
COPY . .

# Tell Docker which port your app listens on
EXPOSE 3000

# The command that runs when the container starts
CMD ["node", "index.js"]