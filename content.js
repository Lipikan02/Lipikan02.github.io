// content.js — all portfolio content as structured data
export const CONTENT = {
    home: {
        about: `Currently pursuing a double B.A. in Computer Science and International Affairs\nat the University of Colorado Boulder (graduating May 2027). I spent a year studying\nApplied Management in Pamplona, Spain — and started college at age 14.\nI care about writing clean, well-understood code and building things that actually work.`,
    },

    resume: {
        education: [
            {
                school:  'University of Colorado Boulder',
                degree:  'B.A. Computer Science · B.A. International Affairs (IAFS)',
                period:  'Aug 2022 – May 2027',
                gpa:     '3.7',
                details: [
                    'Operating Systems — multi-threading, scheduling, virtual memory',
                    'Algorithms — sorting, recursion, divide & conquer, dynamic programming',
                    'Intro Artificial Intelligence — Bayesian networks, minimax',
                    'Principles of Programming Languages — higher-order functions, functional programming',
                    'Intro to Data Science — probability theory, statistical simulation, linear regression',
                    '[grad] Blockchain & Cryptocurrency — ERC-20 tokens, Solidity, multi-sig wallets, smart contract deployment',
                    '[grad] Computer Vision — CNNs, ViT, GANs, Transformers · Roboflow, Ultralytics, SAM',
                ],
            },
            {
                school:  'Universidad de Navarra',
                degree:  'Study Abroad — Applied Management',
                period:  'Sep 2023 – May 2024 · Pamplona, Spain',
                details: [
                    'Project-based learning environment',
                    'General Management Tools, Communication, Accounting & Finance',
                ],
            },
            {
                school:  'Front Range Community College',
                degree:  'Associate in Science',
                period:  'Sep 2018 – May 2022',
                details: [
                    'Enrolled at age 14; completed high school requirements through college coursework',
                ],
            },
        ],

        experience: [
            {
                role:    'Camp Counselor — Laughing Coyote Project',
                period:  'Longmont, CO · Summers 2016–2019',
                details: [
                    'Supervised and guided groups of middle school students during outdoor survival activities',
                    'Designed nature-based activities to build environmental awareness',
                    'Collaborated with staff to plan daily schedules and special events',
                ],
            },
            {
                role:    'Team Member — Snarf\'s',
                period:  'Gunbarrel, CO · Summer 2022',
                details: [
                    'Collaborated with team members to ensure efficient and smooth operations during peak hours',
                    'Adhered to health and safety guidelines, contributing to a clean and organized work environment',
                    'Embraced and successfully completed training programs to become a proficient employee',
                ],
            },
        ],

        skills: ['C++', 'Python', 'C', 'Scala', 'HTML / CSS', 'Excel / VBA', 'Claude Code', 'Solidity', 'Google Workspace'],

        languages: ['English — Fluent', 'Spanish — Fluent', 'French — Conversational', 'Arabic — Initiating'],

        additional: [
            'Private tutor — 8th grade math and Spanish',
            'Panther Pride Award — role model player on BHS Varsity Soccer',
            'NOLS Wilderness First Aid — CPR & Epinephrine Auto-injector certified',
        ],
    },

    projects: [
        {
            name:        'Threaded Resolver',
            tags:        ['C', 'Systems', 'Concurrency'],
            description: 'Multi-threaded DNS resolver written in C. Uses a shared bounded buffer for producer–consumer thread communication, with semaphore and mutex discipline only. Strict memory hygiene validated with Valgrind. Thread count configurable at compile time.',
        },
        {
            name:        'Mancala AI',
            tags:        ['Python', 'AI', 'Minimax'],
            description: 'Full Mancala implementation in Python with PvP and PvE modes. The AI uses minimax search and achieves a 100% win rate against human opponents. Game logic and search tree are cleanly separated.',
        },
        {
            name:        'Housing Data Modeling',
            tags:        ['Python', 'ML', 'Regression'],
            description: 'Linear regression model predicting housing prices from Cook County data. Analyzed residuals, engineered additional features, and iterated on the model — ultimately reducing RMSE by 20%.',
        },
        {
            name:        'MultiSig Wallet',
            tags:        ['Solidity', 'Web3', 'Smart Contract'],
            description: 'Multi-signature smart contract wallet in Solidity. Supports k-of-n authorization — funds can only be sent once at least k of n authorized addresses have approved the transaction. Any authorized address can propose or authorize; anyone can trigger execution once the threshold is met.',
        },
        {
            name:        'ERC-20 Token',
            tags:        ['Solidity', 'ERC-20', 'Ethereum'],
            description: "Custom ERC-20 token deployed on Ethereum Sepolia testnet. Transfers are constrained so they cannot reduce the sender's balance — inspired by the 2018 $LOVE token. Includes open minting to bootstrap distribution.",
            link:        'https://sepolia.etherscan.io/token/0xeAdFd24Db7cD303fB53B2137D28D65A45b59E036',
            linkText:    'View on Etherscan',
        },
    ],

    hobbies: [
        {
            name:        'Soccer',
            description: 'Team captain and competitive player since childhood. Soccer taught me how to lead under pressure and find flow in a team. Panther Pride Award — BHS Varsity.',
        },
        {
            name:        'FPV Drones',
            description: 'Building and flying FPV drones from scratch — I tune PIDs, solder ESCs, and push the limits of speed and precision for aerial cinematography.',
            link:        'https://www.instagram.com/inaki.fpv/',
            linkText:    '@inaki.fpv on Instagram',
        },
        {
            name:        'Snowboarding',
            description: 'Rocky Mountain terrain is my playground. I love finding new lines, hitting kickers, and chasing powder days. The mountain resets everything.',
        },
        {
            name:        'Magic: The Gathering',
            description: 'Deckbuilding, drafting, and learning the decision trees. MTG rewards patience, systems thinking, and knowing when to commit to a line.',
        },
        {
            name:        'Salsa',
            description: 'Social dancing — the fastest way to meet interesting people anywhere in the world. Still learning, always improving.',
        },
        {
            name:        'Traveling & Camping',
            description: 'From Pamplona to the Colorado backcountry. NOLS Wilderness First Aid certified. Far from Wi-Fi is where ideas clarify.',
        },
    ],

    contact: {
        note:      'Open to internship opportunities, collaborations, and interesting conversations.',
        location:  'Boulder, CO',
        email:     'kindlipr@gmail.com',
        linkedin:  'https://www.linkedin.com/in/lucpalacios/',
        instagram: 'https://www.instagram.com/inaki.fpv/',
    },
};
