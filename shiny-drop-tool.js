class ShinyDropTool {
    constructor() {
        this.initializeElements();
        this.bindEvents();
        this.loadUserData();
        this.initializeDropsDatabase();
        this.initializeDrop();
        this.startTimer();
        this.initializeGameEventListeners();
    }

    initializeElements() {
        this.dailyDrop = document.getElementById('dailyDrop');
        this.dropTimer = document.getElementById('dropTimer');
        this.timeRemaining = document.getElementById('timeRemaining');
        this.streakCount = document.getElementById('streakCount');
        this.dropContent = document.getElementById('dropContent');
        this.claimDropBtn = document.getElementById('claimDrop');
        this.shareDropBtn = document.getElementById('shareDrop');
        this.dropHistoryGrid = document.getElementById('dropHistoryGrid');
    }

    bindEvents() {
        this.claimDropBtn.addEventListener('click', () => this.claimDrop());
        this.shareDropBtn.addEventListener('click', () => this.shareDrop());
        
        // Add drop refresh functionality
        const refreshBtn = document.createElement('button');
        refreshBtn.className = 'refresh-drop-btn';
        refreshBtn.innerHTML = '🔄';
        refreshBtn.title = 'Generate new drop';
        refreshBtn.addEventListener('click', () => this.generateNewDrop());
        this.dailyDrop.querySelector('.drop-header')?.appendChild(refreshBtn);
    }

    loadUserData() {
        // Load user data from localStorage
        this.userData = {
            streak: parseInt(localStorage.getItem('shinyDropStreak') || '0'),
            lastClaim: localStorage.getItem('shinyDropLastClaim'),
            claimedToday: localStorage.getItem('shinyDropClaimedToday') === 'true',
            history: JSON.parse(localStorage.getItem('shinyDropHistory') || '[]'),
            gameWins: parseInt(localStorage.getItem('shinyDropGameWins') || '0')
        };

        this.streakCount.textContent = this.userData.streak;
        this.updateDropHistory();
    }

    saveUserData() {
        localStorage.setItem('shinyDropStreak', this.userData.streak.toString());
        localStorage.setItem('shinyDropLastClaim', this.userData.lastClaim);
        localStorage.setItem('shinyDropClaimedToday', this.userData.claimedToday.toString());
        localStorage.setItem('shinyDropHistory', JSON.stringify(this.userData.history));
        localStorage.setItem('shinyDropGameWins', this.userData.gameWins.toString());
    }

    async initializeDropsDatabase() {
        this.dropsDatabase = [
            {
                type: 'quote',
                icon: '💫',
                title: 'Daily Inspiration',
                content: {
                    quote: "The best time to plant a tree was 20 years ago. The second best time is now.",
                    author: "Chinese Proverb"
                }
            },
            {
                type: 'quote',
                icon: '✨',
                title: 'Motivation Drop',
                content: {
                    quote: "Your limitation—it's only your imagination.",
                    author: "Mindset Master"
                }
            },
            {
                type: 'fact',
                icon: '🧠',
                title: 'Mind-Blowing Fact',
                content: {
                    fact: "Octopuses have three hearts and blue blood! Two hearts pump blood to the gills, while the third pumps blood to the rest of the body."
                }
            },
            {
                type: 'fact',
                icon: '🌟',
                title: 'Amazing Discovery',
                content: {
                    fact: "There are more possible games of chess than there are atoms in the observable universe!"
                }
            },
            {
                type: 'challenge',
                icon: '🎯',
                title: 'Daily Challenge',
                content: {
                    challenge: "Write down three things you're grateful for and share one with someone you care about.",
                    reward: 'Gratitude creates positive energy!'
                }
            },
            {
                type: 'challenge',
                icon: '🚀',
                title: 'Growth Challenge',
                content: {
                    challenge: "Learn one new word in a foreign language and use it in a sentence today.",
                    reward: 'Knowledge is the best investment!'
                }
            },
            {
                type: 'meditation',
                icon: '🧘',
                title: 'Mindful Moment',
                content: {
                    meditation: "Close your eyes and take five deep breaths. With each exhale, release any tension you're holding. Feel your body relaxing and your mind becoming clearer.",
                    duration: '2-3 minutes',
                    component: this.createMeditationTimer()
                }
            },
            {
                type: 'meditation',
                icon: '🌸',
                title: 'Peace Drop',
                content: {
                    meditation: "Imagine yourself in a peaceful garden. Feel the warm sun on your face and hear the gentle sounds of nature. Let this tranquility fill your entire being.",
                    duration: '3-5 minutes',
                    component: this.createMeditationTimer()
                }
            },
            {
                type: 'visual',
                icon: '🎨',
                title: 'Visual Delight',
                content: {
                    image: 'https://via.placeholder.com/400x400/667eea/ffffff?text=Shiny+Gradient',
                    description: "A beautiful gradient that represents the infinite possibilities of today"
                }
            },
            {
                type: 'fact',
                icon: '🌍',
                title: 'Earth Wonder',
                content: {
                    fact: "A single cloud can weigh more than a million pounds! Despite their fluffy appearance, clouds contain enormous amounts of water droplets."
                }
            },
            {
                type: 'quote',
                icon: '🌈',
                title: 'Rainbow Wisdom',
                content: {
                    quote: "Life isn't about waiting for the storm to pass, it's about learning to dance in the rain.",
                    author: "Vivian Greene"
                }
            },
            {
                type: 'challenge',
                icon: '💝',
                title: 'Kindness Challenge',
                content: {
                    challenge: "Perform one random act of kindness today, no matter how small. It could be as simple as holding a door or sending an encouraging message.",
                    reward: 'Kindness multiplies when shared!'
                }
            },
            {
                type: 'fact',
                icon: '🦋',
                title: 'Nature's Magic',
                content: {
                    fact: "Butterflies taste with their feet! They have taste receptors on their feet that help them identify suitable plants for laying eggs."
                }
            },
            {
                type: 'meditation',
                icon: '🌅',
                title: 'Dawn Reflection',
                content: {
                    meditation: "Picture the first light of dawn breaking over the horizon. Feel the promise of a new day and all the opportunities it brings. Let this energy fill you with hope and determination.",
                    duration: '3-4 minutes',
                    component: this.createMeditationTimer()
                }
            },
            {
                type: 'quote',
                icon: '⭐',
                title: 'Stellar Motivation',
                content: {
                    quote: "We are all made of star stuff. You carry the cosmos within you.",
                    author: "Carl Sagan"
                }
            },
            {
                type: 'challenge',
                icon: '📚',
                title: 'Learning Drop',
                content: {
                    challenge: "Read about something completely new to you for 10 minutes today. It could be a Wikipedia article, a blog post, or a few pages of a book.",
                    reward: 'Curiosity is the engine of achievement!'
                }
            },
            {
                type: 'fact',
                icon: '🌙',
                title: 'Cosmic Fact',
                content: {
                    fact: "The Moon is moving away from Earth at about 3.8 centimeters per year. In the distant future, solar eclipses will no longer be possible!"
                }
            },
            {
                type: 'visual',
                icon: '🌺',
                title: 'Floral Beauty',
                content: {
                    image: 'https://via.placeholder.com/400x400/ff6b9d/ffffff?text=Blooming+Beauty',
                    description: "Like a flower that blooms in adversity, you have the power to flourish anywhere"
                }
            }
        ];
    }

    async initializeDrop() {
        const today = new Date().toDateString();

        if (this.userData.claimedToday && this.userData.lastClaim === today) {
            this.showClaimedState();
        } else {
            await this.generateTodaysDrop();
            this.claimDropBtn.disabled = false;
        }
    }

    async generateTodaysDrop() {
        // Use AI generation 70% of the time, database 30% of the time
        const useAI = Math.random() < 0.7;
        
        if (useAI) {
            const dropTypes = ['quote', 'minigame', 'visual', 'challenge', 'fact', 'meditation', 'trivia'];
            const randomType = dropTypes[Math.floor(Math.random() * dropTypes.length)];

            try {
                let drop;

                switch (randomType) {
                    case 'quote':
                        drop = await this.generateInspirationalQuote();
                        break;
                    case 'minigame':
                        drop = await this.generateMiniGame();
                        break;
                    case 'visual':
                        drop = await this.generateVisualDelight();
                        break;
                    case 'challenge':
                        drop = await this.generateDailyChallenge();
                        break;
                    case 'fact':
                        drop = await this.generateFunFact();
                        break;
                    case 'meditation':
                        drop = await this.generateMeditationMoment();
                        break;
                    case 'trivia':
                        drop = await this.generateInteractiveTrivia();
                        break;
                }

                this.currentDrop = drop;
                this.displayDrop(drop);
                this.addDropAnimation();

            } catch (error) {
                console.error('AI Drop generation error:', error);
                this.useRandomDatabaseDrop();
            }
        } else {
            this.useRandomDatabaseDrop();
        }
    }

    useRandomDatabaseDrop() {
        const randomIndex = Math.floor(Math.random() * this.dropsDatabase.length);
        this.currentDrop = this.dropsDatabase[randomIndex];
        this.displayDrop(this.currentDrop);
        this.addDropAnimation();
    }

    async generateInspirationalQuote() {
        const completion = await websim.chat.completions.create({
            messages: [
                {
                    role: "system",
                    content: "Generate an inspiring, original quote that's perfect for starting someone's day. Make it uplifting, motivational, and memorable. Include who the quote should be attributed to (can be fictional but inspiring)."
                },
                {
                    role: "user",
                    content: "Create today's inspirational quote"
                }
            ],
            json: true
        });

        const quoteData = JSON.parse(completion.content);

        return {
            type: 'quote',
            icon: '',
            title: 'Daily Inspiration',
            content: {
                quote: quoteData.quote || "Every moment is a chance to shine brighter than before.",
                author: quoteData.author || "Anonymous Visionary"
            }
        };
    }

    async generateMiniGame() {
        const games = [
            {
                name: 'Color Memory',
                description: 'Remember the color sequence!',
                component: this.createColorMemoryGame()
            },
            {
                name: 'Word Unscramble',
                description: 'Unscramble the shiny word!',
                component: this.createWordUnscrambleGame()
            },
            {
                name: 'Pattern Match',
                description: 'Find the matching pattern!',
                component: this.createPatternMatchGame()
            }
        ];

        const randomGame = games[Math.floor(Math.random() * games.length)];

        return {
            type: 'minigame',
            icon: '',
            title: randomGame.name,
            content: {
                description: randomGame.description,
                game: randomGame.component
            }
        };
    }

    async generateVisualDelight() {
        const visualTypes = [
            'abstract geometric art with vibrant colors',
            'serene nature scene with magical lighting',
            'cosmic space art with nebulas and stars',
            'minimalist zen garden composition',
            'colorful mandala pattern design'
        ];

        const randomPrompt = visualTypes[Math.floor(Math.random() * visualTypes.length)];

        try {
            const result = await websim.imageGen({
                prompt: `${randomPrompt}, beautiful, high quality, artistic, inspiring`,
                aspect_ratio: "1:1"
            });

            return {
                type: 'visual',
                icon: '',
                title: 'Visual Delight',
                content: {
                    image: result.url,
                    description: `Today's visual inspiration: ${randomPrompt}`
                }
            };

        } catch (error) {
            return this.getFallbackVisual();
        }
    }

    async generateDailyChallenge() {
        const completion = await websim.chat.completions.create({
            messages: [
                {
                    role: "system",
                    content: "Create a simple, achievable daily challenge that promotes creativity, positivity, or personal growth. Make it something that can be completed in 5-15 minutes."
                },
                {
                    role: "user",
                    content: "Generate today's daily challenge"
                }
            ]
        });

        return {
            type: 'challenge',
            icon: '',
            title: 'Daily Challenge',
            content: {
                challenge: completion.content,
                reward: 'Complete this for an extra dose of accomplishment!'
            }
        };
    }

    async generateFunFact() {
        const completion = await websim.chat.completions.create({
            messages: [
                {
                    role: "system",
                    content: "Share an interesting, surprising, or delightful fun fact that will make someone's day more interesting. Make it educational but entertaining."
                },
                {
                    role: "user",
                    content: "Generate an amazing fun fact"
                }
            ]
        });

        return {
            type: 'fact',
            icon: '',
            title: 'Mind-Blowing Fact',
            content: {
                fact: completion.content
            }
        };
    }

    async generateMeditationMoment() {
        const completion = await websim.chat.completions.create({
            messages: [
                {
                    role: "system",
                    content: "Create a brief, calming meditation or mindfulness exercise that can be done in 2-3 minutes. Include breathing instructions or a short guided visualization."
                },
                {
                    role: "user",
                    content: "Generate a peaceful meditation moment"
                }
            ]
        });

        return {
            type: 'meditation',
            icon: '🧘',
            title: 'Mindful Moment',
            content: {
                meditation: completion.content,
                duration: '2-3 minutes',
                component: this.createMeditationTimer()
            }
        };
    }

    async generateInteractiveTrivia() {
        const completion = await websim.chat.completions.create({
            messages: [
                {
                    role: "system",
                    content: `Generate an interesting trivia question with 4 multiple choice answers. Format as JSON:
                    {
                        "question": "The trivia question",
                        "options": ["A", "B", "C", "D"],
                        "correct": 0,
                        "explanation": "Why this answer is correct"
                    }`
                },
                {
                    role: "user",
                    content: "Create a fun trivia question"
                }
            ],
            json: true
        });

        const triviaData = JSON.parse(completion.content);

        return {
            type: 'trivia',
            icon: '🧠',
            title: 'Brain Teaser',
            content: {
                ...triviaData,
                component: this.createTriviaGame(triviaData)
            }
        };
    }

    displayDrop(drop) {
        let contentHtml = '';

        switch (drop.type) {
            case 'quote':
                contentHtml = `
                    <div class="quote-drop">
                        <blockquote class="daily-quote">
                            "${drop.content.quote}"
                        </blockquote>
                        <cite class="quote-author">— ${drop.content.author}</cite>
                    </div>
                `;
                break;
            case 'minigame':
                contentHtml = `
                    <div class="game-drop">
                        <p class="game-description">${drop.content.description}</p>
                        <div class="game-container">
                            ${drop.content.game}
                        </div>
                    </div>
                `;
                break;
            case 'visual':
                contentHtml = `
                    <div class="visual-drop">
                        <img src="${drop.content.image}" alt="Daily visual delight" class="daily-visual">
                        <p class="visual-description">${drop.content.description}</p>
                    </div>
                `;
                break;
            case 'challenge':
                contentHtml = `
                    <div class="challenge-drop">
                        <div class="challenge-text">${drop.content.challenge}</div>
                        <div class="challenge-reward">${drop.content.reward}</div>
                    </div>
                `;
                break;
            case 'fact':
                contentHtml = `
                    <div class="fact-drop">
                        <div class="fact-text">${drop.content.fact}</div>
                    </div>
                `;
                break;
            case 'meditation':
                contentHtml = `
                    <div class="meditation-drop">
                        <div class="meditation-text">${drop.content.meditation}</div>
                        <div class="meditation-timer-container">
                            ${drop.content.component}
                        </div>
                        <div class="meditation-duration">Duration: ${drop.content.duration}</div>
                    </div>
                `;
                break;
            case 'trivia':
                contentHtml = `
                    <div class="trivia-drop">
                        ${drop.content.component}
                    </div>
                `;
                break;
        }

        this.dropContent.innerHTML = `
            <div class="drop-header">
                <div class="drop-icon">${drop.icon}</div>
                <h3 class="drop-title">${drop.title}</h3>
                <button class="refresh-drop-btn" title="Generate new drop">🔄</button>
            </div>
            <div class="drop-body">
                ${contentHtml}
            </div>
        `;

        // Rebind refresh button
        this.dropContent.querySelector('.refresh-drop-btn')?.addEventListener('click', () => this.generateNewDrop());
    }

    createColorMemoryGame() {
        const colors = ['#ff6b6b', '#4ecdc4', '#45b7d1', '#f9ca24', '#6c5ce7', '#a55eea'];
        const sequence = [];
        let playerSequence = [];
        let round = 1;

        for (let i = 0; i < 4; i++) {
            sequence.push(colors[Math.floor(Math.random() * colors.length)]);
        }

        return `
            <div class="color-memory-game">
                <div class="game-info">Round: <span id="round">1</span></div>
                <div class="color-grid">
                    ${colors.map((color, index) => 
                        `<div class="color-button" style="background-color: ${color}" data-color="${color}" data-index="${index}"></div>`
                    ).join('')}
                </div>
                <div class="game-controls">
                    <button id="startMemoryGame" class="game-btn">Start Game</button>
                    <div class="game-status" id="memoryStatus">Click Start to begin!</div>
                </div>
            </div>
        `;
    }

    createWordUnscrambleGame() {
        const words = ['CREATIVE', 'INSPIRE', 'BRIGHT', 'JOYFUL', 'WONDER', 'MAGIC'];
        const word = words[Math.floor(Math.random() * words.length)];
        const scrambled = word.split('').sort(() => Math.random() - 0.5).join('');

        return `
            <div class="word-unscramble-game">
                <div class="scrambled-word">${scrambled}</div>
                <input type="text" id="unscrambleInput" placeholder="Unscramble the word..." class="unscramble-input">
                <button id="checkUnscramble" class="game-btn">Check Answer</button>
                <div class="game-status" id="unscrambleStatus">Unscramble the letters above!</div>
                <div class="correct-answer" style="display: none;">${word}</div>
            </div>
        `;
    }

    createPatternMatchGame() {
        const patterns = ['', '', '', '', '', ''];
        const grid = [];

        for (let i = 0; i < 12; i++) {
            grid.push(patterns[Math.floor(Math.random() * patterns.length)]);
        }

        return `
            <div class="pattern-match-game">
                <div class="pattern-grid">
                    ${grid.map((pattern, index) => 
                        `<div class="pattern-cell" data-pattern="${pattern}" data-index="${index}">${pattern}</div>`
                    ).join('')}
                </div>
                <div class="game-controls">
                    <div class="matches-found">Matches: <span id="matchCount">0</span></div>
                    <div class="game-status" id="patternStatus">Find matching patterns!</div>
                </div>
            </div>
        `;
    }

    createMeditationTimer() {
        return `
            <div class="meditation-timer">
                <div class="breathing-circle" id="breathingCircle"></div>
                <div class="timer-controls">
                    <button id="startMeditation" class="meditation-btn">Start</button>
                    <button id="pauseMeditation" class="meditation-btn" style="display: none;">Pause</button>
                    <button id="resetMeditation" class="meditation-btn">Reset</button>
                </div>
                <div class="meditation-guidance" id="meditationGuidance">Click Start to begin</div>
                <div class="meditation-progress">
                    <div class="progress-bar" id="meditationProgress"></div>
                </div>
            </div>
        `;
    }

    createTriviaGame(triviaData) {
        return `
            <div class="trivia-game">
                <div class="trivia-question">${triviaData.question}</div>
                <div class="trivia-options">
                    ${triviaData.options.map((option, index) => 
                        `<button class="trivia-option" data-index="${index}">${String.fromCharCode(65 + index)}. ${option}</button>`
                    ).join('')}
                </div>
                <div class="trivia-feedback" id="triviaFeedback" style="display: none;"></div>
                <div class="trivia-explanation" id="triviaExplanation" style="display: none;">
                    ${triviaData.explanation}
                </div>
                <button id="nextTrivia" class="game-btn" style="display: none;">Next Question</button>
            </div>
        `;
    }

    claimDrop() {
        const today = new Date().toDateString();

        // Update user data
        this.userData.claimedToday = true;
        this.userData.lastClaim = today;

        // Update streak
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayString = yesterday.toDateString();

        if (this.userData.lastClaim === yesterdayString) {
            this.userData.streak += 1;
        } else if (this.userData.lastClaim !== today) {
            this.userData.streak = 1;
        }

        // Add to history
        this.userData.history.unshift({
            date: today,
            drop: this.currentDrop,
            streak: this.userData.streak
        });

        // Keep only last 30 drops
        this.userData.history = this.userData.history.slice(0, 30);

        this.saveUserData();
        this.streakCount.textContent = this.userData.streak;
        this.updateDropHistory();
        this.showClaimedState();
    }

    showClaimedState() {
        this.claimDropBtn.classList.add('claimed');
        this.claimDropBtn.disabled = true;
        this.shareDropBtn.style.display = 'inline-block';

        // Show celebration
        this.showCelebration();
    }

    showCelebration() {
        const celebration = document.createElement('div');
        celebration.className = 'drop-celebration';
        celebration.innerHTML = '';
        this.dailyDrop.appendChild(celebration);

        setTimeout(() => {
            celebration.remove();
        }, 2000);
    }

    shareDrop() {
        const shareText = `Just claimed my daily Shiny Drop!  ${this.userData.streak} day streak! `;

        if (navigator.share) {
            navigator.share({
                title: 'Shiny Drop Claimed!',
                text: shareText,
                url: window.location.href
            });
        } else {
            this.copyToClipboard(shareText + ' ' + window.location.href);
            this.showSuccess('Share text copied to clipboard! ');
        }
    }

    updateDropHistory() {
        if (this.userData.history.length === 0) {
            this.dropHistoryGrid.innerHTML = '<p style="text-align: center; color: #6b7280;">No drops claimed yet!</p>';
            return;
        }

        this.dropHistoryGrid.innerHTML = this.userData.history.slice(0, 6).map(entry => `
            <div class="history-drop-card">
                <div class="history-drop-icon">${entry.drop.icon}</div>
                <div class="history-drop-title">${entry.drop.title}</div>
                <div class="history-drop-date">${new Date(entry.date).toLocaleDateString()}</div>
            </div>
        `).join('');
        
        // Add the previous drops gallery below the main interface
        this.renderPreviousDropsGallery();
    }

    renderPreviousDropsGallery() {
        // Create or update the previous drops gallery
        let galleryContainer = document.getElementById('previousDropsGallery');
        if (!galleryContainer) {
            galleryContainer = document.createElement('div');
            galleryContainer.id = 'previousDropsGallery';
            galleryContainer.className = 'previous-drops-gallery';
            
            // Insert after the main drop interface
            const mainDropSection = document.querySelector('.daily-drop-section');
            if (mainDropSection) {
                mainDropSection.parentNode.insertBefore(galleryContainer, mainDropSection.nextSibling);
            }
        }

        // Generate simulated previous drops from the database
        const simulatedHistory = this.generateSimulatedHistory();
        
        galleryContainer.innerHTML = `
            <div class="gallery-header">
                <h3 class="gallery-title">Previous Drops</h3>
                <p class="gallery-subtitle">Swipe through your journey of daily discoveries</p>
            </div>
            <div class="drops-scroll-container">
                <div class="drops-scroll-track" id="dropsScrollTrack">
                    ${simulatedHistory.map((drop, index) => this.createDropCard(drop, index)).join('')}
                </div>
            </div>
            <div class="scroll-indicators">
                <button class="scroll-btn scroll-left" id="scrollLeft">‹</button>
                <button class="scroll-btn scroll-right" id="scrollRight">›</button>
            </div>
        `;

        // Add scroll functionality
        this.initializeGalleryScroll();
    }

    generateSimulatedHistory() {
        // Combine actual history with simulated drops from database
        const simulatedDrops = [];
        const today = new Date();
        
        // Add actual history first
        simulatedDrops.push(...this.userData.history);
        
        // Fill with simulated drops going back in time
        for (let i = simulatedDrops.length; i < 15; i++) {
            const dropDate = new Date(today);
            dropDate.setDate(dropDate.getDate() - (i + 1));
            
            const randomDrop = this.dropsDatabase[Math.floor(Math.random() * this.dropsDatabase.length)];
            simulatedDrops.push({
                date: dropDate.toDateString(),
                drop: randomDrop,
                streak: Math.max(1, Math.floor(Math.random() * 10)),
                simulated: true
            });
        }
        
        return simulatedDrops;
    }

    createDropCard(dropEntry, index) {
        const date = new Date(dropEntry.date);
        const formattedDate = date.toLocaleDateString('en-US', { 
            month: 'short', 
            day: 'numeric' 
        });
        
        const isToday = date.toDateString() === new Date().toDateString();
        const isRecent = !dropEntry.simulated;
        
        return `
            <div class="drop-card ${isToday ? 'current-drop' : ''} ${isRecent ? 'claimed-drop' : 'simulated-drop'}" 
                 data-index="${index}"
                 onclick="shinyDropTool.showDropPreview(${index})">
                <div class="drop-card-header">
                    <div class="drop-card-icon">${dropEntry.drop.icon}</div>
                    <div class="drop-card-date">${formattedDate}</div>
                </div>
                <div class="drop-card-content">
                    <h4 class="drop-card-title">${dropEntry.drop.title}</h4>
                    <div class="drop-card-type">${dropEntry.drop.type}</div>
                    ${this.getDropPreview(dropEntry.drop)}
                </div>
                <div class="drop-card-footer">
                    <div class="drop-streak">🔥 ${dropEntry.streak}</div>
                    ${isRecent ? '<div class="claimed-badge">Claimed</div>' : ''}
                    ${isToday ? '<div class="current-badge">Today</div>' : ''}
                </div>
            </div>
        `;
    }

    getDropPreview(drop) {
        switch (drop.type) {
            case 'quote':
                return `<p class="drop-preview">"${drop.content.quote.substring(0, 60)}..."</p>`;
            case 'fact':
                return `<p class="drop-preview">${drop.content.fact.substring(0, 80)}...</p>`;
            case 'challenge':
                return `<p class="drop-preview">${drop.content.challenge.substring(0, 70)}...</p>`;
            case 'meditation':
                return `<p class="drop-preview">${drop.content.meditation.substring(0, 70)}...</p>`;
            case 'visual':
                return `<p class="drop-preview">Visual delight: ${drop.content.description}</p>`;
            case 'minigame':
                return `<p class="drop-preview">Game: ${drop.content.description}</p>`;
            case 'trivia':
                return `<p class="drop-preview">Brain teaser question</p>`;
            default:
                return `<p class="drop-preview">Daily discovery</p>`;
        }
    }

    initializeGalleryScroll() {
        const scrollTrack = document.getElementById('dropsScrollTrack');
        const scrollLeft = document.getElementById('scrollLeft');
        const scrollRight = document.getElementById('scrollRight');
        
        if (!scrollTrack || !scrollLeft || !scrollRight) return;
        
        const cardWidth = 280; // Width of each card + margin
        
        scrollLeft.addEventListener('click', () => {
            scrollTrack.scrollBy({
                left: -cardWidth * 2,
                behavior: 'smooth'
            });
        });
        
        scrollRight.addEventListener('click', () => {
            scrollTrack.scrollBy({
                left: cardWidth * 2,
                behavior: 'smooth'
            });
        });
        
        // Update scroll button visibility
        const updateScrollButtons = () => {
            const isAtStart = scrollTrack.scrollLeft <= 0;
            const isAtEnd = scrollTrack.scrollLeft >= scrollTrack.scrollWidth - scrollTrack.clientWidth;
            
            scrollLeft.style.opacity = isAtStart ? '0.3' : '1';
            scrollRight.style.opacity = isAtEnd ? '0.3' : '1';
        };
        
        scrollTrack.addEventListener('scroll', updateScrollButtons);
        updateScrollButtons();
        
        // Touch/swipe support for mobile
        let startX = 0;
        let isScrolling = false;
        
        scrollTrack.addEventListener('touchstart', (e) => {
            startX = e.touches[0].clientX;
            isScrolling = true;
        });
        
        scrollTrack.addEventListener('touchmove', (e) => {
            if (!isScrolling) return;
            e.preventDefault();
            
            const currentX = e.touches[0].clientX;
            const diffX = startX - currentX;
            scrollTrack.scrollLeft += diffX;
            startX = currentX;
        });
        
        scrollTrack.addEventListener('touchend', () => {
            isScrolling = false;
        });
    }

    showDropPreview(index) {
        const simulatedHistory = this.generateSimulatedHistory();
        const dropEntry = simulatedHistory[index];
        
        if (!dropEntry) return;
        
        // Create modal to show full drop content
        const modal = document.createElement('div');
        modal.className = 'drop-preview-modal';
        modal.innerHTML = `
            <div class="modal-overlay" onclick="this.parentElement.remove()"></div>
            <div class="modal-content">
                <div class="modal-header">
                    <h3>${dropEntry.drop.title}</h3>
                    <button class="modal-close" onclick="this.closest('.drop-preview-modal').remove()">×</button>
                </div>
                <div class="modal-body">
                    <div class="drop-date">
                        ${new Date(dropEntry.date).toLocaleDateString('en-US', { 
                            weekday: 'long', 
                            year: 'numeric', 
                            month: 'long', 
                            day: 'numeric' 
                        })}
                    </div>
                    ${this.getFullDropContent(dropEntry.drop)}
                    <div class="drop-stats">
                        <div class="stat">
                            <span class="stat-icon">🔥</span>
                            <span class="stat-value">${dropEntry.streak} day streak</span>
                        </div>
                        <div class="stat">
                            <span class="stat-icon">${dropEntry.simulated ? '💭' : '✅'}</span>
                            <span class="stat-value">${dropEntry.simulated ? 'Simulated' : 'Claimed'}</span>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
    }

    getFullDropContent(drop) {
        switch (drop.type) {
            case 'quote':
                return `
                    <div class="full-quote">
                        <blockquote>"${drop.content.quote}"</blockquote>
                        <cite>— ${drop.content.author}</cite>
                    </div>
                `;
            case 'fact':
                return `<div class="full-fact">${drop.content.fact}</div>`;
            case 'challenge':
                return `
                    <div class="full-challenge">
                        <p>${drop.content.challenge}</p>
                        <div class="challenge-reward">${drop.content.reward}</div>
                    </div>
                `;
            case 'meditation':
                return `
                    <div class="full-meditation">
                        <p>${drop.content.meditation}</p>
                        <div class="meditation-duration">Duration: ${drop.content.duration}</div>
                    </div>
                `;
            case 'visual':
                return `
                    <div class="full-visual">
                        <img src="${drop.content.image}" alt="Visual delight" style="max-width: 100%; border-radius: 8px;">
                        <p>${drop.content.description}</p>
                    </div>
                `;
            default:
                return `<div class="full-content">Daily discovery content</div>`;
        }
    }

    startTimer() {
        this.updateTimer();
        setInterval(() => this.updateTimer(), 1000);
    }

    updateTimer() {
        const now = new Date();
        const tomorrow = new Date(now);
        tomorrow.setDate(tomorrow.getDate() + 1);
        tomorrow.setHours(0, 0, 0, 0);

        const timeLeft = tomorrow.getTime() - now.getTime();
        const hours = Math.floor(timeLeft / (1000 * 60 * 60));
        const minutes = Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((timeLeft % (1000 * 60)) / 1000);

        this.timeRemaining.textContent = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }

    getFallbackDrop() {
        const fallbacks = [
            {
                type: 'quote',
                icon: '',
                title: 'Daily Inspiration',
                content: {
                    quote: "Every moment is a chance to shine brighter than before.",
                    author: "Shiny Philosophy"
                }
            },
            {
                type: 'fact',
                icon: '',
                title: 'Amazing Fact',
                content: {
                    fact: "Did you know that honey never spoils? Archaeologists have found edible honey in ancient Egyptian tombs!"
                }
            }
        ];

        return fallbacks[Math.floor(Math.random() * fallbacks.length)];
    }

    getFallbackVisual() {
        return {
            type: 'visual',
            icon: '',
            title: 'Visual Delight',
            content: {
                image: 'https://via.placeholder.com/400x400/3b82f6/ffffff?text=Shiny+Visual',
                description: "Today's visual inspiration: A beautiful gradient"
            }
        };
    }

    async copyToClipboard(text) {
        try {
            await navigator.clipboard.writeText(text);
        } catch (error) {
            console.error('Copy failed:', error);
        }
    }

    showSuccess(message) {
        const toast = document.createElement('div');
        toast.className = 'toast toast-success show';
        toast.textContent = message;
        document.body.appendChild(toast);

        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }

    initializeGameEventListeners() {
        // Use event delegation for dynamically created game elements
        document.addEventListener('click', (e) => {
            // Memory game
            if (e.target.id === 'startMemoryGame') {
                this.startMemoryGame();
            }
            
            // Word unscramble
            if (e.target.id === 'checkUnscramble') {
                this.checkUnscrambleAnswer();
            }
            
            // Pattern match
            if (e.target.classList.contains('pattern-cell')) {
                this.handlePatternClick(e.target);
            }
            
            // Meditation timer
            if (e.target.id === 'startMeditation') {
                this.startMeditation();
            }
            if (e.target.id === 'pauseMeditation') {
                this.pauseMeditation();
            }
            if (e.target.id === 'resetMeditation') {
                this.resetMeditation();
            }
            
            // Trivia game
            if (e.target.classList.contains('trivia-option')) {
                this.handleTriviaAnswer(e.target);
            }
            if (e.target.id === 'nextTrivia') {
                this.generateNewDrop();
            }
        });

        // Add input listener for word unscramble
        document.addEventListener('keyup', (e) => {
            if (e.target.id === 'unscrambleInput' && e.key === 'Enter') {
                this.checkUnscrambleAnswer();
            }
        });
    }

    startMemoryGame() {
        const colors = ['#ff6b6b', '#4ecdc4', '#45b7d1', '#f9ca24', '#6c5ce7', '#a55eea'];
        const sequence = [];
        
        // Generate sequence
        for (let i = 0; i < 4; i++) {
            sequence.push(Math.floor(Math.random() * colors.length));
        }
        
        this.memorySequence = sequence;
        this.playerSequence = [];
        this.showingSequence = true;
        
        document.getElementById('startMemoryGame').style.display = 'none';
        document.getElementById('memoryStatus').textContent = 'Watch the sequence...';
        
        this.playMemorySequence();
    }

    playMemorySequence() {
        let index = 0;
        const colors = document.querySelectorAll('.color-button');
        
        const showNext = () => {
            if (index < this.memorySequence.length) {
                const colorIndex = this.memorySequence[index];
                colors[colorIndex].classList.add('active');
                
                setTimeout(() => {
                    colors[colorIndex].classList.remove('active');
                    index++;
                    setTimeout(showNext, 200);
                }, 600);
            } else {
                this.showingSequence = false;
                document.getElementById('memoryStatus').textContent = 'Now repeat the sequence!';
                this.enableMemoryInput();
            }
        };
        
        setTimeout(showNext, 500);
    }

    enableMemoryInput() {
        const colors = document.querySelectorAll('.color-button');
        colors.forEach((color, index) => {
            color.addEventListener('click', () => this.handleMemoryClick(index));
        });
    }

    handleMemoryClick(colorIndex) {
        if (this.showingSequence) return;
        
        this.playerSequence.push(colorIndex);
        
        // Check if correct so far
        const currentStep = this.playerSequence.length - 1;
        if (this.playerSequence[currentStep] !== this.memorySequence[currentStep]) {
            document.getElementById('memoryStatus').textContent = 'Wrong! Try again.';
            document.getElementById('startMemoryGame').style.display = 'inline-block';
            return;
        }
        
        // Check if complete
        if (this.playerSequence.length === this.memorySequence.length) {
            document.getElementById('memoryStatus').textContent = 'Perfect! Well done! 🎉';
            this.showGameSuccess();
        }
    }

    checkUnscrambleAnswer() {
        const input = document.getElementById('unscrambleInput');
        const answer = document.querySelector('.correct-answer').textContent;
        const userAnswer = input.value.toUpperCase().trim();
        const status = document.getElementById('unscrambleStatus');
        
        if (userAnswer === answer) {
            status.textContent = 'Correct! Well done! 🎉';
            status.style.color = '#10b981';
            input.disabled = true;
            this.showGameSuccess();
        } else {
            status.textContent = 'Not quite right, try again!';
            status.style.color = '#ef4444';
            input.select();
        }
    }

    handlePatternClick(cell) {
        if (cell.classList.contains('matched')) return;
        
        if (!this.selectedPattern) {
            this.selectedPattern = cell;
            cell.classList.add('selected');
        } else {
            if (this.selectedPattern === cell) {
                cell.classList.remove('selected');
                this.selectedPattern = null;
            } else if (this.selectedPattern.dataset.pattern === cell.dataset.pattern) {
                // Match found
                this.selectedPattern.classList.add('matched');
                cell.classList.add('matched');
                this.selectedPattern.classList.remove('selected');
                
                const matchCount = document.getElementById('matchCount');
                const currentMatches = parseInt(matchCount.textContent) + 1;
                matchCount.textContent = currentMatches;
                
                this.selectedPattern = null;
                
                // Check if all matches found
                const totalPatterns = document.querySelectorAll('.pattern-cell').length;
                if (currentMatches === totalPatterns / 2) {
                    document.getElementById('patternStatus').textContent = 'All matches found! 🎉';
                    this.showGameSuccess();
                }
            } else {
                // No match
                this.selectedPattern.classList.remove('selected');
                cell.classList.add('no-match');
                setTimeout(() => cell.classList.remove('no-match'), 500);
                this.selectedPattern = null;
            }
        }
    }

    startMeditation() {
        const circle = document.getElementById('breathingCircle');
        const guidance = document.getElementById('meditationGuidance');
        const progress = document.getElementById('meditationProgress');
        const startBtn = document.getElementById('startMeditation');
        const pauseBtn = document.getElementById('pauseMeditation');
        
        startBtn.style.display = 'none';
        pauseBtn.style.display = 'inline-block';
        
        this.meditationActive = true;
        this.meditationTime = 0;
        const totalTime = 180; // 3 minutes
        
        const breatheCycle = () => {
            if (!this.meditationActive) return;
            
            guidance.textContent = 'Breathe in...';
            circle.classList.add('expand');
            
            setTimeout(() => {
                if (!this.meditationActive) return;
                guidance.textContent = 'Hold...';
                
                setTimeout(() => {
                    if (!this.meditationActive) return;
                    guidance.textContent = 'Breathe out...';
                    circle.classList.remove('expand');
                    
                    setTimeout(() => {
                        if (!this.meditationActive) return;
                        guidance.textContent = 'Rest...';
                        
                        setTimeout(breatheCycle, 1000);
                    }, 4000);
                }, 2000);
            }, 4000);
        };
        
        breatheCycle();
        
        this.meditationTimer = setInterval(() => {
            this.meditationTime++;
            const progressPercent = (this.meditationTime / totalTime) * 100;
            progress.style.width = `${Math.min(progressPercent, 100)}%`;
            
            if (this.meditationTime >= totalTime) {
                this.completeMeditation();
            }
        }, 1000);
    }

    pauseMeditation() {
        this.meditationActive = false;
        clearInterval(this.meditationTimer);
        
        document.getElementById('startMeditation').style.display = 'inline-block';
        document.getElementById('pauseMeditation').style.display = 'none';
        document.getElementById('meditationGuidance').textContent = 'Meditation paused';
    }

    resetMeditation() {
        this.meditationActive = false;
        clearInterval(this.meditationTimer);
        this.meditationTime = 0;
        
        document.getElementById('breathingCircle').classList.remove('expand');
        document.getElementById('meditationProgress').style.width = '0%';
        document.getElementById('meditationGuidance').textContent = 'Click Start to begin';
        document.getElementById('startMeditation').style.display = 'inline-block';
        document.getElementById('pauseMeditation').style.display = 'none';
    }

    completeMeditation() {
        this.meditationActive = false;
        clearInterval(this.meditationTimer);
        
        document.getElementById('meditationGuidance').textContent = 'Meditation complete! Well done! 🧘✨';
        document.getElementById('pauseMeditation').style.display = 'none';
        this.showGameSuccess();
    }

    handleTriviaAnswer(button) {
        const selectedIndex = parseInt(button.dataset.index);
        const correctIndex = this.currentDrop.content.correct;
        const options = document.querySelectorAll('.trivia-option');
        const feedback = document.getElementById('triviaFeedback');
        const explanation = document.getElementById('triviaExplanation');
        const nextBtn = document.getElementById('nextTrivia');
        
        // Disable all options
        options.forEach(option => option.disabled = true);
        
        // Show correct/incorrect
        if (selectedIndex === correctIndex) {
            button.classList.add('correct');
            feedback.textContent = 'Correct! 🎉';
            feedback.style.color = '#10b981';
            this.showGameSuccess();
        } else {
            button.classList.add('incorrect');
            options[correctIndex].classList.add('correct');
            feedback.textContent = 'Not quite right!';
            feedback.style.color = '#ef4444';
        }
        
        feedback.style.display = 'block';
        explanation.style.display = 'block';
        nextBtn.style.display = 'inline-block';
    }

    showGameSuccess() {
        // Add points or achievements
        this.userData.gameWins = (this.userData.gameWins || 0) + 1;
        this.saveUserData();
        
        // Show success animation
        const success = document.createElement('div');
        success.className = 'game-success-animation';
        success.innerHTML = '✨ Amazing! ✨';
        document.body.appendChild(success);
        
        setTimeout(() => success.remove(), 2000);
    }

    async generateNewDrop() {
        const loadingElement = document.createElement('div');
        loadingElement.className = 'loading-new-drop';
        loadingElement.textContent = 'Generating new drop...';
        this.dropContent.appendChild(loadingElement);
        
        try {
            await this.generateTodaysDrop();
            loadingElement.remove();
        } catch (error) {
            loadingElement.textContent = 'Failed to generate new drop. Try again!';
            setTimeout(() => loadingElement.remove(), 2000);
        }
    }

    addDropAnimation() {
        this.dropContent.classList.add('drop-appear');
        setTimeout(() => {
            this.dropContent.classList.remove('drop-appear');
        }, 600);
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.shinyDropTool = new ShinyDropTool();
});