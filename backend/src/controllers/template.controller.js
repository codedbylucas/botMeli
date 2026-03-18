const prisma = require('../prisma');

const getAll = async (req, res) => {
    const templates = await prisma.template.findMany({
        orderBy: { name: 'asc' }
    });
    res.json(templates);
};

const create = async (req, res) => {
    const { name, content } = req.body;
    const template = await prisma.template.create({
        data: { name, content }
    });
    res.json(template);
};

const update = async (req, res) => {
    const { id } = req.params;
    const { name, content } = req.body;
    const template = await prisma.template.update({
        where: { id },
        data: { name, content }
    });
    res.json(template);
};

const remove = async (req, res) => {
    const { id } = req.params;
    await prisma.template.delete({ where: { id } });
    res.json({ success: true });
};

module.exports = { getAll, create, update, remove };
