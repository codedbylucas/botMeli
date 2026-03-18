const { Queue, Worker } = require('bullmq');
const IORedis = require('ioredis');
const prisma = require('../prisma');
const { WhatsAppService } = require('./whatsapp.service');

const connection = new IORedis(process.env.REDIS_URL || 'redis://127.0.0.1:6379', {
    maxRetriesPerRequest: null
});

const offerQueue = new Queue('offers', { connection });

const offerWorker = new Worker('offers', async job => {
    const { offerId } = job.data;
    console.log(`Processing scheduled offer ${offerId}`);

    const offer = await prisma.offer.findUnique({
        where: { id: offerId },
        include: { targets: { include: { group: true } }, template: true }
    });

    if (!offer || offer.status !== 'SCHEDULED') return;

    let templateContent = offer.template?.content ||
        "📦 {title}\n\n❌ De: {priceOld}\n✅ Por apenas: {priceCurrent}\n📉 Desconto: {discount}\n\n🛒 COMPRE AGORA PELO LINK:\n{link}";

    const message = templateContent
        .replace('{title}', offer.title)
        .replace('{priceOld}', offer.priceOld || '---')
        .replace('{priceCurrent}', offer.priceCurrent)
        .replace('{discount}', offer.discount || '---')
        .replace('{link}', offer.link);

    for (const target of offer.targets) {
        if (!target.group.active) continue;
        try {
            await WhatsAppService.sendMessage(target.group.jid, message, offer.imageUrl);
            await prisma.offerTarget.update({
                where: { id: target.id },
                data: { status: 'SENT', sentAt: new Date() }
            });
        } catch (err) {
            await prisma.offerTarget.update({
                where: { id: target.id },
                data: { status: 'ERROR', errorMessage: err.message }
            });
        }
    }

    await prisma.offer.update({
        where: { id: offerId },
        data: { status: 'SENT' }
    });
}, { connection });

class JobService {
    static async scheduleOffer(offerId, scheduledAt) {
        const delay = new Date(scheduledAt).getTime() - Date.now();
        if (delay <= 0) return;

        await offerQueue.add('send-offer', { offerId }, { delay, jobId: `offer-${offerId}` });
    }

    static async cancelSchedule(offerId) {
        const job = await offerQueue.getJob(`offer-${offerId}`);
        if (job) await job.remove();
    }
}

module.exports = { JobService };
