const bcrypt = require('bcrypt');
const prisma = require('../config/prisma');

async function seed() {
    try {
        console.log('🌱 Seeding database...');

        // Create admin user
        const hashedPassword = await bcrypt.hash('admin123', 10);

        const admin = await prisma.user.upsert({
            where: { email: 'drubo.paul.research@gmail.com' },
            update: {
                phone: '01856365064',
                name: 'Admin'
            },
            create: {
                email: 'drubo.paul.research@gmail.com',
                phone: '01856365064',
                password: hashedPassword,
                name: 'Admin',
                role: 'ADMIN',
                isActive: true
            }
        });

        console.log('✅ Admin user created: drubo.paul.research@gmail.com / admin123');

        // Create potencies M/1 to M/80
        const potencies = [];
        for (let i = 1; i <= 80; i++) {
            potencies.push({ potency: `M/${i}`, price: 10 + i }); // Base price 10 + sequence
        }

        for (const p of potencies) {
            await prisma.potencyPricing.upsert({
                where: { potency: p.potency },
                update: { price: p.price },
                create: p
            });
        }

        console.log('✅ Potencies M/1 to M/80 created');

        // Create initial Dram pricing ranges
        await prisma.dramPricing.deleteMany({});
        const dramPricings = [];

        // Baseline: M/1-M/5 -> 27, 45, 80
        // We'll increment by +1 for every 5 potencies for Quarter, +2 for Half, +3 for One
        for (let i = 1; i <= 80; i += 5) {
            const rangeIndex = Math.floor((i - 1) / 5);
            dramPricings.push({
                potencyStart: i,
                potencyEnd: Math.min(i + 4, 80),
                quarterPrice: 27 + rangeIndex,
                halfPrice: 45 + (rangeIndex * 2),
                onePrice: 80 + (rangeIndex * 3)
            });
        }

        for (const dp of dramPricings) {
            await prisma.dramPricing.create({
                data: dp
            });
        }

        console.log('✅ Dram pricing ranges created');

        const medicines = [
            // A
            "Abies Can", "Abies Nigra", "Abroma Aug.", "Abroma Rad", "Abrotanum", "Absinthium", "Acalypha Ind",
            "Acid Acetic", "Acid Benz", "Acid Carb", "Acid Chryso", "Acid Chrom", "Acid Fluor", "Acid Gallic",
            "Acid Hydro", "Acid Lactic", "Acid Mur", "Acid Nitric", "Acid Oxalic", "Acid Phos", "Acid Picric",
            "Acid Salicy", "Acid Uric", "Aconit Nap", "Aconit Radix", "Aconit Ferox", "Actaea Spic", "Adonis Ver",
            "Adrenalin", "Aegle Folia", "Aesculus Hip", "Aethusa Cyn", "Agaricus Mus", "Agnus Cast", "Agraphis Meal",
            "Alfalfa", "Albumen", "Allium Sativa", "Alnus Rub", "Aloe Soc", "Alumen", "Alumina", "Ammon Caust",
            "Ammon Carb", "Ammon Mur", "Ammon Phos", "Amyl Nit", "Anacard Occi", "Anacard Ori", "Anagallis",
            "Angustura", "Anthracinum", "Antim Ars", "Antim Crud", "Antim Tart", "Antim Sulph", "Antipyrin",
            "Antifebrin", "Anthrakokali", "Apis Mel", "Apocynum Can", "Aralia Race", "Aranea Diad", "Arctium Lappa",
            "Argent Met", "Argent Nit", "Arjun", "Arnica Mont", "Arsenic Alb", "Arsenic Brom", "Arsenic Iod",
            "Arsenic Met", "Arsenic Sulp", "Ars Sulph Flav", "Ars Sulph Rub", "Artemisia Vul", "Arum Tri", "Arundo",
            "Asafoetida", "Asarum Euro", "Asclepias Cor", "Asoka", "Aspidosperma", "Asterias Rub", "Atista Ind",
            "Atista Rad", "Aurum Ars", "Aurum Iod", "Aurum Met", "Aurum Mur", "Aurum Mur Nat", "Avena Sat",
            "Aviaire", "Azadirach Ind",
            // B
            "Badiaga", "Balsamum Peru", "Baptisia Tinc", "Baryta Carb", "Baryta Iod", "Baryta Mur", "Basaka",
            "Belladona", "Bellis per", "Benzinum", "Berberis A", "Berberis Vul", "Bismuthum Met", "Blatta Ori",
            "Blumea Odo", "Borax", "Bothrops Lan", "Bovista", "Bromium", "Bryonia Alb", "Bufo Rana", "Buchi Oil",
            // C
            "Cactus Grandi", "Cadmium Sulph", "Caladium Seg", "Calcarea Acet", "Calcarea Ars", "Calcarea Carb",
            "Calcarea Fluor", "Calcarea H P", "Calcarea Iod", "Calcarea Phos", "Calcarea Pic", "Calcarea Sili",
            "Calcarea Sulph", "Calendula Off", "Calculi B", "Calotropis G", "Camphora", "Cannabis Indica",
            "Cannabis Sativa", "Cantharis", "Capsicum", "Carbo Ani", "Carbo Veg", "Carbo Sulp", "Carcinosin",
            "Carduus M", "Carica Papaya", "Carlsbad", "Cascara Sag", "Cassia Sop", "Caulophyllum", "Causticum",
            "Ceanothus A", "Cedron", "Cepalan Ind", "Cerium ox", "Chamomilla", "Chaparro Am", "Chelid M",
            "Chenopod A", "Chimaphila", "China", "Chin Ars", "Chin Sulph", "Chionanthus V", "Chirata",
            "Chloramphen", "Cholesterinum", "Cicuta Vir", "Cimex", "Cimicifuga", "Cina", "Cinnabaris",
            "Cistus Can", "Clematis Erecta", "Cobaltum M", "Cobra", "Coca", "Cocculus Indica", "Coccus Cacti",
            "Coffea Cruda", "Colchicum", "Collinsonia", "Colocynth", "Comocladia Dent", "Condurango",
            "Conium Mac", "Convallaria M", "Copaiva", "Corallium Rub", "Crataegus", "Crocus Sat", "Crotalus Horr",
            "Croton Tig", "Cuprum Ac", "Cuprum Ars", "Cuprum Met", "Cuprum Sulph", "Curare", "Cynondon D",
            "Cypripedium", "Cyclamen",
            // D
            "Daphne Ind", "Digitalis", "Dioscorea", "Diphtherinum", "Dolichos P", "Drosera", "Dulcamara",
            // E
            "Echinacea Ang", "Ecliptol Sol", "Elaps Cor", "Elaterium", "Equisetum", "Erigeron Can", "Eucalyptus G",
            "Eupator Perf", "Euphrasia off", "Euphorbium",
            // F
            "Fagopyrum", "Ferrum Ars", "Ferrum Iod", "Ferrum Met", "Ferrum Phos", "Ferrum Pic", "Fillxmas",
            "Formica R", "Fraxinus Am", "Fucus Ves",
            // G
            "Gambogia", "Galium Aparine", "Gelsemium", "Geranium M", "Ginseng", "Glonoine", "Gnaphalium",
            "Gossypium", "Graphites", "Granatum", "Gratiola", "Grindelia", "Guaiacum", "Gun powder", "Gymnema S",
            // H
            "Hamamelis", "Hecla Lava", "Helianthus", "Helleborus", "Helonias", "Hepar Sulph", "Hoang Nan",
            "Hydrastis Can", "Hydrastis Mur", "Hydrastinum M", "Hydrocotyle", "Hyoscyamus", "Hypericum",
            // I
            "Iberis", "Ignatia", "Indigo", "Influenzinum", "Insulin", "Iodium", "Iodoformum", "Ipecac",
            "Iris Tenax", "Iris Vers",
            // J
            "Jaborandi", "Jalapa", "Jatropha", "Jonosia As", "Justisia",
            // K
            "Kali Ars", "Kali Bich", "Kali Brom", "Kali Carb", "Kali Chlor", "Kali Cyan", "Kali Iod", "Kali Mur",
            "Kali Nit", "Kali Phos", "Kali Sulph", "Kalmegh", "Kalmia Lat", "Kreosotum",
            // L
            "Lac Can", "Lac Defl", "Lachesis", "Lacnanth T", "Lapis A/b", "Lathyrus Sat", "Laurocerasus",
            "Ledum Pal", "Lemna Minor", "Leucus Asp", "Leptandra V", "Lithium Carb"
        ].map(name => ({ name }));

        for (const m of medicines) {
            await prisma.medicine.upsert({
                where: { name: m.name },
                update: {},
                create: m
            });
        }

        console.log('✅ Sample medicines created');

        // Create sample doctor
        const doctorPassword = await bcrypt.hash('doctor123', 10);

        await prisma.user.upsert({
            where: { email: 'doctor@example.com' },
            update: {},
            create: {
                email: 'doctor@example.com',
                phone: '01712345678',
                password: doctorPassword,
                name: 'Dr. Sadhan Chandra Paul',
                role: 'USER',
                district: 'Chittagong',
                upazila: 'Shariatpur',
                address: '320/37, Puratan Godar, Shariatpur Upazila Market',
                isActive: true
            }
        });

        console.log('✅ Sample doctor created: doctor@example.com / doctor123');

        console.log('🎉 Database seeding completed!');
        process.exit(0);
    } catch (error) {
        console.error('❌ Seeding error:', error);
        process.exit(1);
    }
}

seed();
