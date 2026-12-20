# AI agent tool permissions

An AI agent can ask your app for anything. This small Node.js demo decides what it gets.

What the tests show:

- The agent can look up the status of an order and nothing else. A refund request is refused.
- It only sees orders of the person who is signed in. Someone else's order gets the same "not found" as an order that doesn't exist.
- The AI model can't pass in another person's ID. Who is asking comes from the app, never from the model.
- Each session gets three calls, and refused calls count too.
- Wrong or made-up input is refused without crashing.

Every call from a signed-in session also goes into a log, with its result but without order details.

## Run it

You need Node.js 20 or newer. There is nothing to install.

    node demo.mjs
    node --test test-gateway.mjs

## What it leaves out

- It isn't a chatbot. Fixed sample calls stand in for the AI model, so the demo runs without a paid AI service.
- In a real app, your own server has to say who is signed in. Never take that from the model or from the request.
- The call counts and the log are kept in memory. A live version needs a shared database and alerts.
- The limit counts calls, not what the AI model costs. That needs a second limit at the AI provider.
- These rules limit what a tricked model can reach. They don't stop people from trying to trick it.

This is a demo, not client work. All orders are made up, and I used AI coding tools to build it.
