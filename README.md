# ShieldPass // Password Strength Checker

ShieldPass is a modern, responsive, client-side web application designed to evaluate password strength in real time and generate cryptographically secure passwords based on cybersecurity standards.

## Project Structure
```
Password-Strength-Checker/
│
├── index.html
├── style.css
├── script.js
├── assets/
│   ├── icons/
│   └── images/
└── README.md
```

## Features

1.  **Real-Time Evaluation:** Analyzes passwords dynamically as you type.
2.  **Visual Metrics:** Displays an interactive strength bar (ranging from Very Weak to Very Strong) and an information entropy score.
3.  **Requirements Checklist:** Live checkbox validators showing rule fulfillment.
4.  **Estimated Crack Time:** Uses mathematical entropy evaluation to project how long an attacker would take to brute-force the password.
5.  **Secure Generator:** Employs the cryptographically secure pseudo-random number generator (CSPRNG) `window.crypto.getRandomValues()` for bulletproof password generation.
6.  **Interactive Settings:** Choose password lengths from 8 to 32 characters and selectively toggle character classes.
7.  **Cyber Aesthetics:** A futuristic cybersecurity dashboard design containing glowing accents, subtle blur animations, glassmorphic cards, and full dark/light theme options.
8.  **Privacy-First Design:** Executes 100% locally. Zero server tracking, zero cookie storage, and zero external script dependencies.

## Technical Details

### 1. Strength Formula
The overall strength rating is built upon the following formula (score out of 100):
*   **Length (40%):** 10 points for short strings, 25 points for standard size (8–11 chars), and 40 points for long passwords (12+ chars).
*   **Variety (60%):** 15 points each for containing Uppercase, Lowercase, Numbers, and Symbols.

### 2. Information Entropy & Brute Force Attack Math
Cracking time is calculated by determining the information entropy value:
$$H = L \times \log_2(R)$$
Where:
*   **L** = Character length.
*   **R** = Combined size of active character pools (e.g., Lowercase: 26, Uppercase: 26, Numbers: 10, Symbols: 33).
*   The attack speed is modeled on a high-throughput offline GPU rig calculating **10 billion attempts per second** ($10^{10}$ guesses/sec).

## Getting Started

1.  Open `index.html` in any modern web browser.
2.  No server setup or build step is required.
