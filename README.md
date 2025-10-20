String Analyzer API

A RESTful API service that analyzes strings and stores computed properties such as length, palindrome status, word count, unique characters, SHA-256 hash, and character frequency map.

Table of Contents
1. Features
2. Setup Instructions
3. How to Run Locally
4. Dependencies
5. Environment Variables
6. API Endpoints
7. Testing



Features
1. Create / Analyze a string (POST /strings)
2. Retrieve a specific string by value (GET /strings/:string_value)
3. List all strings with filters (GET /strings)
4. Natural language filtering (GET /strings/filter-by-natural-language)
5. Delete a string (DELETE /strings/:string_value)
6. Auto-calculation of string properties:
    i. length
    ii. is_palindrome
    iii. unique_characters
    iv. word_count
    v. sha256_hash
    vi. character_frequency_map


Setup Instructions
1. Clone the repository
    git clone https://github.com/Festiveokagbare/string-analyzer.git
    cd string-analyzer.git


2. Install dependencies
     npm install

3. Set environment variables (see below)

How to Run Locally
1. Ensure MongoDB is running (local or Atlas).
2. Create a .env file in the root directory with the required variables.
3. Start the server:
    npm start

4. By default, the server runs on http://localhost:5000.
5. Test the root endpoint:
    curl http://localhost:5000/


Expected response: ✅ String Analyzer API is running


Dependencies
1. Node.js >= 18.x
2. Express
3. Mongoose
4. dotenv
5. crypto (built-in)


Install via:
    npm install express mongoose dotenv

Environment Variables
    Create a .env file in the root folder with the following:
        1. PORT=5000
        2. MONGO_URI=<your-mongodb-connection-string>


a. PORT → port to run the API (default 5000)
b. MONGO_URI → MongoDB connection string

API Endpoints
Method	                        Endpoint	                    Description
POST	                        /strings	                    Create / Analyze a string
GET                         	/strings/:string_value	        Get a specific string
GET	                            /strings	                    List strings with optional filters      (is_palindrome, min_length, max_length, word_count, contains_character)

GET	                            /strings/filter-by-natural-language	        Filter strings using natural language

DELETE	                        /strings/:string_value	         Delete a string by value



Example Requests
Create / Analyze a string
    curl -X POST http://localhost:5000/strings \
    -H "Content-Type: application/json" \
    -d '{"value":"madam"}'


Get specific string
    curl http://localhost:5000/strings/madam


List strings with filters
    curl http://localhost:5000/strings?is_palindrome=true&min_length=2


Natural language filtering
    curl "http://localhost:5000/strings/filter-by-natural-language?query=all%20single%20word%20palindromic%20strings"


Delete string
    curl -X DELETE http://localhost:5000/strings/madam

Testing
    1. Manual testing via curl or Postman for all endpoints.
    2. Example test cases:
        a. Create a palindrome string (madam) → expect is_palindrome: true
        b. Create a string with spaces (hello world) → check word_count: 2
        c. Filter palindromes via query parameters → verify data array
        d. Delete string → verify 204 status and subsequent 404 on retrieval

This README includes everything: setup, running locally, dependencies, environment variables, and testing instructions.

Technologies Used
    1. Node.js – JavaScript runtime for backend logic
    2. Express.js – For routing and REST API endpoints
    3. MongoDB – Database for storing analyzed strings
    4. Docker – For containerizing the app
    5. Google Cloud Run – For cloud deployment (serverless)
    6. Postman – For API documentation and endpoint testing


Deployment Info
Live URL: https://string-analyzer-264272894319.africa-south1.run.app
Database: MongoDB Atlas
Region: africa-south1
Stack: Node.js + Express + MongoDB + Cloud Run
Container: Built via gcloud builds submit --tag gcr.io/[PROJECT_ID]/string-analyzer


Author
Name: Festus Okagbare
Role: DevOps / Backend / Frontend Engineer
Email: festiveokotieboh@gmail.com
GitHub: https://github.com/Festiveokagbare
LinkedIn: https://www.linkedin.com/in/festus-okagbare/