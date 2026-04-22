# Mini-RAFT Drawing Board

A distributed real-time drawing board built using the RAFT consensus algorithm.  
This project demonstrates leader election, log replication, and fault tolerance across multiple replicas.

---

## Features

- RAFT-based leader election
- Log replication across replicas
- Fault-tolerant distributed system
- Multiple replicas (`replica1`, `replica2`, `replica3`)
- Gateway for routing requests
- Basic frontend for drawing interactions
- Dockerized setup using Docker Compose

---

## Project Structure

---

## How It Works

- Each replica runs a RAFT node.
- One node becomes the **leader** via election.
- The leader handles client requests and replicates logs.
- Followers stay in sync using heartbeats and log replication.
- If the leader fails, a new leader is elected automatically.

---

## Setup & Run

### Install dependencies

```bash
npm install
npm run dev:replica1
npm run dev:replica2
npm run dev:replica3
npm run dev:gateway



API Endpoints

Each replica exposes:

POST /request-vote
POST /heartbeat
POST /append-entries
POST /sync-log
GET /status
GET /health
Quick Test

Check replica status:

http://localhost:5001/status
http://localhost:5002/status
http://localhost:5003/status

Each node returns:

current term
state (leader/follower/candidate)
leader info
log status
Docker Support

Run the entire system using Docker:

docker-compose up --build
Current Status
Leader election implemented
Basic RAFT communication working
Log replication in progress
Gateway and frontend functional (basic)
