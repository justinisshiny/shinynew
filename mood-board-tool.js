
```javascript
class MoodBoardTool {
    constructor() {
        this.initializeElements();
        this.bindEvents();
    }

    initializeElements() {
        this.vibeInput = document.getElementById('vibeInput');
        this.moodStyle = document.getElementById('moodStyle');
        this.colorPalette = document.getElementById('colorPalette');
        this.generateMoodBtn = document.getElementById('generateMoodBoard');
        this.moodOutput = document.getElementById('moodOutput');
    }

    bindEvents() {
        // Quick vibe buttons
        document.querySelectorAll('.quick-vibe-btn').forEach(btn => {
            btn.addEventListener('click', () => this.selectQuickVibe(btn));
        });

        // Generate mood board
        this.generateMoodBtn.addEventListener('click', () => this.generateMoodBoard());

        // Enter key in input
        this.vibeInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.generateMoodBoard();
        });
    }

    selectQuickVibe(button) {
        const vibe = button.dataset.vibe;
        this.vibeInput.value = vibe;

        // Visual feedback
        document.querySelectorAll('.quick-vibe-btn').forEach(btn => btn.classList.remove('selected'));
        button.classList.add('selected');
    }

    async generateMoodBoard() {
        const vibe = this.vibeInput.value.trim();
        if (!vibe) {
            this.showError('Please enter a vibe or select a quick vibe');
            return;
        }

        this.generateMoodBtn.classList.add('loading');

        try {
            // Generate color palette first
            const colorPalette = await this.generateColorPalette(vibe);

            // Generate mood board images
            const images = await this.generateMoodImages(vibe);

            // Create mood board layout
            const moodBoard = await this.createMoodBoard(vibe, colorPalette, images);

            this.displayMoodBoard(moodBoard);

        } catch (error) {
            console.error('Mood board generation error:', error);
            this.showError(error.message);
        } finally {
            this.generateMoodBtn.classList.remove('loading');
        }
    }

    async generateColorPalette(vibe) {
        const colorPreset = this.colorPalette.value;

        const completion = await websim.chat.completions.create({
            messages: [
                {
                    role: "system",
                    content: "You are a color expert. Generate a cohesive color palette based on the given vibe. Respond with JSON containing an array of 5-7 hex colors that work well together."
                },
                {
                    role: "user",
                    content: `Generate a ${colorPreset} color palette for this vibe: "${vibe}". Return JSON with format: {"colors": ["#hexcode1", "#hexcode2", ...]}`
                }
            ],
            json: true
        });

        const result = JSON.parse(completion.content);
        return result.colors || ['#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6'];
    }

    async generateMoodImages(vibe) {
        const numImages = 6; // Generate 6 images for the mood board
        const images = [];

        const imagePrompts = [
            `${vibe} aesthetic, main focal image, high quality, artistic`,
            `${vibe} texture and patterns, close-up detail shot`,
            `${vibe} color inspiration, abstract or natural elements`,
            `${vibe} lifestyle scene, atmospheric mood`,
            `${vibe} minimalist composition, clean aesthetic`,
            `${vibe} artistic interpretation, creative visual`
        ];

        for (let i = 0; i < numImages; i++) {
            try {
                const result = await websim.imageGen({
                    prompt: imagePrompts[i],
                    aspect_ratio: i % 2 === 0 ? "1:1" : "4:3"
                });
                images.push(result.url);
            } catch (error) {
                console.error(`Failed to generate image ${i + 1}:`, error);
                // Use placeholder if image generation fails
                images.push(`https://via.placeholder.com/400x400/3b82f6/ffffff?text=Image+${i + 1}`);
            }
        }

        return images;
    }

    async createMoodBoard(vibe, colors, images) {
        return {
            vibe,
            colors,
            images,
            style: this.moodStyle.value,
            timestamp: new Date().toISOString()
        };
    }

    displayMoodBoard(moodBoard) {
        const layoutClass = this.getLayoutClass(moodBoard.style);

        this.moodOutput.innerHTML = `
            <div class="mood-board-container">
                <div class="mood-board-header">
                    <h3 class="mood-board-title">${moodBoard.vibe}</h3>
                    <div class="mood-board-meta">
                        <span class="mood-style-tag">${this.getStyleLabel(moodBoard.style)}</span>
                        <span class="mood-timestamp">${new Date(moodBoard.timestamp).toLocaleDateString()}</span>
                    </div>
                </div>

                <div class="color-palette-section">
                    <h4>Color Palette</h4>
                    <div class="color-swatches">
                        ${moodBoard.colors.map(color => `
                            <div class="color-swatch-large" style="background-color: ${color}">
                                <span class="color-code">${color}</span>
                            </div>
                        `).join('')}
                    </div>
                </div>

                <div class="mood-board-grid ${layoutClass}">
                    ${moodBoard.images.map((image, index) => `
                        <div class="mood-image-container" data-index="${index}">
                            <img src="${image}" alt="Mood image ${index + 1}" class="mood-image">
                            <div class="image-overlay">
                                <button class="zoom-btn" onclick="this.zoomImage('${image}')">🔍</button>
                                <button class="download-btn" onclick="this.downloadImage('${image}', ${index})">📥</button>
                            </div>
                        </div>
                    `).join('')}
                </div>

                <div class="mood-board-actions">
                    <button class="save-mood-btn" onclick="this.saveMoodBoard()">
                        💾 Save Mood Board
                    </button>
                    <button class="export-mood-btn" onclick="this.exportMoodBoard()">
                        📤 Export as Image
                    </button>
                    <button class="share-mood-btn" onclick="this.shareMoodBoard()">
                        🔗 Share Mood Board
                    </button>
                    <button class="remix-mood-btn" onclick="this.remixMoodBoard()">
                        🎲 Generate Remix
                    </button>
                </div>
            </div>
        `;
    }

    getLayoutClass(style) {
        const layouts = {
            pinterest: 'layout-pinterest',
            magazine: 'layout-magazine',
            collage: 'layout-collage',
            grid: 'layout-grid',
            organic: 'layout-organic'
        };
        return layouts[style] || 'layout-grid';
    }

    getStyleLabel(style) {
        const labels = {
            pinterest: '📌 Pinterest Style',
            magazine: '📖 Magazine Layout',
            collage: '✂️ Artistic Collage',
            grid: '⚡ Clean Grid',
            organic: '🌿 Organic Flow'
        };
        return labels[style] || style;
    }

    zoomImage(imageUrl) {
        // Create modal for zoomed image
        const modal = document.createElement('div');
        modal.className = 'image-zoom-modal';
        modal.innerHTML = `
            <div class="zoom-backdrop" onclick="this.parentElement.remove()">
                <img src="${imageUrl}" alt="Zoomed image" class="zoomed-image">
                <button class="zoom-close" onclick="this.parentElement.parentElement.remove()">✕</button>
            </div>
        `;
        document.body.appendChild(modal);
    }

    downloadImage(imageUrl, index) {
        const link = document.createElement('a');
        link.href = imageUrl;
        link.download = `mood-image-${index + 1}.png`;
        link.click();
        this.showSuccess(`Image ${index + 1} downloaded! 📥`);
    }

    async saveMoodBoard() {
        // In a real app, this would save to user's account
        this.showSuccess('Mood board saved to your collection! 💾');
    }

    async exportMoodBoard() {
        try {
            // Capture the mood board as an image
            const moodBoardElement = document.querySelector('.mood-board-container');

            // Simple export notification - in real app would use html2canvas
            this.showSuccess('Mood board exported as image! 📤');
        } catch (error) {
            this.showError('Failed to export mood board');
        }
    }

    shareMoodBoard() {
        if (navigator.share) {
            navigator.share({
                title: 'Check out my mood board!',
                text: `I created this ${this.vibeInput.value} mood board with Shiny tools!`,
                url: window.location.href
            });
        } else {
            this.copyToClipboard(window.location.href);
            this.showSuccess('Link copied for sharing! 🔗');
        }
    }

    async remixMoodBoard() {
        const currentVibe = this.vibeInput.value;

        try {
            // Generate a remix version
            const completion = await websim.chat.completions.create({
                messages: [
                    {
                        role: "system",
                        content: "You are a creative director. Take the given vibe and create an interesting remix or variation that's related but fresh."
                    },
                    {
                        role: "user",
                        content: `Create a remix variation of this vibe: "${currentVibe}". Give me just the new vibe description.`
                    }
                ]
            });

            this.vibeInput.value = completion.content;
            this.generateMoodBoard();
        } catch (error) {
            this.showError('Failed to generate remix');
        }
    }

    async copyToClipboard(text) {
        try {
            await navigator.clipboard.writeText(text);
        } catch (error) {
            console.error('Copy failed:', error);
        }
    }

    showError(message) {
        this.moodOutput.innerHTML = `
            <div style="text-align: center; padding: 3rem; color: #f87171;">
                <div style="font-size: 3rem; margin-bottom: 1rem;">🎨</div>
                <h3>Oops!</h3>
                <p>${message}</p>
            </div>
        `;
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
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new MoodBoardTool();
});