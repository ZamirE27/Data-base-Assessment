# Node.js MySQL Billing & Transactions API

This project is a Node.js REST API for managing clients, billing, payments, and transactions, using a MySQL database. It supports CSV bulk upload, CRUD operations, and custom queries for analytics.

## Features
- Massice upload of data from CSV files 
- CRUD endpoints for clients
- Query endpoints for analytics (total paid per client, transactions by platform)
- MySQL relational schema with foreign keys

## Requirements
- Node.js latest version to better experience
- MySQL server

## Setup Instructions

1. **Clone the repository**
   **bash**
   git clone "repor URL"
   cd prueba-modulo-db


2. **Install dependencies**
   **bash**
   npm install


3. **Configure the database**
   Create a MySQL database, i'll be better if you name it as this one, test_1
   Run the SQL script to create tables:
     **bash**
     mysql -u "your user" -p < test_1.sql
     

4. **Place your CSV files**
    there are several CVS file for the massive uploading

5. **Start the server**
   **bash**
   npm start
   # or
   node app.js
   

6. **Access the API**
   The server runs on "http://localhost:3001"
   you should check the endpoints if you want to use postman for the queries


## Useful Commands
npm install — Install dependencies
npm start or node app.js
