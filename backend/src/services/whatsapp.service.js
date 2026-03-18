const { Client, LocalAuth, MessageMedia } = require('whatsapp-web.js');
const qrcode = require('qrcode');
const prisma = require('../prisma');

class WhatsAppService {
    static client = null;
    static qrCode = null;
    static status = 'disconnected'; // disconnected, loading, qr, authenticated, ready

    static async init() {
        if (this.client) return;

        this.client = new Client({
            authStrategy: new LocalAuth({
                dataPath: './.wwebjs_auth'
            }),
            puppeteer: {
                args: ['--no-sandbox', '--disable-setuid-sandbox']
            }
        });

        this.client.on('qr', async (qr) => {
            this.status = 'qr';
            try {
                this.qrCode = await qrcode.toDataURL(qr);
                console.log('New QR Code generated');
            } catch (err) {
                console.error('Error generating QR code data URL', err);
            }
        });

        this.client.on('authenticated', () => {
            this.status = 'authenticated';
            this.qrCode = null;
            console.log('WhatsApp authenticated');
        });

        this.client.on('auth_failure', (msg) => {
            this.status = 'disconnected';
            console.error('WhatsApp auth failure', msg);
        });

        this.client.on('ready', () => {
            this.status = 'ready';
            console.log('WhatsApp client is ready');
        });

        this.client.on('disconnected', (reason) => {
            this.status = 'disconnected';
            console.log('WhatsApp client disconnected', reason);
        });

        try {
            this.status = 'loading';
            await this.client.initialize();
        } catch (err) {
            this.status = 'disconnected';
            console.error('Error initializing WhatsApp client', err);
        }
    }

    static getStatus() {
        return {
            status: this.status,
            qrCode: this.qrCode
        };
    }

    static async sendMessage(chatId, content, imageUrl = null) {
        if (this.status !== 'ready') {
            throw new Error('WhatsApp client is not ready');
        }

        try {
            if (imageUrl) {
                try {
                    const media = await MessageMedia.fromUrl(imageUrl);
                    return await this.client.sendMessage(chatId, media, { caption: content });
                } catch (mediaErr) {
                    console.error('Error sending image, falling back to text', mediaErr);
                    return await this.client.sendMessage(chatId, content);
                }
            }
            return await this.client.sendMessage(chatId, content);
        } catch (err) {
            console.error(`Error sending message to ${chatId}`, err);
            throw err;
        }
    }

    static async logout() {
        if (this.client) {
            try {
                await this.client.logout();
            } catch (err) {
                console.error('Error during logout', err);
            }
            this.status = 'disconnected';
            this.qrCode = null;
        }
    }

    static async restart() {
        if (this.client) {
            try {
                await this.client.destroy();
            } catch (err) {
                console.error('Error destroying client', err);
            }
            this.client = null;
        }
        this.qrCode = null;
        return this.init();
    }
}

module.exports = { WhatsAppService };
