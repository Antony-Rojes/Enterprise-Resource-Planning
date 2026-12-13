/* In-Memory Sample State Factory (Resets cleanly on every page refresh; no browser storage used) */
(function () {
  function createInitialState() {
    var today = '2026-12-12';
    return {
      today: today,
      company: {
        name: 'Headway Construction',
        domain: 'headwayconstruction.com',
        defaultLanguage: 'en',
        autoApproveLimit: 500,
        dailyAutoApproveCap: 1500,
        managerApprovalLimit: 25000,
        otMultiplier: 2,
        gstDefaultRate: 18
      },
      sites: [
        { id: 'S1', code: 'HW-S01', name: 'Site 1 Road Work', location: 'NH-47 Bypass, Coimbatore', tenderValue: 4850000, startDate: '2026-09-01', status: 'Active', engineerId: 'U1', isPaverUnit: false, budgetCost: 4100000 },
        { id: 'S2', code: 'HW-S02', name: 'Site 2 School Building', location: 'RS Puram Govt High School', tenderValue: 6200000, startDate: '2026-10-10', status: 'Active', engineerId: 'U1', isPaverUnit: false, budgetCost: 5250000 },
        { id: 'S3', code: 'HW-S03', name: 'Site 3 Drain Work', location: 'Avinashi Stormwater Canal', tenderValue: 3400000, startDate: '2026-11-01', status: 'Active', engineerId: 'U2', isPaverUnit: false, budgetCost: 2900000 },
        { id: 'S4', code: 'HW-S04', name: 'Site 4 Bridge Approach', location: 'Noyyal River Culvert Sec-B', tenderValue: 8500000, startDate: '2026-11-15', status: 'Active', engineerId: 'U2', isPaverUnit: false, budgetCost: 7200000 },
        { id: 'SP', code: 'HW-PU1', name: 'Paver Unit', location: 'Neelambur Plant Yard', tenderValue: 0, startDate: '2026-01-01', status: 'Active', engineerId: 'U5', isPaverUnit: true, budgetCost: 0 }
      ],
      users: [
        { id: 'U1', name: 'Arun K', email: 'engineer@headway.demo', phone: '98422 11001', role: 'Engineer', sites: ['S1', 'S2'], siteStartDates: { S1: '2026-09-01', S2: '2026-10-10' }, password: 'Demo@123', status: 'Active', monthlySalary: 38000 },
        { id: 'U2', name: 'Karthik P', email: 'engineer2@headway.demo', phone: '98422 11002', role: 'Engineer', sites: ['S3', 'S4'], siteStartDates: { S3: '2026-11-01', S4: '2026-11-15' }, password: 'Demo@123', status: 'Active', monthlySalary: 36000 },
        { id: 'U3', name: 'Priya S', email: 'manager@headway.demo', phone: '98422 11003', role: 'Manager', sites: ['S1', 'S2', 'S3', 'S4', 'SP'], siteStartDates: {}, password: 'Demo@123', status: 'Active', monthlySalary: 62000 },
        { id: 'U4', name: 'Meena R', email: 'accounts@headway.demo', phone: '98422 11004', role: 'Accountant', sites: ['S1', 'S2', 'S3', 'S4', 'SP'], siteStartDates: {}, password: 'Demo@123', status: 'Active', monthlySalary: 48000 },
        { id: 'U5', name: 'Divya M', email: 'office@headway.demo', phone: '98422 11005', role: 'Office', sites: ['S1', 'S2', 'S3', 'S4', 'SP'], siteStartDates: {}, password: 'Demo@123', status: 'Active', monthlySalary: 32000 },
        { id: 'U6', name: 'Suresh V', email: 'owner@headway.demo', phone: '98422 11006', role: 'Owner', sites: ['S1', 'S2', 'S3', 'S4', 'SP'], siteStartDates: {}, password: 'Demo@123', status: 'Active', monthlySalary: 0 },
        { id: 'U7', name: 'Reflex Admin', email: 'superadmin@reflexlabs.demo', phone: '98422 99000', role: 'SuperAdmin', sites: [], siteStartDates: {}, password: 'Demo@123', status: 'Active', monthlySalary: 0 }
      ],
      categories: [
        { id: 'C1', name: 'Steel & Structural', subCategories: ['TMT Bars', 'Structural Sections'], active: true },
        { id: 'C2', name: 'Cement & Binders', subCategories: ['OPC / PPC', 'Admixtures & Pigments'], active: true },
        { id: 'C3', name: 'Aggregates & Earth', subCategories: ['Coarse Aggregate', 'Fine Aggregate & Fill'], active: true },
        { id: 'C4', name: 'Fuel & Consumables', subCategories: ['Diesel & Lubes'], active: true }
      ],
      materials: [
        { id: 'M1', categoryId: 'C2', subCategory: 'OPC / PPC', name: 'Cement OPC 53', spec: '50 kg Bag', unit: 'bags', hsn: '2523', gstRate: 28, minStock: 40, active: true },
        { id: 'M2', categoryId: 'C1', subCategory: 'TMT Bars', name: 'TMT Steel Bar', spec: '8 mm Fe500D', unit: 'kg', hsn: '7214', gstRate: 18, minStock: 500, active: true },
        { id: 'M3', categoryId: 'C1', subCategory: 'TMT Bars', name: 'TMT Steel Bar', spec: '10 mm Fe500D', unit: 'kg', hsn: '7214', gstRate: 18, minStock: 500, active: true },
        { id: 'M4', categoryId: 'C1', subCategory: 'TMT Bars', name: 'TMT Steel Bar', spec: '12 mm Fe500D', unit: 'kg', hsn: '7214', gstRate: 18, minStock: 600, active: true },
        { id: 'M5', categoryId: 'C1', subCategory: 'Structural Sections', name: 'MS Channel', spec: '100 x 50 mm', unit: 'kg', hsn: '7216', gstRate: 18, minStock: 200, active: true },
        { id: 'M6', categoryId: 'C1', subCategory: 'Structural Sections', name: 'MS Angle', spec: '50 x 50 x 6 mm', unit: 'kg', hsn: '7216', gstRate: 18, minStock: 200, active: true },
        { id: 'M7', categoryId: 'C1', subCategory: 'Structural Sections', name: 'MS Sheet', spec: '3 mm HR Sheet', unit: 'kg', hsn: '7208', gstRate: 18, minStock: 150, active: true },
        { id: 'M8', categoryId: 'C1', subCategory: 'Structural Sections', name: 'MS Plate', spec: '12 mm Base Plate', unit: 'kg', hsn: '7208', gstRate: 18, minStock: 150, active: true },
        { id: 'M9', categoryId: 'C3', subCategory: 'Coarse Aggregate', name: 'Coarse Aggregate', spec: '12 mm Blue Metal', unit: 'cft', hsn: '2517', gstRate: 5, minStock: 300, active: true },
        { id: 'M10', categoryId: 'C3', subCategory: 'Coarse Aggregate', name: 'Coarse Aggregate', spec: '20 mm Blue Metal', unit: 'cft', hsn: '2517', gstRate: 5, minStock: 400, active: true },
        { id: 'M11', categoryId: 'C3', subCategory: 'Fine Aggregate & Fill', name: 'M-Sand', spec: 'Double Washed', unit: 'cft', hsn: '2505', gstRate: 5, minStock: 350, active: true },
        { id: 'M12', categoryId: 'C3', subCategory: 'Fine Aggregate & Fill', name: 'Red Soil', spec: 'Compacted Embankment', unit: 'cft', hsn: '2505', gstRate: 5, minStock: 200, active: true },
        { id: 'M13', categoryId: 'C3', subCategory: 'Fine Aggregate & Fill', name: 'Gravel', spec: 'Sub-base Grade', unit: 'cft', hsn: '2517', gstRate: 5, minStock: 250, active: true },
        { id: 'M14', categoryId: 'C4', subCategory: 'Diesel & Lubes', name: 'Bulk Diesel', spec: 'HSD Site Barrel', unit: 'ltr', hsn: '2710', gstRate: 18, minStock: 200, active: true }
      ],
      vehicles: [
        { id: 'V1', number: 'TN-38-CQ-4102', type: 'Mixing Tipper', ownership: 'Owned', rentAmount: 0, siteId: 'S1', status: 'Active', insuranceDue: '2026-12-28', fitnessDue: '2027-04-15', permitDue: '2027-06-10', serviceDue: '2026-12-22', fuelNorm: '3.8 km/l' },
        { id: 'V2', number: 'TN-38-BK-8821', type: 'JCB 3DX', ownership: 'Rented', rentAmount: 12000, siteId: 'S1', status: 'Active', insuranceDue: '2027-03-10', fitnessDue: '2027-02-20', permitDue: '2027-08-01', serviceDue: '2027-01-18', fuelNorm: '5.5 l/hr' },
        { id: 'V3', number: 'TN-37-AP-1940', type: 'Tractor', ownership: 'Owned', rentAmount: 0, siteId: 'S2', status: 'Active', insuranceDue: '2027-05-12', fitnessDue: '2026-12-29', permitDue: '2027-03-14', serviceDue: '2027-01-25', fuelNorm: '4.2 l/hr' },
        { id: 'V4', number: 'TN-37-CR-5519', type: 'Concrete Mixer', ownership: 'Rented', rentAmount: 18500, siteId: 'S2', status: 'Broken Down', insuranceDue: '2027-02-19', fitnessDue: '2027-07-01', permitDue: '2027-09-01', serviceDue: '2026-12-15', fuelNorm: '4.0 l/hr' },
        { id: 'V5', number: 'TN-38-DM-3012', type: 'Mixing Tipper', ownership: 'Rented', rentAmount: 24000, siteId: 'S3', status: 'Active', insuranceDue: '2027-04-02', fitnessDue: '2027-05-19', permitDue: '2027-05-20', serviceDue: '2027-01-05', fuelNorm: '3.6 km/l' },
        { id: 'V6', number: 'TN-38-EL-7743', type: 'JCB 3DX', ownership: 'Owned', rentAmount: 0, siteId: 'S3', status: 'Active', insuranceDue: '2027-01-09', fitnessDue: '2027-08-12', permitDue: '2027-09-30', serviceDue: '2027-02-11', fuelNorm: '5.2 l/hr' },
        { id: 'V7', number: 'TN-66-AT-9084', type: 'Tractor', ownership: 'Rented', rentAmount: 15000, siteId: 'S4', status: 'Active', insuranceDue: '2027-06-22', fitnessDue: '2027-06-22', permitDue: '2027-06-22', serviceDue: '2027-01-28', fuelNorm: '4.5 l/hr' },
        { id: 'V8', number: 'TN-66-BP-2219', type: 'Concrete Mixer', ownership: 'Owned', rentAmount: 0, siteId: 'S4', status: 'Active', insuranceDue: '2027-03-30', fitnessDue: '2027-04-28', permitDue: '2027-07-14', serviceDue: '2026-12-20', fuelNorm: '3.9 l/hr' }
      ],
      workers: [
        { id: 'W1', name: 'Murugan S', trade: 'Mason', dailyRate: 1050, type: 'Direct', siteId: 'S1', welfareNo: 'TN-BOCW-44102', active: true },
        { id: 'W2', name: 'Selvam K', trade: 'Helper', dailyRate: 750, type: 'Direct', siteId: 'S1', welfareNo: 'TN-BOCW-44103', active: true },
        { id: 'W3', name: 'Rajan T', trade: 'Bar Bender', dailyRate: 950, type: 'Contractor', siteId: 'S1', welfareNo: '', active: true },
        { id: 'W4', name: 'Velu M', trade: 'Mason', dailyRate: 1100, type: 'Direct', siteId: 'S2', welfareNo: 'TN-BOCW-51021', active: true },
        { id: 'W5', name: 'Anand R', trade: 'Carpenter', dailyRate: 1000, type: 'Direct', siteId: 'S2', welfareNo: 'TN-BOCW-51022', active: true },
        { id: 'W6', name: 'Dinesh P', trade: 'Helper', dailyRate: 700, type: 'Contractor', siteId: 'S2', welfareNo: '', active: true },
        { id: 'W7', name: 'Senthil N', trade: 'Mason', dailyRate: 1050, type: 'Direct', siteId: 'S3', welfareNo: 'TN-BOCW-60211', active: true },
        { id: 'W8', name: 'Kumar V', trade: 'Drain Fitter', dailyRate: 900, type: 'Contractor', siteId: 'S3', welfareNo: '', active: true },
        { id: 'W9', name: 'Babu G', trade: 'Helper', dailyRate: 720, type: 'Direct', siteId: 'S3', welfareNo: 'TN-BOCW-60215', active: true },
        { id: 'W10', name: 'Mani C', trade: 'Bar Bender', dailyRate: 980, type: 'Contractor', siteId: 'S4', welfareNo: '', active: true },
        { id: 'W11', name: 'Prakash L', trade: 'Mason', dailyRate: 1100, type: 'Direct', siteId: 'S4', welfareNo: 'TN-BOCW-71900', active: true },
        { id: 'W12', name: 'Gopi R', trade: 'Helper', dailyRate: 750, type: 'Direct', siteId: 'S4', welfareNo: 'TN-BOCW-71901', active: true }
      ],
      suppliers: [
        { id: 'SUP1', name: 'Sri Balaji Cements', contact: '98430 44110 · Madurai', gstin: '33AABCS1429B1Z2', openingBalance: 0 },
        { id: 'SUP2', name: 'Cauvery Steel & Alloys', contact: '98430 88221 · Salem', gstin: '33AAACC8912D1Z9', openingBalance: 45000 },
        { id: 'SUP3', name: 'Kaveri Blue Metals', contact: '94431 22990 · Karur', gstin: '33AADCK4410E1Z5', openingBalance: 18500 }
      ],
      paverModels: [
        { id: 'PB-01', name: 'PB-01 Zig-Zag 60mm', grade: 'M35', color: 'Grey', areaSqft: 3.2, internalRate: 42 },
        { id: 'PB-02', name: 'PB-02 Zig-Zag 80mm', grade: 'M40', color: 'Red Oxide', areaSqft: 3.2, internalRate: 54 },
        { id: 'PB-03', name: 'PB-03 I-Shape 60mm', grade: 'M35', color: 'Grey', areaSqft: 3.1, internalRate: 40 },
        { id: 'PB-04', name: 'PB-04 I-Shape 80mm', grade: 'M40', color: 'Yellow', areaSqft: 3.1, internalRate: 52 },
        { id: 'PB-05', name: 'PB-05 Cosmic 60mm', grade: 'M30', color: 'Terracotta', areaSqft: 4.0, internalRate: 38 },
        { id: 'PB-06', name: 'PB-06 Heavy Trihex 80mm', grade: 'M50', color: 'Grey', areaSqft: 3.4, internalRate: 62 },
        { id: 'PB-07', name: 'PB-07 Grass Paver 80mm', grade: 'M35', color: 'Natural', areaSqft: 2.5, internalRate: 58 },
        { id: 'PB-08', name: 'PB-08 Kerb Stone 100mm', grade: 'M40', color: 'Grey', areaSqft: 2.0, internalRate: 75 }
      ],
      /* Site 1 Starting Values Match Spec Page 9 Exactly:
         - cash given ₹20,000; approved cash expenses ₹4,500; 1 vehicle cost ₹12,000; cement stock 50 bags; NO advances, bills or wages on Site 1! */
      cashTopups: [
        { id: 'CT-101', date: '2026-12-01', engineerId: 'U1', siteId: 'S1', amount: 20000, reference: 'HDFC-IMPS-9012', linkedRequestId: '' },
        { id: 'CT-102', date: '2026-12-03', engineerId: 'U2', siteId: 'S3', amount: 18000, reference: 'HDFC-IMPS-9045', linkedRequestId: '' }
      ],
      expenses: [
        { id: 'EX-101', date: '2026-12-05', siteId: 'S1', category: 'Miscellaneous', paidTo: 'Local Hardware & Water Tanker', amount: 4500, people: 1, vehicleId: '', paymentSource: 'Site Cash', note: 'Site curing water & binding wire', billPhoto: 'Water_Tanker_Voucher.svg', enteredBy: 'U1', status: 'Approved', approverId: 'U3', reason: '' },
        { id: 'EX-102', date: '2026-12-09', siteId: 'S2', category: 'Tea and snacks', paidTo: 'Raja Tea Stall', amount: 420, people: 14, vehicleId: '', paymentSource: 'HO Direct', note: 'Morning & evening site tea', billPhoto: '', enteredBy: 'U1', status: 'Approved', approverId: 'SYSTEM', reason: 'Auto-approved ≤ ₹500' },
        { id: 'EX-103', date: '2026-12-10', siteId: 'S3', category: 'Government-related', paidTo: 'Municipal Drain NOC Fee', amount: 8500, people: 1, vehicleId: '', paymentSource: 'Site Cash', note: 'Road cutting inspection challan', billPhoto: 'Municipal_Challan.svg', enteredBy: 'U2', status: 'Pending', approverId: '', reason: '' },
        { id: 'EX-104', date: '2026-12-11', siteId: 'S4', category: 'Vehicle', paidTo: 'Highway Tyre Works', amount: 28400, people: 1, vehicleId: 'V7', paymentSource: 'HO Direct', note: 'Tractor rear tyre & tube replacement', billPhoto: 'Tyre_Bill.svg', enteredBy: 'U2', status: 'Pending', approverId: '', reason: '' },
        { id: 'EX-105', date: '2026-12-11', siteId: 'S2', category: 'Food', paidTo: 'Annapoorna Mess', amount: 1450, people: 12, vehicleId: '', paymentSource: 'Site Cash', note: 'Night slab concreting dinner', billPhoto: '', enteredBy: 'U1', status: 'Returned', approverId: 'U3', reason: 'Please attach mess bill photo' }
      ],
      attendance: [
        { id: 'AT-1', date: '2026-12-12', siteId: 'S2', workerId: 'W4', status: 'Present', overtime: 2 },
        { id: 'AT-2', date: '2026-12-12', siteId: 'S2', workerId: 'W5', status: 'Present', overtime: 0 },
        { id: 'AT-3', date: '2026-12-12', siteId: 'S2', workerId: 'W6', status: 'Half', overtime: 0 },
        { id: 'AT-4', date: '2026-12-12', siteId: 'S3', workerId: 'W7', status: 'Present', overtime: 1 },
        { id: 'AT-5', date: '2026-12-12', siteId: 'S3', workerId: 'W8', status: 'Absent', overtime: 0 }
      ],
      advances: [
        { id: 'ADV-101', date: '2026-12-08', siteId: 'S3', workerId: 'W7', amount: 1500, reason: 'Family medical need', paymentMode: 'Site Cash', received: true, enteredBy: 'U2' }
      ],
      progressReports: [
        { id: 'PR-101', date: '2026-12-11', siteId: 'S1', workDone: 'GSB sub-base compaction Ch 0+400 to 0+550', qty: 185, unit: 'cum', boqItem: 'BOQ-1.2 Granular Sub-Base', workersPresent: 3, delays: 'None', weather: 'Clear', nextPlan: 'WMM laying & edge kerb alignment', photo: 'Road_GSB_Site1.svg', enteredBy: 'U1' },
        { id: 'PR-102', date: '2026-12-11', siteId: 'S2', workDone: 'First floor lintel beam reinforcement', qty: 2.4, unit: 'MT', boqItem: 'BOQ-3.1 RCC Steel', workersPresent: 3, delays: 'Mixer breakdown 2 hrs', weather: 'Cloudy', nextPlan: 'Lintel shuttering & concrete pour', photo: '', enteredBy: 'U1' }
      ],
      requests: [
        { id: 'REQ-201', date: '2026-12-11', siteId: 'S2', type: 'Material', itemOrType: 'Cement OPC 53 (M1)', qtyOrAmount: 120, neededBy: '2026-12-14', reason: 'First floor lintel & chajja pour', status: 'Pending', remark: '', enteredBy: 'U1' },
        { id: 'REQ-202', date: '2026-12-11', siteId: 'S4', type: 'Cash', itemOrType: 'Site Petty Cash Top-up', qtyOrAmount: 35000, neededBy: '2026-12-13', reason: 'Abutment dewatering & labour advances', status: 'Pending', remark: '', enteredBy: 'U2' }
      ],
      vehicleLogs: [
        { id: 'VL-101', date: '2026-12-12', siteId: 'S1', vehicleId: 'V1', driver: 'Siva K', start: 44120, end: 44186, total: 66, unit: 'km', trips: 6, load: 'Gravel 180 cft', from: 'Karur Quarry', to: 'Site 1 Ch 0+500', workDone: 'Sub-base gravel haulage', idleHours: 0.5, breakdown: false, breakdownNote: '', fuel: 18, photo: '', enteredBy: 'U1' },
        { id: 'VL-102', date: '2026-12-12', siteId: 'S2', vehicleId: 'V4', driver: 'Palani R', start: 1120, end: 1122, total: 2, unit: 'hrs', trips: 0, load: 'M20 Concrete', from: 'Batch Yard', to: 'School Block', workDone: 'Stopped mid-pour — hydraulic leak', idleHours: 4, breakdown: true, breakdownNote: 'Hydraulic hose burst near drum motor', fuel: 8, photo: '', enteredBy: 'U1' },
        { id: 'VL-103', date: '2026-12-12', siteId: 'S3', vehicleId: 'V6', driver: 'Selva M', start: 3040, end: 3047, total: 7, unit: 'hrs', trips: 0, load: 'Excavation', from: 'Canal Sec-2', to: 'Spoil Bank', workDone: 'Trench excavation 45 rmt', idleHours: 1, breakdown: false, breakdownNote: '', fuel: 36, photo: '', enteredBy: 'U2' }
      ],
      materialReceipts: [
        { id: 'MR-301', receiptNo: 'GRN-301', date: '2026-12-08', siteId: 'S2', supplierId: 'SUP2', lines: [{ materialId: 'M4', qty: 1200 }], challanNo: 'DC-8841', vehicleNo: 'TN-38-AW-1190', condition: 'Good', shortageNote: '', photo: 'Challan_DC8841.svg', status: 'Approved', stage: 'Billed', enteredBy: 'U1' },
        { id: 'MR-302', receiptNo: 'GRN-302', date: '2026-12-10', siteId: 'S3', supplierId: 'SUP3', lines: [{ materialId: 'M10', qty: 400 }], challanNo: 'DC-4409', vehicleNo: 'TN-47-BC-9921', condition: 'Good', shortageNote: '', photo: '', status: 'Approved', stage: 'Received', enteredBy: 'U2' },
        { id: 'MR-303', receiptNo: 'GRN-303', date: '2026-12-11', siteId: 'S4', supplierId: 'SUP2', lines: [{ materialId: 'M2', qty: 800 }, { materialId: 'M3', qty: 650 }], challanNo: 'DC-8890', vehicleNo: 'TN-30-CK-1029', condition: 'Good', shortageNote: '', photo: '', status: 'Pending', stage: 'Received', enteredBy: 'U2' }
      ],
      stockLedger: [
        { id: 'SL-1', date: '2026-12-01', type: 'Opening', siteId: 'S1', materialId: 'M1', qtyDelta: 50, balance: 50, ref: 'OPEN-S1', user: 'Office', note: 'Opening Cement Stock' },
        { id: 'SL-2', date: '2026-12-01', type: 'Opening', siteId: 'S2', materialId: 'M1', qtyDelta: 80, balance: 80, ref: 'OPEN-S2', user: 'Office', note: 'Opening Cement Stock' },
        { id: 'SL-3', date: '2026-12-08', type: 'Receipt', siteId: 'S2', materialId: 'M4', qtyDelta: 1200, balance: 1200, ref: 'GRN-301', user: 'Arun K', note: 'Cauvery Steel 12mm' },
        { id: 'SL-4', date: '2026-12-10', type: 'Receipt', siteId: 'S3', materialId: 'M10', qtyDelta: 400, balance: 400, ref: 'GRN-302', user: 'Karthik P', note: '20mm Aggregate' },
        { id: 'SL-5', date: '2026-12-01', type: 'Opening', siteId: 'SP', materialId: 'M1', qtyDelta: 240, balance: 240, ref: 'OPEN-PU', user: 'Office', note: 'Paver Unit Cement' },
        { id: 'SL-6', date: '2026-12-01', type: 'Opening', siteId: 'SP', materialId: 'M11', qtyDelta: 900, balance: 900, ref: 'OPEN-PU', user: 'Office', note: 'Paver Unit M-Sand' },
        { id: 'SL-7', date: '2026-12-01', type: 'Opening', siteId: 'SP', materialId: 'M9', qtyDelta: 750, balance: 750, ref: 'OPEN-PU', user: 'Office', note: 'Paver Unit 12mm Aggregate' },
        { id: 'SL-8', date: '2026-12-05', type: 'Opening', siteId: 'S1', materialId: 'M14', qtyDelta: 320, balance: 320, ref: 'OPEN-DSL', user: 'Office', note: 'Site 1 Bulk Diesel' }
      ],
      paverProduction: [
        { id: 'PP-101', date: '2026-11-28', modelId: 'PB-01', qtyMade: 1800, qtyRejected: 24, cementBags: 38, msandCft: 110, aggCft: 95, pigmentKg: 0, status: 'Approved', stage: 'Ready', enteredBy: 'U5', approverId: 'U3' },
        { id: 'PP-102', date: '2026-12-02', modelId: 'PB-02', qtyMade: 1400, qtyRejected: 18, cementBags: 34, msandCft: 95, aggCft: 85, pigmentKg: 28, status: 'Approved', stage: 'Ready', enteredBy: 'U5', approverId: 'U3' },
        { id: 'PP-103', date: '2026-12-10', modelId: 'PB-03', qtyMade: 1200, qtyRejected: 15, cementBags: 26, msandCft: 75, aggCft: 65, pigmentKg: 0, status: 'Approved', stage: 'Curing', enteredBy: 'U5', approverId: 'U3' },
        { id: 'PP-104', date: '2026-12-12', modelId: 'PB-04', qtyMade: 950, qtyRejected: 12, cementBags: 24, msandCft: 65, aggCft: 58, pigmentKg: 18, status: 'Pending', stage: 'Curing', enteredBy: 'U5', approverId: '' }
      ],
      paverDispatches: [
        { id: 'PD-101', date: '2026-12-09', modelId: 'PB-01', qty: 600, siteId: 'S2', vehicleId: 'V3', confirmedBySite: true }
      ],
      purchaseBills: [
        { id: 'PBILL-401', billNo: 'CS-2026-881', date: '2026-12-09', supplierId: 'SUP2', siteId: 'S2', receiptId: 'MR-301', receiptNo: 'GRN-301', materialName: 'TMT Steel Bar 12 mm', qtyOrdered: 1200, qtyBilled: 1200, rate: 64, baseAmount: 76800, gstRate: 18, gstAmount: 13824, tdsAmount: 0, total: 90624, billPhoto: 'Bill_CS881.svg', exportedToTally: false }
      ],
      supplierPayments: [
        { id: 'SPAY-501', date: '2026-12-10', supplierId: 'SUP2', billId: 'PBILL-401', billNo: 'CS-2026-881', amount: 40000, mode: 'NEFT', reference: 'UTR-HDFC-77821', exportedToTally: false }
      ],
      wageRuns: [
        { id: 'WG-101', period: '2026-12-01 to 2026-12-07', siteId: 'S2', workerId: 'W4', days: 6, overtime: 4, rate: 1100, gross: 7700, advances: 0, net: 7700, status: 'Paid', paidDate: '2026-12-08' },
        { id: 'WG-102', period: '2026-12-01 to 2026-12-07', siteId: 'S3', workerId: 'W7', days: 6, overtime: 2, rate: 1050, gross: 6825, advances: 1500, net: 5325, status: 'Pending', paidDate: '' }
      ],
      staffSalaries: [
        { id: 'SS-1', userId: 'U1', name: 'Arun K', role: 'Engineer', month: '2026-11', salary: 38000, paidDate: '2026-12-02', status: 'Paid' },
        { id: 'SS-2', userId: 'U2', name: 'Karthik P', role: 'Engineer', month: '2026-11', salary: 36000, paidDate: '2026-12-02', status: 'Paid' },
        { id: 'SS-3', userId: 'U3', name: 'Priya S', role: 'Manager', month: '2026-11', salary: 62000, paidDate: '2026-12-02', status: 'Paid' },
        { id: 'SS-4', userId: 'U4', name: 'Meena R', role: 'Accountant', month: '2026-11', salary: 48000, paidDate: '2026-12-02', status: 'Paid' },
        { id: 'SS-5', userId: 'U5', name: 'Divya M', role: 'Office', month: '2026-11', salary: 32000, paidDate: '2026-12-02', status: 'Paid' }
      ],
      vehicleCosts: [
        { id: 'VC-101', date: '2026-12-06', vehicleId: 'V2', siteId: 'S1', type: 'Rent', amount: 12000, billNo: 'JCB-DEC-01' },
        { id: 'VC-102', date: '2026-12-08', vehicleId: 'V4', siteId: 'S2', type: 'Rent', amount: 18500, billNo: 'MIX-DEC-04' },
        { id: 'VC-103', date: '2026-12-10', vehicleId: 'V5', siteId: 'S3', type: 'Service', amount: 6400, billNo: 'SRV-991' }
      ],
      interestCosts: [
        { id: 'IC-101', lender: 'SBI Working Capital OD', principal: 2500000, rate: 10.5, month: '2026-11', interestAmount: 21875, status: 'Paid' },
        { id: 'IC-102', lender: 'HDFC Machinery Term Loan', principal: 1800000, rate: 9.8, month: '2026-12', interestAmount: 14700, status: 'Pending' }
      ],
      raBills: [
        { id: 'RA-101', siteId: 'S1', billNo: 'PWD/RA-01', date: '2026-11-30', grossCertified: 920000, itTds: 18400, gstTds: 18400, labourCess: 9200, royalty: 14000, retention: 46000, netReceived: 814000, status: 'Paid' },
        { id: 'RA-102', siteId: 'S2', billNo: 'EDU/RA-01', date: '2026-12-05', grossCertified: 1150000, itTds: 23000, gstTds: 23000, labourCess: 11500, royalty: 8500, retention: 57500, netReceived: 0, status: 'Pending' }
      ],
      transfers: [
        { id: 'TR-101', date: '2026-12-07', tab: 'Material', item: 'Cement OPC 53 (20 bags)', materialId: 'M1', qty: 20, fromSite: 'S2', toSite: 'S3', reason: 'Urgent drain bedding pour', status: 'Received', receivedDate: '2026-12-07' },
        { id: 'TR-102', date: '2026-12-11', tab: 'Vehicle', item: 'TN-38-BK-8821 (JCB 3DX)', vehicleId: 'V2', qty: 1, fromSite: 'S1', toSite: 'S4', reason: 'Culvert excavation scheduled', status: 'In-Transit', receivedDate: '' }
      ],
      documents: [
        { id: 'DOC-101', type: 'Purchase Bill', linkedEntry: 'CS-2026-881', fileName: 'Cauvery_Steel_TaxInvoice_881.svg', uploadedBy: 'Meena R', date: '2026-12-09' },
        { id: 'DOC-102', type: 'Vehicle Fitness', linkedEntry: 'TN-37-AP-1940', fileName: 'RTO_Fitness_Cert_1940.svg', uploadedBy: 'Divya M', date: '2026-12-04' }
      ],
      changeHistory: [
        { id: 'CH-100', date: '2026-12-09', userId: 'U3', userName: 'Priya S', record: 'EX-101', field: 'status', oldValue: 'Pending', newValue: 'Approved', reason: 'Verified water tanker slip on site' }
      ],
      lockedMonths: ['2026-11'],
      supportRequests: [
        { id: 'SR-101', date: '2026-12-12', reason: 'Check Tally XML export ledger mapping for Nov close', scope: 'Read-only Accounts & Change History', duration: '4 hours', status: 'Pending', expiry: '2026-12-12 18:00' }
      ],
      systemHealth: {
        uptime: '99.98%',
        errors24h: 0,
        version: 'Headway ERP 2.4.0',
        lastBackup: '12 Dec 2026, 04:00 am',
        backups: [
          { id: 'BK-901', date: '2026-12-12 04:00', size: '18.4 MB', status: 'Verified' },
          { id: 'BK-900', date: '2026-12-11 04:00', size: '18.1 MB', status: 'Verified' }
        ],
        errors: [],
        notes: [
          'v2.4.0 — Added TallyPrime XML Voucher Export & split-entry auto-approval guard.',
          'v2.3.2 — Added IS 15658 Paver curing age indicator and 2-step inter-site transfers.'
        ]
      }
    };
  }

  window.HW_DATA = {
    createInitialState: createInitialState
  };
})();
