// Cult of the Mind - Psychological Strategy Simulation
class CultGame {
    constructor() {
        this.gameState = {
            sanity: 100,
            turn: 0,
            followers: [],
            mindLoss: {
                logic: false,
                memory: false,
                language: false,
                vision: false,
                foresight: false
            },
            eventHistory: [],
            currentEvent: null,
            isPaused: false,
            selectedFollower: null,
            gameEnded: false,
            cultName: this.generateCultName(),
            cultLocation: this.generateLocation()
        };
        
        this.events = [];
        this.endings = [];
        this.initializeGame();
    }

    initializeGame() {
        this.generateInitialFollowers();
        this.generateEvents();
        this.generateEndings();
        this.bindEvents();
        this.updateUI();
        
        // Start with loading screen
        setTimeout(() => {
            this.hideLoadingScreen();
            this.displayCultInfo();
            setTimeout(() => this.startNewEvent(), 3000);
        }, 3000);
    }

    generateCultName() {
        const prefixes = ['The Order of', 'The Circle of', 'The Cult of', 'The Sect of'];
        const suffixes = ['Infinite Minds', 'Fractured Reality', 'Silent Whispers', 'Eternal Shadows', 'Lost Thoughts'];
        return `${prefixes[Math.floor(Math.random() * prefixes.length)]} ${suffixes[Math.floor(Math.random() * suffixes.length)]}`;
    }

    generateLocation() {
        const locations = ['Abandoned Monastery', 'Underground Chambers', 'Remote Compound', 'Forgotten Library', 'Hidden Sanctuary'];
        return locations[Math.floor(Math.random() * locations.length)];
    }

    generateInitialFollowers() {
        const names = [
            'Marcus Veil', 'Sarah Hollow', 'David Sorrow', 'Elena Whisper',
            'Thomas Shade', 'Maya Silent', 'Robert Grey', 'Lisa Void',
            'Alex Morrow', 'Nina Shadow', 'Jordan Vale', 'Casey Storm'
        ];
        
        const traits = [
            'Zealous', 'Resistant to sacrifice', 'Fragile', 'Strong-willed', 'Empathetic',
            'Logical', 'Creative', 'Fearless', 'Intuitive', 'Rebellious', 'Devoted'
        ];
        
        const roles = ['Healer', 'Scholar', 'Warrior', 'Convert'];

        for (let i = 0; i < 5; i++) {
            this.gameState.followers.push({
                id: i,
                name: names[Math.floor(Math.random() * names.length)],
                loyalty: 50 + Math.floor(Math.random() * 40),
                fear: Math.floor(Math.random() * 30),
                role: roles[Math.floor(Math.random() * roles.length)],
                traits: [traits[Math.floor(Math.random() * traits.length)]],
                sacrificed: false,
                status: 'alive' // alive, memories_lost, emotions_lost, logic_lost, completely_sacrificed
            });
        }
    }

    generateEvents() {
        this.events = [
            {
                id: 'awakening',
                title: 'The Awakening',
                text: 'You stand before your gathered followers in your ' + this.gameState.cultLocation + '. The power to shape minds through sacrifice courses through your consciousness. A follower steps forward, ready to offer their essence.',
                choices: [
                    {
                        text: 'Sacrifice Their Memory',
                        action: 'sacrificeFollowerMemory',
                        consequence: 'The follower loses all past experiences but remains functional.',
                        sanity_cost: -5,
                        requires_follower: true
                    },
                    {
                        text: 'Sacrifice Your Logic',
                        action: 'sacrificePlayerLogic',
                        consequence: 'Future decisions become more instinctual, patterns harder to see.',
                        sanity_cost: -15,
                        mind_loss: 'logic'
                    },
                    {
                        text: 'Preserve All Minds',
                        action: 'preserve',
                        consequence: 'Weakness. Your followers question your resolve.',
                        loyalty_loss: -20
                    }
                ]
            },
            {
                id: 'demon_bargain',
                title: 'The Demon\'s Bargain',
                text: 'A shadowy entity manifests, offering forbidden knowledge in exchange for a healer\'s essence. The power it promises could unlock new rituals, but the cost is steep.',
                choices: [
                    {
                        text: 'Accept the Bargain',
                        action: 'acceptDemon',
                        consequence: 'Gain immense power, but lose your most valuable healer.',
                        sanity_cost: -20,
                        requires_role: 'Healer'
                    },
                    {
                        text: 'Sacrifice Your Vision Instead',
                        action: 'sacrificePlayerVision',
                        consequence: 'The world becomes darker, harder to navigate.',
                        sanity_cost: -10,
                        mind_loss: 'vision'
                    },
                    {
                        text: 'Banish the Entity',
                        action: 'banishDemon',
                        consequence: 'Safety preserved, but the entity curses your cult.',
                        sanity_cost: -5,
                        fear_increase: 20
                    }
                ]
            },
            {
                id: 'mental_trial',
                title: 'The Mental Trial',
                text: 'An ancient puzzle blocks your progress. It requires either perfect logical thinking or the sacrifice of a scholar\'s intellect to bypass it.',
                choices: [
                    {
                        text: 'Use Logic (if available)',
                        action: 'useLogic',
                        consequence: 'You solve the puzzle through reasoning.',
                        sanity_cost: 0,
                        requires_logic: true
                    },
                    {
                        text: 'Sacrifice Scholar\'s Mind',
                        action: 'sacrificeScholar',
                        consequence: 'The scholar becomes a mindless vessel, but the path opens.',
                        sanity_cost: -12,
                        requires_role: 'Scholar'
                    },
                    {
                        text: 'Sacrifice Your Memory',
                        action: 'sacrificePlayerMemory',
                        consequence: 'You forget your past, losing connection to who you were.',
                        sanity_cost: -18,
                        mind_loss: 'memory'
                    }
                ]
            },
            {
                id: 'rebellion',
                title: 'Seeds of Rebellion',
                text: 'Your followers whisper of escape. Fear spreads like wildfire. You must act decisively or lose control entirely.',
                choices: [
                    {
                        text: 'Make Example of Rebel',
                        action: 'executeRebel',
                        consequence: 'Fear restores order, but at what cost to your humanity?',
                        sanity_cost: -25,
                        follower_loss: 1
                    },
                    {
                        text: 'Sacrifice Your Foresight',
                        action: 'sacrificePlayerForesight',
                        consequence: 'You can no longer predict consequences of your choices.',
                        sanity_cost: -8,
                        mind_loss: 'foresight'
                    },
                    {
                        text: 'Show Mercy',
                        action: 'showMercy',
                        consequence: 'Some followers flee, but your humanity remains intact.',
                        sanity_cost: 5,
                        follower_loss: 2
                    }
                ]
            },
            {
                id: 'final_ritual',
                title: 'The Final Ritual',
                text: 'The ultimate sacrifice approaches. You can complete your ascension, but it requires everything - all followers and all remaining pieces of your mind.',
                choices: [
                    {
                        text: 'Complete the Ritual',
                        action: 'completeRitual',
                        consequence: 'You achieve ultimate power, but lose everything else.',
                        ending: 'blood_prophet'
                    },
                    {
                        text: 'Preserve What Remains',
                        action: 'preserveRemaining',
                        consequence: 'You choose to keep what little humanity you have left.',
                        ending: 'preservation'
                    },
                    {
                        text: 'Sacrifice Only Yourself',
                        action: 'selfSacrifice',
                        consequence: 'You give your life to free your followers from your influence.',
                        ending: 'redemption'
                    }
                ]
            }
        ];
    }

    generateEndings() {
        this.endings = [
            {
                id: 'enlightened',
                title: 'The Enlightened',
                text: 'You achieved perfect balance, gaining power while preserving your humanity and your followers.',
                condition: () => this.gameState.sanity > 70 && this.gameState.followers.filter(f => f.status === 'alive').length >= 3
            },
            {
                id: 'blood_prophet',
                title: 'The Blood Prophet',
                text: 'Ultimate power is yours, but you stand alone among the ashes of minds you consumed.',
                condition: () => this.gameState.followers.filter(f => f.status === 'completely_sacrificed').length >= 4
            },
            {
                id: 'broken_mind',
                title: 'The Shattered',
                text: 'Your mind fractures completely. Reality dissolves into chaos and madness.',
                condition: () => this.gameState.sanity <= 0
            },
            {
                id: 'forgotten',
                title: 'The Forgotten',
                text: 'You completed great rituals but remember nothing. Power without purpose.',
                condition: () => this.gameState.mindLoss.memory && !this.gameState.mindLoss.logic && this.gameState.sanity > 50
            },
            {
                id: 'preservation',
                title: 'The Preserver',
                text: 'You chose to stop before losing everything. Some power gained, humanity intact.',
                condition: () => this.gameState.turn >= 5 && !this.gameState.mindLoss.logic // Default ending
            }
        ];
    }

    displayCultInfo() {
        const eventTextEl = document.getElementById('eventText');
        eventTextEl.innerHTML = `
            <h2>Welcome to ${this.gameState.cultName}</h2>
            <p>Location: ${this.gameState.cultLocation}</p>
            <p>You command ${this.gameState.followers.length} devoted followers. Each decision will shape their fate... and your own mind.</p>
        `;
        document.getElementById('decisionButtons').innerHTML = '';
    }

    bindEvents() {
        // Decision buttons
        document.addEventListener('click', (e) => {
            if (e.target.matches('.decision-btn')) {
                const action = e.target.getAttribute('data-action');
                this.handleDecision(action);
            }
        });

        // Footer buttons
        document.getElementById('sacrificeBtn').addEventListener('click', () => {
            this.openSacrificeModal();
        });

        document.getElementById('logBtn').addEventListener('click', () => {
            this.openLogModal();
        });

        document.getElementById('pauseBtn').addEventListener('click', () => {
            this.togglePause();
        });

        // Modal buttons
        document.getElementById('confirmSacrifice').addEventListener('click', () => {
            this.executeSacrifice();
        });

        document.getElementById('cancelSacrifice').addEventListener('click', () => {
            this.closeSacrificeModal();
        });

        document.getElementById('closeLog').addEventListener('click', () => {
            this.closeLogModal();
        });

        // Follower selection
        document.addEventListener('click', (e) => {
            if (e.target.matches('.follower-card') || e.target.closest('.follower-card')) {
                const card = e.target.closest('.follower-card');
                const followerId = parseInt(card.getAttribute('data-id'));
                this.selectFollower(followerId);
            }
        });

        // Sacrifice options
        document.addEventListener('click', (e) => {
            if (e.target.matches('.sacrifice-option')) {
                document.querySelectorAll('.sacrifice-option').forEach(opt => 
                    opt.classList.remove('selected'));
                e.target.classList.add('selected');
                this.updateSacrificeConsequences(e.target.getAttribute('data-type'));
            }
        });

        // Close modals on overlay click
        document.querySelectorAll('.modal-overlay').forEach(overlay => {
            overlay.addEventListener('click', (e) => {
                if (e.target === overlay) {
                    overlay.classList.remove('active');
                }
            });
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeAllModals();
            }
            if (e.key === 'Space' && e.ctrlKey) {
                e.preventDefault();
                this.togglePause();
            }
        });
    }

    hideLoadingScreen() {
        document.getElementById('loadingScreen').classList.add('hidden');
    }

    startNewEvent() {
        if (this.gameState.gameEnded) return;

        this.gameState.turn++;

        // Check for endings
        if (this.checkForEnding()) return;

        // Filter events based on current state
        const availableEvents = this.events.filter(event => {
            if (event.id === 'final_ritual' && this.gameState.turn < 4) return false;
            if (event.id === 'awakening' && this.gameState.turn > 1) return false;
            return true;
        });

        if (availableEvents.length === 0) {
            this.endGame();
            return;
        }

        const eventIndex = Math.floor(Math.random() * availableEvents.length);
        this.gameState.currentEvent = availableEvents[eventIndex];
        this.displayEvent(this.gameState.currentEvent);
    }

    displayEvent(event) {
        const eventTextEl = document.getElementById('eventText');
        const buttonsEl = document.getElementById('decisionButtons');

        // Apply language degradation if mind is lost
        let eventText = event.text;
        if (this.gameState.mindLoss.language) {
            eventText = this.scrambleText(eventText);
        }

        eventTextEl.innerHTML = `
            <h2>${event.title}</h2>
            <p>${eventText}</p>
        `;

        buttonsEl.innerHTML = '';
        event.choices.forEach((choice, index) => {
            // Check if choice is available
            if (choice.requires_logic && this.gameState.mindLoss.logic) return;
            if (choice.requires_follower && this.getAvailableFollowers().length === 0) return;
            if (choice.requires_role && !this.getFollowerByRole(choice.requires_role)) return;

            const button = document.createElement('button');
            button.className = 'decision-btn';
            button.setAttribute('data-action', choice.action);
            
            let buttonText = choice.text;
            if (this.gameState.mindLoss.language) {
                buttonText = this.scrambleText(buttonText);
            }
            
            button.textContent = buttonText;

            // Show consequences if foresight is intact
            if (!this.gameState.mindLoss.foresight && choice.consequence) {
                button.title = choice.consequence;
            }

            buttonsEl.appendChild(button);
        });
    }

    scrambleText(text) {
        // Scramble 30% of characters to simulate language loss
        return text.split('').map(char => {
            if (Math.random() < 0.3 && char !== ' ') {
                const symbols = ['█', '▓', '▒', '░', '?', '#', '*', '@'];
                return symbols[Math.floor(Math.random() * symbols.length)];
            }
            return char;
        }).join('');
    }

    handleDecision(action) {
        localStorage.removeItem('cultGameState');
        const choice = this.gameState.currentEvent.choices.find(c => c.action === action);
        if (!choice) return;

        this.logEvent(`Turn ${this.gameState.turn}: ${choice.text}`);
        this.applyConsequences(choice);
        
        // Check if this is an ending choice
        if (choice.ending) {
            this.triggerEnding(choice.ending);
            return;
        }

        this.updateUI();
        this.saveGameState();

        // Wait a moment then start next event
        setTimeout(() => {
            this.startNewEvent();
        }, 2000);
    }

    applyConsequences(choice) {
        // Apply sanity cost
        if (choice.sanity_cost) {
            this.gameState.sanity += choice.sanity_cost;
        }

        // Apply mind loss
        if (choice.mind_loss) {
            this.gameState.mindLoss[choice.mind_loss] = true;
            this.applyMindLossEffects(choice.mind_loss);
        }

        // Apply loyalty changes
        if (choice.loyalty_loss) {
            this.gameState.followers.forEach(f => {
                if (f.status === 'alive') {
                    f.loyalty += choice.loyalty_loss;
                    f.loyalty = Math.max(0, Math.min(100, f.loyalty));
                }
            });
        }

        // Apply fear changes
        if (choice.fear_increase) {
            this.gameState.followers.forEach(f => {
                if (f.status === 'alive') {
                    f.fear += choice.fear_increase;
                    f.fear = Math.max(0, Math.min(100, f.fear));
                }
            });
        }

        // Handle specific actions
        this.handleSpecificActions(choice);

        // Clamp sanity
        this.gameState.sanity = Math.max(0, Math.min(100, this.gameState.sanity));
    }

    handleSpecificActions(choice) {
        switch (choice.action) {
            case 'sacrificeFollowerMemory':
                const follower = this.getRandomAliveFollower();
                if (follower) {
                    follower.status = 'memories_lost';
                    follower.loyalty = Math.max(0, follower.loyalty - 30);
                }
                break;

            case 'acceptDemon':
                const healer = this.getFollowerByRole('Healer');
                if (healer) {
                    healer.status = 'completely_sacrificed';
                }
                break;

            case 'sacrificeScholar':
                const scholar = this.getFollowerByRole('Scholar');
                if (scholar) {
                    scholar.status = 'logic_lost';
                }
                break;

            case 'executeRebel':
                const rebel = this.getRandomAliveFollower();
                if (rebel) {
                    rebel.status = 'completely_sacrificed';
                }
                break;

            case 'showMercy':
                // Remove followers (they flee)
                const aliveFollowers = this.getAvailableFollowers();
                if (aliveFollowers.length >= 2) {
                    this.gameState.followers = this.gameState.followers.filter((f, index) => 
                        index !== aliveFollowers[0].id && index !== aliveFollowers[1].id);
                }
                break;
        }
    }

    applyMindLossEffects(mindType) {
        const body = document.body;
        
        switch (mindType) {
            case 'vision':
                body.classList.add('vision-lost');
                break;
            case 'logic':
                body.classList.add('logic-lost');
                break;
            case 'memory':
                body.classList.add('memory-lost');
                break;
            case 'language':
                body.classList.add('language-lost');
                break;
            case 'foresight':
                body.classList.add('foresight-lost');
                break;
        }
    }

    getAvailableFollowers() {
        return this.gameState.followers.filter(f => f.status === 'alive');
    }

    getRandomAliveFollower() {
        const alive = this.getAvailableFollowers();
        return alive.length > 0 ? alive[Math.floor(Math.random() * alive.length)] : null;
    }

    getFollowerByRole(role) {
        return this.gameState.followers.find(f => f.role === role && f.status === 'alive');
    }

    checkForEnding() {
        if (this.gameState.turn < 4) return false;
    
        for (const ending of this.endings) {
        if (ending.condition()) {
            this.triggerEnding(ending.id);
            return true;
        }
        }
        return false;
    }

    triggerEnding(endingId) {
        const ending = this.endings.find(e => e.id === endingId) || this.endings.find(e => e.id === 'preservation');
        this.gameState.gameEnded = true;
    
        // Build the score breakdown
        const totalTurns = this.gameState.turn;
        const sanity = this.gameState.sanity;
        const totalFollowers = this.gameState.followers.length;
        const alive = this.getAvailableFollowers().length;
        const sacrificed = totalFollowers - alive;
        const mindLost = Object.values(this.gameState.mindLoss).filter(v => v).length;
    
        const mostLoyal = this.gameState.followers.reduce((a, b) => (a.loyalty || 0) > (b.loyalty || 0) ? a : b);
        const mostFeared = this.gameState.followers.reduce((a, b) => (a.fear || 0) > (b.fear || 0) ? a : b);
    
        const breakdownHTML = `
            <div class="score-breakdown">
                <h3>🧠 Game Summary</h3>
                <ul>
                    <li><strong>Turns Played:</strong> ${totalTurns}</li>
                    <li><strong>Sanity Remaining:</strong> ${Math.round(sanity)}</li>
                    <li><strong>Followers Alive:</strong> ${alive} / ${totalFollowers}</li>
                    <li><strong>Sacrificed:</strong> ${sacrificed}</li>
                    <li><strong>Mind Parts Lost:</strong> ${mindLost} / 5</li>
                    <li><strong>Most Loyal Follower:</strong> ${mostLoyal.name} (${mostLoyal.loyalty}%)</li>
                    <li><strong>Most Feared Follower:</strong> ${mostFeared.name} (${mostFeared.fear}%)</li>
                </ul>
            </div>
        `;
    
        // Update UI
        const eventTextEl = document.getElementById('eventText');
        eventTextEl.innerHTML = `
            <h2>${ending.title}</h2>
            <p>${ending.text}</p>
            <p><strong>Game Over</strong></p>
            ${breakdownHTML}
        `;
    
        // Reset save so player can start fresh
        localStorage.removeItem('cultGameState');
    
        // Show restart button
        document.getElementById('decisionButtons').innerHTML = `
            <button class="decision-btn" onclick="location.reload()">Start New Game</button>
        `;
    }      

    selectFollower(followerId) {
        this.gameState.selectedFollower = followerId;
        document.querySelectorAll('.follower-card').forEach(card => {
            card.classList.remove('selected');
        });
        const selectedCard = document.querySelector(`[data-id="${followerId}"]`);
        if (selectedCard) {
            selectedCard.classList.add('selected');
        }
    }

    openSacrificeModal() {
        if (!this.gameState.selectedFollower) {
            this.logEvent('No follower selected for sacrifice.');
            return;
        }

        const follower = this.gameState.followers.find(f => f.id === this.gameState.selectedFollower);
        if (!follower || follower.status !== 'alive') {
            this.logEvent('Selected follower is not available for sacrifice.');
            return;
        }

        this.displaySacrificeModal(follower);
        document.getElementById('sacrificeModal').classList.add('active');
    }

    displaySacrificeModal(follower) {
        const followerInfoEl = document.getElementById('selectedFollower');
        const optionsEl = document.getElementById('sacrificeOptions');

        followerInfoEl.innerHTML = `
            <h3>${follower.name}</h3>
            <p><strong>Role:</strong> ${follower.role}</p>
            <p><strong>Traits:</strong> ${follower.traits.join(', ')}</p>
            <p><strong>Loyalty:</strong> ${follower.loyalty}%</p>
            <p><strong>Fear:</strong> ${follower.fear}%</p>
            <p><strong>Status:</strong> ${this.getStatusDescription(follower.status)}</p>
        `;

        let options = '';
        if (follower.status === 'alive') {
            options = `
                <button class="sacrifice-option" data-type="memories">
                    Remove Their Memories (Loyalty -30, Sanity -5)
                </button>
                <button class="sacrifice-option" data-type="emotions">
                    Drain Their Emotions (They become cold, Sanity -8)
                </button>
                <button class="sacrifice-option" data-type="logic">
                    Steal Their Logic (They lose reasoning, Sanity -6)
                </button>
                <button class="sacrifice-option" data-type="complete">
                    Complete Soul Sacrifice (Massive power, Sanity -25)
                </button>
            `;
        } else {
            options = '<p>This follower has already been altered and cannot be further sacrificed.</p>';
        }

        optionsEl.innerHTML = options;
    }

    getStatusDescription(status) {
        const descriptions = {
            'alive': 'Fully conscious and aware',
            'memories_lost': 'Has no memory of their past',
            'emotions_lost': 'Emotionally void, cold and calculating',
            'logic_lost': 'Cannot think rationally, acts on instinct',
            'completely_sacrificed': 'Soul consumed, body remains'
        };
        return descriptions[status] || 'Unknown';
    }

    updateSacrificeConsequences(type) {
        const consequencesEl = document.getElementById('consequencesText');
        let text = '';

        switch (type) {
            case 'memories':
                text = 'The follower will lose all memories but remain functional. Heavy loyalty loss. Sanity cost: -5';
                break;
            case 'emotions':
                text = 'The follower becomes emotionally void. They will be more obedient but lose empathy. Sanity cost: -8';
                break;
            case 'logic':
                text = 'The follower loses rational thought. They become unpredictable. Sanity cost: -6';
                break;
            case 'complete':
                text = 'The follower\'s soul is completely consumed. Massive power gain but permanent loss. Sanity cost: -25';
                break;
        }

        consequencesEl.innerHTML = `
            <h3>CONSEQUENCES:</h3>
            <p class="warning-text">${text}</p>
            <p class="warning-text">This action cannot be undone. Choose carefully.</p>
        `;
    }

    executeSacrifice() {
        const selectedOption = document.querySelector('.sacrifice-option.selected');
        if (!selectedOption) {
            this.logEvent('No sacrifice type selected.');
            return;
        }
    
        const type = selectedOption.getAttribute('data-type');
        const follower = this.gameState.followers.find(f => f.id === this.gameState.selectedFollower);
        
        if (!follower) return;
    
        // Apply sacrifice effects
        switch (type) {
            case 'memories':
                follower.status = 'memories_lost';
                follower.loyalty -= 30;
                this.gameState.sanity -= 5;
                break;
            case 'emotions':
                follower.status = 'emotions_lost';
                this.gameState.sanity -= 8;
                break;
            case 'logic':
                follower.status = 'logic_lost';
                this.gameState.sanity -= 6;
                break;
            case 'complete':
                follower.status = 'completely_sacrificed';
                this.gameState.sanity -= 25;
                break;
        }
    
        follower.loyalty = Math.max(0, follower.loyalty);
        this.gameState.sanity = Math.max(0, this.gameState.sanity);
    
        this.logEvent(`Sacrificed ${follower.name}'s ${type}. Sanity: ${this.gameState.sanity}`);
        this.closeSacrificeModal();
        this.updateUI();
        this.saveGameState();
    
        // Check for game over
        if (this.gameState.sanity <= 0) {
            this.triggerEnding('broken_mind');
            return;
        }
    
        setTimeout(() => {
            this.startNewEvent();
        }, 2000);
    }    

    closeSacrificeModal() {
        document.getElementById('sacrificeModal').classList.remove('active');
    }

    openLogModal() {
        const logContent = document.getElementById('logContent');
        let logHTML = '';

        if (this.gameState.mindLoss.memory) {
            logHTML = '<p class="warning-text">Your memory is lost. You cannot recall past events.</p>';
        } else {
            logHTML = this.gameState.eventHistory.map(event => 
                `<div class="log-entry">${event}</div>`
            ).join('');
        }

        logContent.innerHTML = logHTML;
        document.getElementById('logModal').classList.add('active');
    }

    closeLogModal() {
        document.getElementById('logModal').classList.remove('active');
    }

    togglePause() {
        this.gameState.isPaused = !this.gameState.isPaused;
        document.getElementById('pauseBtn').textContent = this.gameState.isPaused ? 'RESUME' : 'PAUSE';
    }

    closeAllModals() {
        document.querySelectorAll('.modal-overlay').forEach(modal => {
            modal.classList.remove('active');
        });
    }

    logEvent(message) {
        this.gameState.eventHistory.push(message);
        console.log(message);
    }

    updateUI() {
        this.updateSanityBar();
        this.updateFollowersDisplay();
        this.updateStats();
        this.applySanityEffects();
    }

    updateSanityBar() {
        const sanityFill = document.getElementById('sanityFill');
        const sanityValue = document.getElementById('sanityValue');
        
        sanityFill.style.width = `${this.gameState.sanity}%`;
        sanityValue.textContent = Math.round(this.gameState.sanity);

        // Update color based on sanity level
        sanityFill.className = 'sanity-fill';
        if (this.gameState.sanity < 30) {
            sanityFill.classList.add('critical');
        } else if (this.gameState.sanity < 70) {
            sanityFill.classList.add('warning');
        }
    }

    updateFollowersDisplay() {
        const container = document.getElementById('followersContainer');
        container.innerHTML = '';

        this.gameState.followers.forEach(follower => {
            const card = document.createElement('div');
            card.className = 'follower-card';
            card.setAttribute('data-id', follower.id);

            let statusClass = '';
            if (follower.status !== 'alive') {
                statusClass = 'sacrificed';
            }

            card.innerHTML = `
                <div class="follower-name ${statusClass}">${follower.name}</div>
                <div class="follower-traits">
                    Role: ${follower.role}<br>
                    Status: ${this.getStatusDescription(follower.status)}<br>
                    Loyalty: ${follower.loyalty}% | Fear: ${follower.fear}%
                </div>
            `;
            card.classList.add(follower.status);

            container.appendChild(card);
        });
    }

    updateStats() {
        const aliveFollowers = this.getAvailableFollowers().length;
        const totalFollowers = this.gameState.followers.length;
        
        document.getElementById('devotionValue').textContent = 
            Math.round(this.gameState.followers.reduce((sum, f) => sum + (f.loyalty || 0), 0) / totalFollowers);
        
        // Power based on sacrifices and sanity
        const power = (totalFollowers - aliveFollowers) * 10 + (100 - this.gameState.sanity) / 2;
        document.getElementById('powerValue').textContent = Math.round(power);
        
        document.getElementById('influenceValue').textContent = Math.round(this.gameState.turn * 5 + power / 2);

        // Update resources (simplified for now)
        document.getElementById('memoriesValue').textContent = 
            this.gameState.followers.filter(f => f.status === 'memories_lost').length;
        document.getElementById('emotionsValue').textContent = 
            this.gameState.followers.filter(f => f.status === 'emotions_lost').length;
        document.getElementById('logicValue').textContent = 
            this.gameState.followers.filter(f => f.status === 'logic_lost').length;
    }

    applySanityEffects() {
        const body = document.body;
        
        // Remove existing sanity classes
        body.classList.remove('sanity-low', 'sanity-critical');

        if (this.gameState.sanity < 30) {
            body.classList.add('sanity-critical');
        } else if (this.gameState.sanity < 70) {
            body.classList.add('sanity-low');
        }
    }

    saveGameState() {
        const state = JSON.stringify(this.gameState);
        localStorage.setItem('cultGameState', state);
    }

    loadGameState() {
        const savedState = localStorage.getItem('cultGameState');
        if (savedState) {
            this.gameState = JSON.parse(savedState);
            this.applyMindLossVisuals();
            this.updateUI();
    
            if (this.gameState.gameEnded) {
                // Show ending screen again
                this.triggerEnding(this.getEndingIdFromState() || 'preservation');
                return true;
            }
    
            this.displayEvent(this.gameState.currentEvent || {});
            return true;
        }
        return false;
    }    

    getEndingIdFromState() {
        for (const ending of this.endings) {
            if (ending.condition()) {
                return ending.id;
            }
        }
        return null;
    }    

    applyMindLossVisuals() {
        for (const type in this.gameState.mindLoss) {
            if (this.gameState.mindLoss[type]) {
                this.applyMindLossEffects(type);
            }
        }
    }

    endGame() {
        this.checkForEnding();
    }
}

// Initialize the game when the page loads
document.addEventListener('DOMContentLoaded', function () {
    const game = new CultGame();
    window.cultGame = game;

    const loaded = game.loadGameState();
    if (!loaded) {
        // Only start a new game if no save was loaded
        setTimeout(() => {
            game.hideLoadingScreen();
            game.displayCultInfo();
            setTimeout(() => game.startNewEvent(), 3000);
        }, 3000);
    }
});

function resetGame() {
    localStorage.removeItem('cultGameState');
    location.reload();
}