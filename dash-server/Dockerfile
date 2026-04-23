# Use an official Node.js image as the base image
# FROM node:18
FROM balenalib/raspberrypi4-64-debian-node:latest

# Set the working directory in the container
WORKDIR /usr/src/app

# Copy package.json and package-lock.json to the working directory
COPY package*.json ./

# Install dependencies
RUN npm install

# Update the package list, upgrade all packages, and install necessary packages
RUN apt-get update && \
    apt-get upgrade -y && \
    apt-get install -y nano jq curl net-tools udev moreutils screen && \
    apt-get clean && \
    rm -rf /var/lib/apt/lists/*

# Copy the rest of the application code to the working directory
COPY . .
COPY 99-usb-multiple-devices.rules /etc/udev/rules.d

RUN chmod +x ./start.sh

# Specify the command to run your application
CMD ["./start.sh"]