const prisma = require('../config/prisma');

// Get all Dram pricing ranges
exports.getAllDramPricing = async (req, res) => {
    try {
        const pricing = await prisma.dramPricing.findMany({
            orderBy: {
                potencyStart: 'asc'
            }
        });
        res.json(pricing);
    } catch (error) {
        console.error('Get Dram pricing error:', error);
        res.status(500).json({ error: 'Failed to fetch Dram pricing' });
    }
};

// Create or update a pricing range
exports.upsertDramPricing = async (req, res) => {
    try {
        const { id, potencyStart, potencyEnd, quarterPrice, halfPrice, onePrice } = req.body;

        const data = {
            potencyStart: parseInt(potencyStart),
            potencyEnd: parseInt(potencyEnd),
            quarterPrice: parseFloat(quarterPrice),
            halfPrice: parseFloat(halfPrice),
            onePrice: parseFloat(onePrice)
        };

        let pricing;
        if (id) {
            pricing = await prisma.dramPricing.update({
                where: { id },
                data
            });
        } else {
            pricing = await prisma.dramPricing.create({
                data
            });
        }

        res.json(pricing);
    } catch (error) {
        console.error('Upsert Dram pricing error:', error);
        res.status(500).json({ error: 'Failed to save Dram pricing' });
    }
};

// Delete a pricing range
exports.deleteDramPricing = async (req, res) => {
    try {
        const { id } = req.params;
        await prisma.dramPricing.delete({
            where: { id }
        });
        res.json({ message: 'Pricing range deleted' });
    } catch (error) {
        console.error('Delete Dram pricing error:', error);
        res.status(500).json({ error: 'Failed to delete Dram pricing' });
    }
};
