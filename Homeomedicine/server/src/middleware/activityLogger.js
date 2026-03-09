const prisma = require('../config/prisma');

const activityLogger = async (req, res, next) => {
    // Store original res.json to intercept it
    const originalJson = res.json.bind(res);

    res.json = function (data) {
        // Log after response is sent
        if (req.user && req.path && !req.path.includes('/health')) {
            logActivity({
                userId: req.user.id,
                action: req.method + ' ' + req.path,
                description: `${req.method} request to ${req.path}`,
                ipAddress: req.ip,
                userAgent: req.headers['user-agent']
            }).catch(console.error);
        }
        return originalJson(data);
    };

    next();
};

async function logActivity(data) {
    try {
        await prisma.activityLog.create({
            data: {
                userId: data.userId || null,
                action: data.action,
                entity: data.entity || null,
                entityId: data.entityId || null,
                description: data.description,
                ipAddress: data.ipAddress || null,
                userAgent: data.userAgent || null
            }
        });
    } catch (error) {
        console.error('Error logging activity:', error);
    }
}

module.exports = { activityLogger, logActivity };
