const prisma = require('../prisma');
const { ScrapingService } = require('../services/scraping.service');
const { WhatsAppService } = require('../services/whatsapp.service');

const getAll = async (req, res) => {
    const offers = await prisma.offer.findMany({
        include: { targets: { include: { group: true } }, template: true },
        orderBy: { createdAt: 'desc' }
    });
    res.json(offers);
};

const scrapeLink = async (req, res) => {
    const { url } = req.body;
    const metadata = await ScrapingService.fetchMetadata(url);
    res.json(metadata);
};

const create = async (req, res) => {
    try {
        const {
            link, title, priceOld, priceCurrent, discount,
            imageUrl, category, messageComplement,
            templateId, groupIds, scheduledAt
        } = req.body;

        const offer = await prisma.offer.create({
            data: {
                link,
                title,
                priceOld: priceOld || null,
                priceCurrent,
                discount: discount || null,
                imageUrl: imageUrl || null,
                category: category || null,
                messageComplement: messageComplement || null,
                templateId: templateId || null, // Ensure empty string becomes null
                status: scheduledAt ? 'SCHEDULED' : 'DRAFT',
                scheduledAt: scheduledAt ? new Date(scheduledAt) : null,
                targets: {
                    create: (groupIds || []).map(groupId => ({ groupId }))
                }
            },
            include: { targets: true }
        });

        res.json(offer);
    } catch (err) {
        console.error('Error creating offer:', err);
        res.status(500).json({ error: err.message });
    }
};

const sendNow = async (req, res) => {
    try {
        const { id } = req.params;
        const offer = await prisma.offer.findUnique({
            where: { id },
            include: { targets: { include: { group: true } }, template: true }
        });

        if (!offer) return res.status(404).json({ error: 'Offer not found' });

        let templateContent = offer.template?.content ||
            "📦 {title}\n\n❌ De: {priceOld}\n✅ Por apenas: {priceCurrent}\n📉 Desconto: {discount}\n\n🛒 COMPRE AGORA PELO LINK:\n{link}";

        const message = templateContent
            .replace('{title}', offer.title)
            .replace('{priceOld}', offer.priceOld || '---')
            .replace('{priceCurrent}', offer.priceCurrent)
            .replace('{discount}', offer.discount || '---')
            .replace('{link}', offer.link);

        const results = [];

        for (const target of offer.targets) {
            if (!target.group.active) continue;

            try {
                await WhatsAppService.sendMessage(target.group.jid, message, offer.imageUrl);
                await prisma.offerTarget.update({
                    where: { id: target.id },
                    data: { status: 'SENT', sentAt: new Date() }
                });
                results.push({ groupId: target.groupId, status: 'success' });
            } catch (err) {
                await prisma.offerTarget.update({
                    where: { id: target.id },
                    data: { status: 'ERROR', errorMessage: err.message }
                });
                results.push({ groupId: target.groupId, status: 'error', message: err.message });
            }
        }

        await prisma.offer.update({
            where: { id },
            data: { status: 'SENT' }
        });

        res.json(results);
    } catch (err) {
        console.error('Error sending offer:', err);
        res.status(500).json({ error: err.message });
    }
};

const remove = async (req, res) => {
    const { id } = req.params;
    await prisma.offer.delete({ where: { id } });
    res.json({ success: true });
};

module.exports = { getAll, scrapeLink, create, sendNow, remove };
