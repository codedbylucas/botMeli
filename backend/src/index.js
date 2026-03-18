require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { WhatsAppService } = require('./services/whatsapp.service');
const routes = require('./routes');

const app = express();
const port = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Initialize WhatsApp Service
WhatsAppService.init();

// API Routes
app.use('/api', routes);

app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date() });
});

app.listen(port, () => {
    console.log(`Server running on port ${port}`);
});
