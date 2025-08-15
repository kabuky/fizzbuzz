# Introduction

# Task
Product manager Alex has come up with an online gaming idea and asked you to design and implement it. The game is based off of the popular FizzBuzz game. 

Anyone is allowed to create their own type of FizzBuzz-like game based on the same fundamental rules. For instance, X defines a new game called “FooBooLoo”, it is composed of three rules, 
1. replace any number divisible by 7 with “Foo”, 
2. replace any number divisible by 11 with “Boo”, 
3. replace any number divisible by 103 with “Loo”; 
if the number is divisible by any two or three numbers, replace the number with the associated words. The range of numbers can be defined as well. Negative numbers are not permitted. When a new game is invented, it needs to be persisted with a unique game name, and the creator can pick any game name he/she likes to be stored as the author. 

At the start of the game the rules should be displayed in the UI. The player gets to decide how long the game lasts, e.g., 60 seconds. When the game starts, the server needs to send a random number to the UI, the player needs to input the answer and submit to the server. The server verifies the answer and responds, then server continues to serve another random number to the UI and the game continues until the time runs out. At the end of the game, the UI displays the score, e.g., total numbers of correct and incorrect answers. Duplicated random numbers cannot be displayed within the same game session. 

# Requirements
You will provide a 3-tier architecture solution. A ReactJS(v18) single page application using TypeScript and a backend API (.Net 8) with a database. Computation can only be processed from the server side, e.g., generating a random number and verifying an answer. You can choose any database technology. The entire solution needs to be containerised using docker. We appreciate a lean and concise solution; ‘create-react-app’ is not encouraged. Well written unit tests for both frontend and backend are essential. 

# Submissions
Please complete the project and upload it to the folder provided to you. If you have any questions, please do not hesitate to contact us. Do not include the node_modules, bin or objects directories in your upload. 

# Quickstart
```
docker compose up --build
```

## Preparation