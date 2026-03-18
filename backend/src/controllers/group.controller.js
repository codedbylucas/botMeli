const prisma = require('../prisma');

const getAll = async (req, res) => {
    const groups = await prisma.group.findMany({
        orderBy: { name: 'asc' }
    });
    res.json(groups);
};

const create = async (req, res) => {
    const { name, jid, active } = req.body;
    try {
        const group = await prisma.group.create({
            data: { name, jid, active: active !== undefined ? active : true }
        });
        res.json(group);
    } catch (err) {
        res.status(400).json({ error: 'JID already exists' });
    }
};

const update = async (req, res) => {
    const { id } = req.params;
    const { name, jid, active } = req.body;
    const group = await prisma.group.update({
        where: { id },
        data: { name, jid, active }
    });
    res.json(group);
};

const remove = async (req, res) => {
    const { id } = req.params;
    await prisma.group.delete({ where: { id } });
    res.json({ success: true });
};

module.exports = { getAll, create, update, remove };
