const { WhatsAppService } = require('../services/whatsapp.service');

const getStatus = (req, res) => {
    res.json(WhatsAppService.getStatus());
};

const logout = async (req, res) => {
    await WhatsAppService.logout();
    res.json({ success: true });
};

const reconnect = async (req, res) => {
    WhatsAppService.restart(); // Don't await fully to avoid timeout
    res.json({ success: true, message: 'Reconnecting...' });
};

module.exports = { getStatus, logout, reconnect };
