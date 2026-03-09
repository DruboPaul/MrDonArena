const prisma = require('../config/prisma');

// Get all medicines
exports.getAllMedicines = async (req, res) => {
    try {
        const { page = 1, limit = 50, letter, search } = req.query;

        const where = {
            isActive: true
        };

        if (letter) {
            where.name = { startsWith: letter };
        }

        if (search) {
            where.name = { contains: search, mode: 'insensitive' };
        }

        const medicines = await prisma.medicine.findMany({
            where,
            orderBy: { name: 'asc' },
            skip: (page - 1) * limit,
            take: parseInt(limit)
        });

        const total = await prisma.medicine.count({ where });

        res.json({
            medicines,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total,
                pages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        console.error('Get medicines error:', error);
        res.status(500).json({ error: 'Failed to fetch medicines' });
    }
};

// Search medicines
exports.searchMedicines = async (req, res) => {
    try {
        const { q } = req.query;

        const medicines = await prisma.medicine.findMany({
            where: {
                isActive: true,
                OR: [
                    { name: { contains: q, mode: 'insensitive' } },
                    { nameBangla: { contains: q, mode: 'insensitive' } }
                ]
            },
            orderBy: { name: 'asc' },
            take: 20
        });

        res.json(medicines);
    } catch (error) {
        res.status(500).json({ error: 'Search failed' });
    }
};

// Get potency pricing
exports.getPotencyPricing = async (req, res) => {
    try {
        const pricing = await prisma.potencyPricing.findMany();

        // Sort numerically (M/1, M/2, ... M/80)
        const sortedPricing = pricing.sort((a, b) => {
            const numA = parseInt(a.potency.replace('M/', ''));
            const numB = parseInt(b.potency.replace('M/', ''));
            return numA - numB;
        });

        res.json(sortedPricing);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch pricing' });
    }
};

// Create medicine (admin only)
exports.createMedicine = async (req, res) => {
    try {
        const { name, nameBangla, description } = req.body;

        const medicine = await prisma.medicine.create({
            data: { name, nameBangla, description }
        });

        res.status(201).json(medicine);
    } catch (error) {
        if (error.code === 'P2002') {
            return res.status(400).json({ error: 'Medicine already exists' });
        }
        res.status(500).json({ error: 'Create failed' });
    }
};

// Update medicine (admin only)
exports.updateMedicine = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, nameBangla, description, isActive } = req.body;

        const medicine = await prisma.medicine.update({
            where: { id },
            data: { name, nameBangla, description, isActive }
        });

        res.json(medicine);
    } catch (error) {
        res.status(500).json({ error: 'Update failed' });
    }
};

// Delete medicine (admin only)
exports.deleteMedicine = async (req, res) => {
    try {
        const { id } = req.params;

        await prisma.medicine.delete({ where: { id } });

        res.json({ message: 'Medicine deleted' });
    } catch (error) {
        res.status(500).json({ error: 'Delete failed' });
    }
};

// Bulk create medicines (admin only)
exports.bulkCreateMedicines = async (req, res) => {
    try {
        const { medicines } = req.body; // Array of {name, nameBangla, description}

        const created = await prisma.medicine.createMany({
            data: medicines,
            skipDuplicates: true
        });

        res.status(201).json({
            message: `${created.count} medicines created`,
            count: created.count
        });
    } catch (error) {
        res.status(500).json({ error: 'Bulk create failed' });
    }
};

// Update potency pricing (admin only)
exports.updatePotencyPricing = async (req, res) => {
    try {
        const { potency } = req.params;
        const { price } = req.body;

        const pricing = await prisma.potencyPricing.upsert({
            where: { potency },
            update: { price: parseFloat(price) },
            create: { potency, price: parseFloat(price) }
        });

        res.json(pricing);
    } catch (error) {
        res.status(500).json({ error: 'Update failed' });
    }
};

// Generate Catalog PDF
exports.generateCatalogPDF = async (req, res) => {
    try {
        const PDFDocument = require('pdfkit');
        const doc = new PDFDocument({ margin: 50, size: 'A4' });

        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', 'attachment; filename=BS_Homeopathic_Catalogue.pdf');
        doc.pipe(res);

        // Header
        doc.fillColor('#059669').fontSize(24).font('Helvetica-Bold').text('B. S. Homeopathic Centre', { align: 'center' });
        doc.fillColor('#4b5563').fontSize(12).font('Helvetica').text('Medical Inventory Catalogue', { align: 'center' });
        doc.moveDown(2);

        const medicines = await prisma.medicine.findMany({
            where: { isActive: true },
            orderBy: { name: 'asc' }
        });

        // Table Header
        const startX = 50;
        let currentY = doc.y;

        doc.fillColor('#f9fafb').rect(startX, currentY, 500, 25).fill();
        doc.fillColor('#111827').fontSize(10).font('Helvetica-Bold');
        doc.text('SL', startX + 10, currentY + 7);
        doc.text('Medicine Name', startX + 50, currentY + 7);
        doc.text('Available Potencies', startX + 300, currentY + 7);

        currentY += 25;
        doc.moveDown(0.5);

        // Items
        doc.fillColor('#374151').font('Helvetica').fontSize(9);
        medicines.forEach((med, index) => {
            // Check page break
            if (currentY > 750) {
                doc.addPage();
                currentY = 50;

                // Redraw table header on new page
                doc.fillColor('#f9fafb').rect(startX, currentY, 500, 25).fill();
                doc.fillColor('#111827').fontSize(10).font('Helvetica-Bold');
                doc.text('SL', startX + 10, currentY + 7);
                doc.text('Medicine Name', startX + 50, currentY + 7);
                doc.text('Available Potencies', startX + 300, currentY + 7);
                currentY += 25;
            }

            // Zebra striping
            if (index % 2 === 0) {
                doc.fillColor('#fefefe').rect(startX, currentY, 500, 20).fill();
            }

            doc.fillColor('#374151').font('Helvetica');
            doc.text(`${index + 1}`, startX + 10, currentY + 5);
            doc.text(med.name, startX + 50, currentY + 5);
            doc.text('M/1 - M/80', startX + 300, currentY + 5);

            currentY += 20;
        });

        doc.end();
    } catch (error) {
        console.error('PDF Catalog error:', error);
        res.status(500).json({ error: 'Failed to generate catalog PDF' });
    }
};

// Generate Selection PDF (A4 compact 4-column manifest)
exports.generateSelectionPDF = async (req, res) => {
    try {
        const { items } = req.body;
        const PDFDocument = require('pdfkit');
        const doc = new PDFDocument({ margin: 40, size: 'A4' });

        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', 'attachment; filename=Medicine_Selection.pdf');
        doc.pipe(res);

        // A4: 595.28 x 841.89 pts, margins 40 each side => usable width = 515, usable height ~762
        const rowHeight = 18; // ~40 rows per page
        const colWidth = 128; // 4 columns in ~515 usable width
        const startX = 40;
        const pageBottom = 800; // safe bottom limit

        const drawHeader = () => {
            doc.fillColor('#059669').fontSize(18).font('Helvetica-Bold').text('B. S. Homeopathic Centre', { align: 'center' });
            doc.fillColor('#6b7280').fontSize(9).font('Helvetica').text('Selection Manifest', { align: 'center' });
            doc.moveDown(1);
        };

        const drawDramHeading = (dram, y, isContinued) => {
            const label = isContinued ? `${dram} Selections (Continued)` : `${dram} Selections`;
            // Draw lines on either side of heading
            const pageWidth = 555;
            doc.strokeColor('#d1fae5').lineWidth(0.5);
            doc.moveTo(startX, y + 6).lineTo(startX + 100, y + 6).stroke();
            doc.moveTo(pageWidth - 100, y + 6).lineTo(pageWidth, y + 6).stroke();
            // Heading text
            doc.fillColor('#059669').font('Helvetica-Bold').fontSize(9);
            doc.text(label.toUpperCase(), startX, y, { align: 'center', width: pageWidth - startX });
            return y + 20;
        };

        // Header
        drawHeader();
        let currentY = doc.y;

        // Group items by Dram
        const dramOptions = ["1/4 Dram", "1/2 Dram", "2/3 Dram", "1 Dram"];

        dramOptions.forEach(dram => {
            const itemsByDram = items
                .filter(item => item.dram === dram)
                .sort((a, b) => {
                    const nameComp = a.name.localeCompare(b.name);
                    if (nameComp !== 0) return nameComp;
                    const numA = parseInt(a.potency.replace('M/', '')) || 0;
                    const numB = parseInt(b.potency.replace('M/', '')) || 0;
                    return numA - numB;
                });

            if (itemsByDram.length === 0) return;

            // Check if we need a new page for the heading
            if (currentY > pageBottom - 60) {
                doc.addPage();
                drawHeader();
                currentY = doc.y;
            }

            // Draw Dram Heading
            currentY = drawDramHeading(dram, currentY, false);

            // Draw items in 4-column grid
            doc.font('Helvetica').fontSize(8.5);

            itemsByDram.forEach((item, index) => {
                const col = index % 4;
                if (col === 0 && index !== 0) {
                    currentY += rowHeight;
                }

                // Page break check
                if (currentY > pageBottom) {
                    doc.addPage();
                    drawHeader();
                    currentY = doc.y;
                    currentY = drawDramHeading(dram, currentY, true);
                    doc.font('Helvetica').fontSize(8.5);
                }

                const currentX = startX + (col * colWidth);

                // Medicine name in black
                doc.fillColor('#000000').font('Helvetica').fontSize(8.5);
                const nameText = item.name;
                const nameWidth = doc.widthOfString(nameText);
                doc.text(nameText, currentX, currentY, { lineBreak: false });

                // Potency in black bold
                doc.fillColor('#000000').font('Helvetica-Bold').fontSize(8.5);
                doc.text(` ${item.potency}`, currentX + nameWidth, currentY, {
                    width: colWidth - nameWidth - 5,
                    lineBreak: false
                });
            });

            currentY += rowHeight + 20; // spacing after section
        });

        doc.end();
    } catch (error) {
        console.error('Selection PDF error:', error);
        res.status(500).json({ error: 'Failed to generate selection PDF' });
    }
};
