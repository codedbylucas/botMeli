const prisma = require('../prisma');
const { WhatsAppService } = require('../services/whatsapp.service');

const getStats = async (req, res) => {
    const totalOffers = await prisma.offer.count();
    const totalGroups = await prisma.group.count();
    const totalSends = await prisma.offerTarget.count({ where: { status: 'SENT' } });
    const waStatus = WhatsAppService.getStatus().status;

    const recentOffers = await prisma.offer.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' }
    });

    const recentLogs = await prisma.offerTarget.findMany({
        take: 5,
        include: { group: true },
        orderBy: { createdAt: 'desc' }
    });

    res.json({
        totalOffers,
        totalGroups,
        totalSends,
        waStatus,
        recentOffers,
        recentLogs
    });
};

module.exports = { getStats };
