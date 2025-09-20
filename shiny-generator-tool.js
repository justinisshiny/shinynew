
```javascript
class ShinyGeneratorTool {
    constructor() {
        this.initializeElements();
        this.bindEvents();
        this.currentType = 'text';
    }

    initializeElements() {
        this.textToShine = document.getElementById('textToShine');
        this.ideaToShine = document.getElementById('ideaToShine');
        this.imageFileInput = document.getElementById('imageFileInput');
        this.imageUploadArea = document.getElementById('imageUploadArea');
        this.textShineStyle = document.getElementById('textShineStyle');
        this.imageShineStyle = document.getElementById('imageShineStyle');
        this.ideaShineStyle = document.getElementById('ideaShineStyle');
        this.generateShineBtn = document.getElementById('generateShine');
        this.shineOutput = document.getElementById('shineOutput');
    }

    bindEvents() {
        // Input type tab switching
        document.querySelectorAll('.input-type-tab').forEach(tab => {
            tab.addEventListener('click', () => this.switchInputType(tab));
        });

        // Generate shine button
        this.generateShineBtn.addEventListener('click', () => this.generateShine());

        // Image upload
        this.imageFileInput.addEventListener('change', (e) => this.handleImageUpload(e));
        this.imageUploadArea.addEventListener('dragover', (e) => this.handleDragOver(e));
        this.imageUploadArea.addEventListener('drop', (e) => this.handleImageDrop(e));
        this.imageUploadArea.addEventListener('click', () => this.imageFileInput.click());
    }

    switchInputType(activeTab) {
        document.querySelectorAll('.input-type-tab').forEach(tab => tab.classList.remove('active'));
        document.querySelectorAll('.generator-input-content').forEach(content => content.classList.remove('active'));

        activeTab.classList.add('active');
        this.currentType = activeTab.dataset.type;

        const targetId = this.currentType + '-input-content';
        document.getElementById(targetId).classList.add('active');
    }

    handleImageUpload(event) {
        const file = event.target.files[0];
        if (file && file.type.startsWith('image/')) {
            this.processImageFile(file);
        }
    }

    handleDragOver(event) {
        event.preventDefault();
        this.imageUploadArea.classList.add('dragover');
    }

    handleImageDrop(event) {
        event.preventDefault();
        this.imageUploadArea.classList.remove('dragover');

        const files = event.dataTransfer.files;
        if (files.length > 0 && files[0].type.startsWith('image/')) {
            this.processImageFile(files[0]);
        }
    }

    async processImageFile(file) {
        try {
            // Create preview
            const reader = new FileReader();
            reader.onload = (e) => {
                this.imageUploadArea.innerHTML = `
                    <div class="image-preview">
                        <img src="${e.target.result}" alt="Uploaded image" style="max-width: 200px; max-height: 200px; border-radius: 8px;">
                        <p style="color: #10b981; margin-top: 1rem;"> Image uploaded successfully!</p>
                        <button class="change-image-btn" onclick="document.getElementById('imageFileInput').click()">
                            Change Image
                        </button>
                    </div>
                `;
            };
            reader.readAsDataURL(file);

            this.uploadedImage = file;
        } catch (error) {
            this.showError('Failed to process image: ' + error.message);
        }
    }

    async generateShine() {
        this.generateShineBtn.classList.add('loading');

        try {
            let result;

            switch (this.currentType) {
                case 'text':
                    result = await this.shineText();
                    break;
                case 'image':
                    result = await this.shineImage();
                    break;
                case 'idea':
                    result = await this.shineIdea();
                    break;
            }

            this.displayShineResult(result);

        } catch (error) {
            console.error('Shine generation error:', error);
            this.showError(error.message);
        } finally {
            this.generateShineBtn.classList.remove('loading');
        }
    }

    async shineText() {
        const text = this.textToShine.value.trim();
        const style = this.textShineStyle.value;

        if (!text) {
            throw new Error('Please enter some text to shine up');
        }

        const stylePrompts = {
            professional: "Transform this text into a polished, professional version while maintaining the core message. Make it more eloquent, clear, and impactful.",
            creative: "Rewrite this text with creative flair, using vivid language, metaphors, and engaging expressions that capture attention.",
            fun: "Make this text fun, playful, and energetic. Add humor, excitement, and personality while keeping the main message intact.",
            elegant: "Transform this text into an elegant, refined version using sophisticated vocabulary and graceful phrasing.",
            bold: "Rewrite this text to be bold, attention-grabbing, and powerful. Make it command attention and inspire action."
        };

        const completion = await websim.chat.completions.create({
            messages: [
                {
                    role: "system",
                    content: `You are a master wordsmith who specializes in transforming ordinary text into shiny, polished versions. ${stylePrompts[style]} Always maintain the original intent and key information.`
                },
                {
                    role: "user",
                    content: `Transform this text: "${text}"`
                }
            ]
        });

        return {
            type: 'text',
            original: text,
            shined: completion.content,
            style: style
        };
    }

    async shineImage() {
        if (!this.uploadedImage) {
            throw new Error('Please upload an image first');
        }

        const style = this.imageShineStyle.value;

        // Convert image to base64
        const reader = new FileReader();
        const imageDataUrl = await new Promise((resolve) => {
            reader.onload = () => resolve(reader.result);
            reader.readAsDataURL(this.uploadedImage);
        });

        const stylePrompts = {
            enhance: "Enhance this image with better lighting, colors, and overall quality while keeping it natural",
            artistic: "Transform this image into an artistic masterpiece with painterly effects and creative styling",
            vintage: "Apply a beautiful vintage filter with warm tones and classic photography aesthetics",
            modern: "Add a modern, sleek glow with contemporary digital effects and polished finish",
            fantasy: "Transform this image with magical, fantasy elements and ethereal lighting effects"
        };

        // Generate enhanced image
        const result = await websim.imageGen({
            prompt: `${stylePrompts[style]}. Make it visually stunning and professionally polished.`,
            image_inputs: [{ url: imageDataUrl }]
        });

        return {
            type: 'image',
            original: imageDataUrl,
            shined: result.url,
            style: style
        };
    }

    async shineIdea() {
        const idea = this.ideaToShine.value.trim();
        const style = this.ideaShineStyle.value;

        if (!idea) {
            throw new Error('Please enter an idea to develop');
        }

        const stylePrompts = {
            expand: "Take this idea and expand it into a comprehensive, well-developed concept with detailed explanations, potential applications, and implementation strategies.",
            innovate: "Add innovative twists, cutting-edge technology integration, and creative solutions to make this idea more unique and forward-thinking.",
            simplify: "Simplify this idea to its core essence, making it more focused, actionable, and easy to understand and execute.",
            monetize: "Analyze this idea for business potential, revenue streams, market opportunities, and practical ways to turn it into a profitable venture.",
            gamify: "Transform this idea by adding game-like elements, fun interactions, rewards, and engaging mechanics that make it more enjoyable and addictive."
        };

        const completion = await websim.chat.completions.create({
            messages: [
                {
                    role: "system",
                    content: `You are a creative innovation consultant who transforms ideas into their most shiny, polished versions. ${stylePrompts[style]} Provide actionable insights and concrete suggestions.`
                },
                {
                    role: "user",
                    content: `Transform this idea: "${idea}"`
                }
            ]
        });

        return {
            type: 'idea',
            original: idea,
            shined: completion.content,
            style: style
        };
    }

    displayShineResult(result) {
        let outputHtml = '';

        if (result.type === 'text' || result.type === 'idea') {
            outputHtml = `
                <div class="shine-result">
                    <div class="result-header">
                        <h3> Shined ${result.type.charAt(0).toUpperCase() + result.type.slice(1)}</h3>
                        <span class="result-style">${this.getStyleLabel(result.style)}</span>
                    </div>

                    <div class="before-after">
                        <div class="before-section">
                            <h4>Before</h4>
                            <div class="content-box original">${result.original}</div>
                        </div>

                        <div class="shine-arrow">✨➡️✨</div>

                        <div class="after-section">
                            <h4>After</h4>
                            <div class="content-box shined">${result.shined}</div>
                        </div>
                    </div>

                    <div class="result-actions">
                        <button class="copy-result-btn" onclick="this.copyToClipboard('${result.shined.replace(/'/g, "\\\\'")}')">
                            📋 Copy Result
                        </button>
                        <button class="regenerate-btn" onclick="this.generateShine()">
                            🔄 Try Another Style
                        </button>
                        <button class="share-result-btn" onclick="this.shareResult()">
                            📤 Share This Shine
                        </button>
                    </div>
                </div>
            `;
        } else if (result.type === 'image') {
            outputHtml = `
                <div class="shine-result">
                    <div class="result-header">
                        <h3> Shined Image</h3>
                        <span class="result-style">${this.getStyleLabel(result.style)}</span>
                    </div>

                    <div class="image-before-after">
                        <div class="image-comparison">
                            <div class="image-before">
                                <h4>Before</h4>
                                <img src="${result.original}" alt="Original" class="comparison-image">
                            </div>

                            <div class="shine-arrow">✨➡️✨</div>

                            <div class="image-after">
                                <h4>After</h4>
                                <img src="${result.shined}" alt="Enhanced" class="comparison-image">
                            </div>
                        </div>
                    </div>

                    <div class="result-actions">
                        <button class="download-image-btn" onclick="this.downloadImage('${result.shined}')">
                            📥 Download Enhanced
                        </button>
                        <button class="regenerate-btn" onclick="this.generateShine()">
                            🔄 Try Another Style
                        </button>
                        <button class="share-result-btn" onclick="this.shareResult()">
                            📤 Share This Shine
                        </button>
                    </div>
                </div>
            `;
        }

        this.shineOutput.innerHTML = outputHtml;
    }

    getStyleLabel(style) {
        const labels = {
            professional: '✨ Professional',
            creative: '🎨 Creative',
            fun: '🎉 Fun',
            elegant: '💎 Elegant',
            bold: '🔥 Bold',
            enhance: '✨ Enhanced',
            artistic: '🎨 Artistic',
            vintage: '📷 Vintage',
            modern: '🔮 Modern',
            fantasy: '🌟 Fantasy',
            expand: '🚀 Expanded',
            innovate: '💡 Innovative',
            simplify: '🎯 Simplified',
            monetize: '💰 Monetized',
            gamify: '🎮 Gamified'
        };
        return labels[style] || style;
    }

    async copyToClipboard(text) {
        try {
            await navigator.clipboard.writeText(text);
            this.showSuccess('Copied to clipboard! ✨');
        } catch (error) {
            this.showError('Failed to copy to clipboard');
        }
    }

    downloadImage(url) {
        const link = document.createElement('a');
        link.href = url;
        link.download = 'shiny-enhanced-image.png';
        link.click();
        this.showSuccess('Image download started! 📥');
    }

    shareResult() {
        if (navigator.share) {
            navigator.share({
                title: 'Check out my Shiny creation!',
                text: 'I just used the Shiny Generator to transform my content!',
                url: window.location.href
            });
        } else {
            this.copyToClipboard(window.location.href);
            this.showSuccess('Link copied to clipboard for sharing! 📤');
        }
    }

    showError(message) {
        this.shineOutput.innerHTML = `
            <div style="text-align: center; padding: 2rem; color: #f87171;">
                <div style="font-size: 2rem; margin-bottom: 1rem;">❌</div>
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
    new ShinyGeneratorTool();
});