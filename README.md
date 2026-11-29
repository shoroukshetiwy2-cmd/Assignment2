# Assignment 2

Requires Node.js 18 or later. There are no dependencies to install.

## Part 1 · Node.js core modules

Run `node core-modules.js` to see all 20 exercises. The demo creates and cleans up its own temporary files. Exercise 16 checks whether the path points to a directory. It returns false for a regular file.

## Part 2 · HTTP user CRUD

Run `node server.js` and keep the terminal open. The API listens on `http://127.0.0.1:3000`. It stores users in an object keyed by ID in `users.json`. The list endpoint returns a JSON array to match the assignment example.

| Method | Path | Action |
| --- | --- | --- |
| POST | /user | Add a user with name, age, and email |
| GET | /user | Get all users |
| GET | /user/:id | Get one user |
| PATCH | /user/:id | Update any combination of name, age, and email |
| DELETE | /user/:id | Delete one user |

In Postman, import `Assignment2.postman_collection.json` and run the requests in order with the original empty `users.json`. The collection uses ID 1 for its example. For another user, set the collection's `userId` variable to that user's ID. To get a share link for the assignment email, use Postman's collection sharing menu after importing the export.

## Part 3 · LeetCode bonus

`bonus.js` contains the JavaScript solution to LeetCode 1539, Kth Missing Positive Number. It uses binary search with O(log n) time and O(1) extra space. Paste the solution function into the JavaScript editor for problem 1539 to submit it under your own account.
