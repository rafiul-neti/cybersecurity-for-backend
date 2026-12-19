#! /usr/bin/env node

/*
 * Token Bucket Algorithm Game
 * An interactive educational tool to understand rate limiting
 */

import readline from "node:readline";

// Token Bucket rate limiting algorithm implementation
class TokenBucket {
  capacity: number;
  refillRate: number;
  refillInterval: number;
  tokens: number;
  secondsSinceLastRefill: number;

  constructor(capacity: number, refillRate: number, refillInterval: number) {
    this.capacity = capacity;
    this.refillRate = refillRate;
    this.refillInterval = refillInterval; // how often (in seconds) to refill
    this.tokens = capacity; // Start with full bucket
    this.secondsSinceLastRefill = 0;
  }

  // instance method
  processRequests(numRequests: number) {
    // Each round = 1 second
    this.secondsSinceLastRefill += 1;

    // Check if it's time to refill
    if (this.secondsSinceLastRefill >= this.refillInterval) {
      // REFILL! (tokens can't exceed the bucket capacity)
      this.tokens = Math.min(this.capacity, this.tokens + this.refillRate);

      // if the token is refilled, the the 'secondsSinceLastRefill' needs to go back to '0'
      this.secondsSinceLastRefill = 0;
    }

    // Process requests
    const accepted = Math.min(numRequests, this.tokens);
    const rejected = numRequests - accepted;

    // Consume tokens
    this.tokens -= accepted;

    // return number of accepted/rejected requests
    return { accepted, rejected };
  }

  getTokens() {
    return this.tokens;
  }

  getSecondsUntilNextRefill() {
    return this.refillInterval - this.secondsSinceLastRefill;
  }
}

function printSeparator() {
  console.log(`=`.repeat(30));
}

function printGameIntro(
  capacity: number,
  refillRate: number,
  refillInterval: number,
) {
  printSeparator();
  console.log(`WELCOME TO THE TOKEN BUCKET GAME`);
  printSeparator();

  console.log(
    `\nThis game demonstrates the Token Bucket rate limiting Algorithm`,
  );
  console.log(`\nRULES:`);
  console.log(` - Bucket capacity: ${capacity} tokens`);
  console.log(` - Refill amount: ${refillRate} tokens`);
  console.log(` - Refill interval: Every ${refillInterval} second(s)`);
  console.log(` - Each round: 1 second passes`);
  console.log(` - Starting tokens: ${capacity} (bucket starts full)`);
  console.log(`\nHOW IT WORKS:`);
  console.log(` 1. Enter the number of requests you want to make`);
  console.log(` 2. The bucket will accept requests if it has enough tokens`);
  console.log(` 3. Each accepted request consume 1 token`);
  console.log(
    ` 4. Token refill every ${refillInterval} seconds (but never exceed capacity)`,
  );
  console.log(`\nCOMMANDS:`);
  console.log(` I. Enter a number to make that many requests`);
  console.log(` II. Type 'quit' or 'exit' to end the game`);
  console.log(` III. Type 'reset' to restart the game`);
  printSeparator();
  console.log();
}

function printRoundResults(
  roundNum: number,
  numRequests: number,
  accepted: number,
  rejected: number,
  tokensRemaining: number,
  secondsUntilRefill: number,
  refilled: boolean,
) {
  console.log(`\nRound ${roundNum} Results:`);
  if (refilled) {
    console.log(
      ` Bucket refilled. Now has ${tokensRemaining + accepted} tokens!`,
    );
  }
  console.log(` Requests made:        ${numRequests}`);
  console.log(` Accepted:             ${accepted}`);
  console.log(` Rejected:             ${rejected}`);
  console.log(` Tokens Remaining:     ${tokensRemaining}`);
  console.log(` Next refill in:       ${secondsUntilRefill} second(s)`);
  console.log();
}

function playGame(capacity = 5, refillRate = 3, refillInterval = 5) {
  let bucket = new TokenBucket(capacity, refillRate, refillInterval);
  let roundNum = 0;

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  printGameIntro(capacity, refillRate, refillInterval);

  const askQuestion = () => {
    rl.question(`How many requests do you want to make? `, (answer) => {
      const userInput = answer.trim().toLowerCase();

      //   handle special commands
      if ([`quit`, `exit`, "q"].includes(userInput)) {
        console.log(
          `\nThanks for playing! Hope you learned about token buckets!`,
        );
        printSeparator();
        rl.close();
        return;
      }

      if (userInput === "reset") {
        console.log(`\nResetting Game...`);
        bucket = new TokenBucket(capacity, refillRate, refillInterval);
        roundNum = 0;
        printGameIntro(capacity, refillRate, refillInterval);
        askQuestion();
        return;
      }

      //   Validate input
      const numRequests = parseInt(userInput, 10);
      if (Number.isNaN(numRequests) || numRequests < 0) {
        console.log(`Please enter a valid positive number (or 'quit' to exit)`);

        askQuestion();
        return;
      }

      //   Process the requests (each round = 1 second)
      roundNum++;
      const tokensBefore = bucket.getTokens();
      const { accepted, rejected } = bucket.processRequests(numRequests);
      const tokensAfter = bucket.getTokens();
      const refilled = tokensAfter > tokensBefore - accepted;
      const secondsUntilRefill = bucket.getSecondsUntilNextRefill();

      printRoundResults(
        roundNum,
        numRequests,
        accepted,
        rejected,
        tokensAfter,
        secondsUntilRefill,
        refilled,
      );

      //   continue the game
      askQuestion();
    });
  };

  askQuestion();
}

function main() {
  const CAPACITY = 8;
  const REFILL_RATE = 2;
  const REFILL_INTERVAL = 10;

  playGame(CAPACITY, REFILL_RATE, REFILL_INTERVAL);
}

main();
