const prisma = require('../prisma');

const getSystemLogs = async (req, res) => {
    const logs = await prisma.systemLog.findMany({
        orderBy: { createdAt: 'desc' },
        take: 100
    });
    res.json(logs);
};

const getSendLogs = async (req, res) => {
    const logs = await prisma.offerTarget.findMany({
        include: { offer: true, group: true },
        orderBy: { createdAt: 'desc' },
        take: 100
    });
    res.json(logs);
};

module.exports = { getSystemLogs, getSendLogs };
