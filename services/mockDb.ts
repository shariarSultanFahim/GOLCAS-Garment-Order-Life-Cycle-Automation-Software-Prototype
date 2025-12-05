import { Batch, SubBatch, WorkflowStep, StepLog, InventoryItem, InventoryCategory, Vendor, Notification, Employee, UserRole, Customer } from '../types';

const TODAY = new Date();
const addDays = (days: number) => {
  const d = new Date(TODAY);
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
};

// --- REAL WORLD MOCK DATA ---

// 1. Employees
const INITIAL_EMPLOYEES: Employee[] = [
    { id: 'EMP-001', name: 'Rahim Uddin', role: UserRole.CUTTER, phone: '+8801711223344', email: 'rahim@golcas.com', status: 'ACTIVE', joinedDate: '2020-01-15' },
    { id: 'EMP-002', name: 'Karim Ahmed', role: UserRole.CUTTER, phone: '+8801711223345', email: 'karim@golcas.com', status: 'ACTIVE', joinedDate: '2021-03-10' },
    { id: 'EMP-003', name: 'Fatema Begum', role: UserRole.PATTERN_MASTER, phone: '+8801711223346', email: 'fatema@golcas.com', status: 'ACTIVE', joinedDate: '2019-05-20' },
    { id: 'EMP-004', name: 'John Doe', role: UserRole.MERCHANDISER, phone: '+1234567890', email: 'john@golcas.com', status: 'ACTIVE', joinedDate: '2022-01-01' },
    { id: 'EMP-005', name: 'Abdul Kalam', role: UserRole.TAILOR, phone: '+8801711223347', email: 'abdul@golcas.com', status: 'ACTIVE', joinedDate: '2020-08-15' },
    { id: 'EMP-006', name: 'Suhana Khan', role: UserRole.QC_INSPECTOR, phone: '+8801711223348', email: 'suhana@golcas.com', status: 'ACTIVE', joinedDate: '2021-11-05' },
    { id: 'EMP-007', name: 'Alex Smith', role: UserRole.CUTTER, phone: '+1987654321', email: 'alex@golcas.com', status: 'INACTIVE', joinedDate: '2023-02-01' },
];

// 2. Customers (Clients)
const INITIAL_CUSTOMERS: Customer[] = [
    { id: 'CUST-001', name: 'Zara Corp', contactPerson: 'Elena Rodriguez', phone: '+34 91 123 4567', email: 'sourcing@zara.com', address: 'Edificio Inditex, Avenida de la Diputación, Arteixo, Spain', status: 'ACTIVE', joinedDate: '2018-06-12' },
    { id: 'CUST-002', name: 'H&M Global', contactPerson: 'Lars Svensson', phone: '+46 8 796 55 00', email: 'production@hm.com', address: 'Mäster Samuelsgatan 56, Stockholm, Sweden', status: 'ACTIVE', joinedDate: '2019-02-28' },
    { id: 'CUST-003', name: 'Uniqlo', contactPerson: 'Kenji Tanaka', phone: '+81 3 6865 0050', email: 'orders@uniqlo.co.jp', address: 'Midtown Tower, Akasaka, Minato-ku, Tokyo, Japan', status: 'ACTIVE', joinedDate: '2020-11-15' },
    { id: 'CUST-004', name: 'Gap Inc.', contactPerson: 'Sarah Johnson', phone: '+1 415 427 0100', email: 'vendor.relations@gap.com', address: '2 Folsom St, San Francisco, CA, USA', status: 'ACTIVE', joinedDate: '2017-09-05' },
    { id: 'CUST-005', name: 'Target Corp', contactPerson: 'Mike Williams', phone: '+1 612 304 6073', email: 'sourcing@target.com', address: '1000 Nicollet Mall, Minneapolis, MN, USA', status: 'INACTIVE', joinedDate: '2021-05-10' },
];

// 3. Vendors & Offers
const MOCK_VENDORS_LIST: Vendor[] = [
    { 
        id: 'v1', name: 'Textile World Ltd', contactPerson: 'Mr. David Miller', phone: '+1-555-0101', email: 'sales@textileworld.com', 
        supplies: [
            { id: 's1', name: 'Cotton Poplin 60s', price: 3.50, unit: 'meters' },
            { id: 's2', name: 'Denim 12oz Indigo', price: 6.20, unit: 'yards' },
            { id: 's3', name: 'Linen Blend Natural', price: 5.80, unit: 'meters' }
        ] 
    },
    { 
        id: 'v2', name: 'Global Trims & Accessories', contactPerson: 'Sarah Jenkins', phone: '+1-555-0102', email: 'orders@globaltrims.com', 
        supplies: [
            { id: 's4', name: 'YKK Metal Zipper (5 inch)', price: 0.45, unit: 'pieces' },
            { id: 's5', name: 'Plastic Buttons 18L', price: 0.12, unit: 'gross' }, // Price per gross usually higher, but keeping simple
            { id: 's6', name: 'Elastic Band 1"', price: 0.30, unit: 'meters' }
        ] 
    },
    { 
        id: 'v3', name: 'Asian Fabrics Corp', contactPerson: 'Lee Wei', phone: '+86-10-12345678', email: 'export@asianfabrics.cn', 
        supplies: [
            { id: 's7', name: 'Polyester Chiffon', price: 2.10, unit: 'meters' },
            { id: 's8', name: 'Silk Satin Red', price: 12.50, unit: 'meters' }
        ] 
    },
    { 
        id: 'v4', name: 'Eco Packaging Solutions', contactPerson: 'Green Tom', phone: '+44-20-12345678', email: 'tom@ecopack.co.uk', 
        supplies: [
            { id: 's9', name: 'Polybag (Large)', price: 0.05, unit: 'pieces' },
            { id: 's10', name: 'Carton Box (Standard)', price: 1.20, unit: 'pieces' },
            { id: 's11', name: 'Hang Tags', price: 0.02, unit: 'pieces' }
        ] 
    }
];

const OFFERS = [
    // Textile World
    { vendorId: 'v1', vendorName: 'Textile World Ltd', pricePerUnit: 3.50, currency: 'USD', availableDate: addDays(3) },
    { vendorId: 'v1', vendorName: 'Textile World Ltd', pricePerUnit: 6.20, currency: 'USD', availableDate: addDays(5) },
    // Global Trims
    { vendorId: 'v2', vendorName: 'Global Trims', pricePerUnit: 0.45, currency: 'USD', availableDate: addDays(1) },
    // Asian Fabrics
    { vendorId: 'v3', vendorName: 'Asian Fabrics Corp', pricePerUnit: 2.00, currency: 'USD', availableDate: addDays(14) }, // Cheaper but slower
    // Local (Implicit)
    { vendorId: 'v-local', vendorName: 'Local Market', pricePerUnit: 4.00, currency: 'USD', availableDate: addDays(0) }
];

// 4. Inventory
const INITIAL_INVENTORY: InventoryItem[] = [
  // Fabrics
  { id: 'FAB-001', name: 'Cotton Poplin 60s', category: InventoryCategory.FABRIC, quantity: 2500, unit: 'meters', lastUpdated: TODAY.toISOString(), vendors: [OFFERS[0], OFFERS[4]] },
  { id: 'FAB-002', name: 'Denim 12oz Indigo', category: InventoryCategory.FABRIC, quantity: 400, unit: 'yards', lastUpdated: TODAY.toISOString(), vendors: [OFFERS[1]] },
  { id: 'FAB-003', name: 'Silk Satin Red', category: InventoryCategory.FABRIC, quantity: 120, unit: 'meters', lastUpdated: TODAY.toISOString(), vendors: [OFFERS[3]] },
  { id: 'FAB-004', name: 'Linen Blend Natural', category: InventoryCategory.FABRIC, quantity: 800, unit: 'meters', lastUpdated: TODAY.toISOString(), vendors: [OFFERS[0]] },
  { id: 'FAB-005', name: 'Polyester Chiffon', category: InventoryCategory.FABRIC, quantity: 5000, unit: 'meters', lastUpdated: TODAY.toISOString(), vendors: [OFFERS[2]] },
  
  // Accessories
  { id: 'ACC-001', name: 'YKK Metal Zipper (5 inch)', category: InventoryCategory.ACCESSORY, quantity: 500, unit: 'pieces', lastUpdated: TODAY.toISOString(), vendors: [OFFERS[2]] },
  { id: 'ACC-002', name: 'Plastic Buttons 18L (White)', category: InventoryCategory.ACCESSORY, quantity: 10000, unit: 'pieces', lastUpdated: TODAY.toISOString(), vendors: [OFFERS[2]] },
  { id: 'ACC-003', name: 'Sewing Thread (Poly 40/2)', category: InventoryCategory.ACCESSORY, quantity: 500, unit: 'cones', lastUpdated: TODAY.toISOString(), vendors: [] },
  { id: 'ACC-004', name: 'Elastic Band 1"', category: InventoryCategory.ACCESSORY, quantity: 200, unit: 'meters', lastUpdated: TODAY.toISOString(), vendors: [OFFERS[2]] },
  
  // Materials
  { id: 'MAT-001', name: 'Polybag (Large)', category: InventoryCategory.MATERIAL, quantity: 15000, unit: 'pieces', lastUpdated: TODAY.toISOString(), vendors: [] },
  { id: 'MAT-002', name: 'Carton Box (Standard)', category: InventoryCategory.MATERIAL, quantity: 50, unit: 'pieces', lastUpdated: TODAY.toISOString(), vendors: [] }, // Critical Low
  { id: 'MAT-003', name: 'Hang Tags', category: InventoryCategory.MATERIAL, quantity: 20000, unit: 'pieces', lastUpdated: TODAY.toISOString(), vendors: [] },
];

// 5. Batches (Orders)
const INITIAL_BATCHES: Batch[] = [
  { id: 'ORD-2023-101', clientName: 'Zara Corp', date: '2023-09-01', startDate: '2023-09-05', deliveryDate: addDays(-2), status: 'IN_PROGRESS', totalStyles: 3 }, // Overdue
  { id: 'ORD-2023-102', clientName: 'H&M Global', date: '2023-10-01', startDate: '2023-10-10', deliveryDate: addDays(15), status: 'IN_PROGRESS', totalStyles: 2 },
  { id: 'ORD-2023-103', clientName: 'Uniqlo', date: '2023-10-15', startDate: addDays(2), deliveryDate: addDays(30), status: 'PENDING', totalStyles: 1 },
  { id: 'ORD-2023-104', clientName: 'Gap Inc.', date: '2023-08-15', startDate: '2023-08-20', deliveryDate: '2023-09-30', status: 'COMPLETED', totalStyles: 2 },
];

// 6. SubBatches (Styles)
const INITIAL_SUB_BATCHES: SubBatch[] = [
  // Zara Order (In Progress, Overdue)
  { 
    id: 'STY-101-A', batchId: 'ORD-2023-101', styleName: 'Summer Floral Dress', description: 'Viscose floral print dress, knee length.', quantity: 1200,
    currentStep: WorkflowStep.SEWING, isPrintRequired: false, isWashRequired: true, lastUpdated: TODAY.toISOString(),
    sourcingAllocations: [{ id: 'sa1', itemId: 'FAB-005', itemName: 'Polyester Chiffon', category: InventoryCategory.FABRIC, sourceType: 'INVENTORY', sourceName: 'INVENTORY', allocatedQuantity: 2400 }],
    patternReady: true,
    patternDetails: [{ id: 'p1', fabricAllocationId: 'sa1', cutType: 'Body', description: 'Main', quantity: 1200, remarks: '' }],
    cuttingOutputs: [{ patternId: 'p1', actualCutQty: 1210 }],
    assignedCutter: 'Rahim Uddin'
  },
  { 
    id: 'STY-101-B', batchId: 'ORD-2023-101', styleName: 'Linen Trousers', description: 'Beige linen trousers with pockets.', quantity: 800,
    currentStep: WorkflowStep.QC, isPrintRequired: false, isWashRequired: false, lastUpdated: TODAY.toISOString(),
    patternReady: true, assignedCutter: 'Karim Ahmed'
  },
  { 
    id: 'STY-101-C', batchId: 'ORD-2023-101', styleName: 'Cotton Blouse', description: 'White poplin blouse.', quantity: 1000,
    currentStep: WorkflowStep.FINISHING, isPrintRequired: true, isWashRequired: false, lastUpdated: TODAY.toISOString() 
  },

  // H&M Order (In Progress)
  { 
    id: 'STY-102-A', batchId: 'ORD-2023-102', styleName: 'Denim Jacket Classic', description: '12oz Indigo denim jacket.', quantity: 500,
    currentStep: WorkflowStep.CUTTING, isPrintRequired: false, isWashRequired: true, lastUpdated: TODAY.toISOString(),
    sourcingAllocations: [{ id: 'sa2', itemId: 'FAB-002', itemName: 'Denim 12oz Indigo', category: InventoryCategory.FABRIC, sourceType: 'INVENTORY', sourceName: 'INVENTORY', allocatedQuantity: 800 }],
    patternReady: true,
    patternDetails: [{ id: 'p2', fabricAllocationId: 'sa2', cutType: 'Back Panel', description: 'Back', quantity: 500, remarks: '' }],
    assignedCutter: 'Alex Smith' // Inactive user test
  },
  { 
    id: 'STY-102-B', batchId: 'ORD-2023-102', styleName: 'Denim Skirt', description: 'Matching skirt.', quantity: 500,
    currentStep: WorkflowStep.PATTERN, isPrintRequired: false, isWashRequired: true, lastUpdated: TODAY.toISOString() 
  },

  // Uniqlo Order (Pending)
  { 
    id: 'STY-103-A', batchId: 'ORD-2023-103', styleName: 'HeatTech Tee', description: 'Thermal base layer.', quantity: 5000,
    currentStep: WorkflowStep.ACCESSORIES, isPrintRequired: false, isWashRequired: false, lastUpdated: TODAY.toISOString() 
  },

  // Gap Order (Completed)
  { 
    id: 'STY-104-A', batchId: 'ORD-2023-104', styleName: 'Logo Hoodie', description: 'Fleece hoodie with logo print.', quantity: 2000,
    currentStep: WorkflowStep.COMPLETED, isPrintRequired: true, isWashRequired: true, lastUpdated: '2023-09-28' 
  },
  { 
    id: 'STY-104-B', batchId: 'ORD-2023-104', styleName: 'Joggers', description: 'Matching joggers.', quantity: 2000,
    currentStep: WorkflowStep.COMPLETED, isPrintRequired: false, isWashRequired: true, lastUpdated: '2023-09-29' 
  },
];


// In-memory store
let employees = [...INITIAL_EMPLOYEES];
let customers = [...INITIAL_CUSTOMERS];
let batches = [...INITIAL_BATCHES];
let subBatches = [...INITIAL_SUB_BATCHES];
let inventory = [...INITIAL_INVENTORY];
let vendors = [...MOCK_VENDORS_LIST];
let logs: StepLog[] = [];

export const MockDb = {
  // --- EMPLOYEES ---
  getEmployees: async (): Promise<Employee[]> => {
    return new Promise(resolve => setTimeout(() => resolve([...employees]), 300));
  },
  getEmployeeById: async (id: string): Promise<Employee | undefined> => {
    return new Promise(resolve => setTimeout(() => resolve(employees.find(e => e.id === id)), 200));
  },
  addEmployee: async (data: Omit<Employee, 'id' | 'joinedDate'>): Promise<Employee> => {
    return new Promise(resolve => {
        const newEmp: Employee = {
            ...data,
            id: 'EMP-' + (employees.length + 1).toString().padStart(3, '0'),
            joinedDate: new Date().toISOString().split('T')[0]
        };
        employees.push(newEmp);
        resolve(newEmp);
    });
  },
  updateEmployee: async (id: string, updates: Partial<Employee>): Promise<Employee> => {
      return new Promise(resolve => {
          const index = employees.findIndex(e => e.id === id);
          if (index !== -1) {
              employees[index] = { ...employees[index], ...updates };
              resolve(employees[index]);
          } else {
              throw new Error("Employee not found");
          }
      });
  },

  // --- CUSTOMERS ---
  getCustomers: async (): Promise<Customer[]> => {
    return new Promise(resolve => setTimeout(() => resolve([...customers]), 300));
  },
  getCustomerById: async (id: string): Promise<Customer | undefined> => {
    return new Promise(resolve => setTimeout(() => resolve(customers.find(c => c.id === id)), 200));
  },
  addCustomer: async (data: Omit<Customer, 'id' | 'joinedDate'>): Promise<Customer> => {
    return new Promise(resolve => {
        const newCust: Customer = {
            ...data,
            id: 'CUST-' + (customers.length + 1).toString().padStart(3, '0'),
            joinedDate: new Date().toISOString().split('T')[0]
        };
        customers.push(newCust);
        resolve(newCust);
    });
  },
  updateCustomer: async (id: string, updates: Partial<Customer>): Promise<Customer> => {
      return new Promise(resolve => {
          const index = customers.findIndex(c => c.id === id);
          if (index !== -1) {
              customers[index] = { ...customers[index], ...updates };
              resolve(customers[index]);
          } else {
              throw new Error("Customer not found");
          }
      });
  },

  // --- BATCHES ---
  getBatches: async (): Promise<Batch[]> => {
    return new Promise(resolve => setTimeout(() => resolve([...batches]), 300));
  },
  getBatchById: async (id: string): Promise<Batch | undefined> => {
    return new Promise(resolve => setTimeout(() => resolve(batches.find(b => b.id === id)), 200));
  },
  addBatch: async (batchData: Omit<Batch, 'id' | 'status' | 'totalStyles' | 'date'>): Promise<Batch> => {
    return new Promise(resolve => {
        const newBatch: Batch = {
            ...batchData,
            id: 'ORD-' + new Date().getFullYear() + '-' + Math.floor(Math.random() * 1000).toString().padStart(3, '0'),
            date: new Date().toISOString().split('T')[0],
            status: 'PENDING',
            totalStyles: 0
        };
        batches.unshift(newBatch);
        resolve(newBatch);
    });
  },
  updateBatch: async (id: string, updates: Partial<Batch>): Promise<Batch> => {
    return new Promise(resolve => {
      const index = batches.findIndex(b => b.id === id);
      if (index !== -1) {
        batches[index] = { ...batches[index], ...updates };
        resolve(batches[index]);
      } else {
        throw new Error('Batch not found');
      }
    });
  },

  // --- SUB BATCHES ---
  getSubBatchesByBatchId: async (batchId: string): Promise<SubBatch[]> => {
    return new Promise(resolve => setTimeout(() => resolve(subBatches.filter(sb => sb.batchId === batchId)), 300));
  },
  getSubBatchById: async (id: string): Promise<SubBatch | undefined> => {
    return new Promise(resolve => setTimeout(() => resolve(subBatches.find(sb => sb.id === id)), 200));
  },
  getAllSubBatches: async (): Promise<SubBatch[]> => {
    return new Promise(resolve => setTimeout(() => resolve([...subBatches]), 300));
  },
  addSubBatch: async (data: Omit<SubBatch, 'id' | 'currentStep' | 'lastUpdated'>): Promise<SubBatch> => {
    return new Promise(resolve => {
        const newSubBatch: SubBatch = {
            ...data,
            id: 'STY-' + Math.floor(Math.random() * 10000),
            currentStep: WorkflowStep.CREATED,
            lastUpdated: new Date().toISOString()
        };
        subBatches.push(newSubBatch);
        
        // Update parent batch count
        const parentBatch = batches.find(b => b.id === data.batchId);
        if(parentBatch) {
            parentBatch.totalStyles += 1;
        }

        resolve(newSubBatch);
    });
  },
  updateSubBatch: async (id: string, updates: Partial<SubBatch>): Promise<SubBatch> => {
    return new Promise(resolve => {
      const index = subBatches.findIndex(sb => sb.id === id);
      if (index !== -1) {
        subBatches[index] = { ...subBatches[index], ...updates, lastUpdated: new Date().toISOString() };
        resolve(subBatches[index]);
      } else {
        throw new Error('SubBatch not found');
      }
    });
  },

  // --- INVENTORY ---
  getInventory: async (category?: InventoryCategory): Promise<InventoryItem[]> => {
    return new Promise(resolve => {
        setTimeout(() => {
            if (category) {
                resolve(inventory.filter(i => i.category === category));
            } else {
                resolve([...inventory]);
            }
        }, 300);
    });
  },

  addInventoryItem: async (item: Omit<InventoryItem, 'id' | 'lastUpdated'>): Promise<InventoryItem> => {
    return new Promise(resolve => {
        let prefix = 'MAT-';
        if (item.category === InventoryCategory.FABRIC) prefix = 'FAB-';
        if (item.category === InventoryCategory.ACCESSORY) prefix = 'ACC-';

        const newItem: InventoryItem = {
            ...item,
            id: prefix + Math.floor(Math.random() * 10000).toString(),
            lastUpdated: new Date().toISOString()
        };
        inventory.push(newItem);
        resolve(newItem);
    });
  },

  updateInventoryItem: async (id: string, updates: Partial<InventoryItem>): Promise<InventoryItem> => {
      return new Promise(resolve => {
          const index = inventory.findIndex(i => i.id === id);
          if (index !== -1) {
              inventory[index] = { ...inventory[index], ...updates, lastUpdated: new Date().toISOString() };
              resolve(inventory[index]);
          } else {
              throw new Error("Item not found");
          }
      });
  },
  
  // --- VENDORS ---
  getVendors: async (): Promise<Vendor[]> => {
      return new Promise(resolve => setTimeout(() => resolve([...vendors]), 300));
  },
  
  getVendorById: async (id: string): Promise<Vendor | undefined> => {
      return new Promise(resolve => setTimeout(() => resolve(vendors.find(v => v.id === id)), 200));
  },

  addVendor: async (vendor: Omit<Vendor, 'id'>): Promise<Vendor> => {
      return new Promise(resolve => {
          const newVendor = { ...vendor, id: 'v' + Math.floor(Math.random() * 10000) };
          vendors.push(newVendor);
          resolve(newVendor);
      });
  },

  updateVendor: async (id: string, updates: Partial<Vendor>): Promise<Vendor> => {
      return new Promise(resolve => {
          const index = vendors.findIndex(v => v.id === id);
          if (index !== -1) {
              vendors[index] = { ...vendors[index], ...updates };
              resolve(vendors[index]);
          } else {
              throw new Error("Vendor not found");
          }
      });
  },

  // --- HELPERS ---
  // Updated to fetch from Employees
  getCuttingMasters: async (): Promise<string[]> => {
      return new Promise(resolve => {
          setTimeout(() => {
              const cutters = employees
                .filter(e => e.role === UserRole.CUTTER && e.status === 'ACTIVE')
                .map(e => e.name);
              resolve(cutters);
          }, 100);
      });
  },

  // --- LOGGING ---
  addLog: async (log: Omit<StepLog, 'id' | 'timestamp'>) => {
    logs.push({ ...log, id: Math.random().toString(36), timestamp: new Date().toISOString() });
  },

  // --- NOTIFICATIONS ---
  getNotifications: async (): Promise<Notification[]> => {
      return new Promise(resolve => {
          const notifs: Notification[] = [];
          
          // Check Low Stock
          inventory.forEach(item => {
              if (item.quantity < 50) {
                  notifs.push({
                      id: `low-${item.id}`,
                      type: 'ERROR',
                      message: `Critical Low Stock: ${item.name} (${item.quantity} ${item.unit})`,
                      link: item.category === InventoryCategory.FABRIC ? '/fabrics' : item.category === InventoryCategory.ACCESSORY ? '/accessories' : '/materials',
                      timestamp: new Date().toISOString()
                  });
              } else if (item.quantity < 100) {
                  notifs.push({
                      id: `warn-${item.id}`,
                      type: 'WARNING',
                      message: `Low Stock: ${item.name} (${item.quantity} ${item.unit})`,
                      link: item.category === InventoryCategory.FABRIC ? '/fabrics' : item.category === InventoryCategory.ACCESSORY ? '/accessories' : '/materials',
                      timestamp: new Date().toISOString()
                  });
              }
          });

          // Check Batch Deadlines
          batches.forEach(batch => {
              const delivery = new Date(batch.deliveryDate);
              const now = new Date();
              const diffTime = delivery.getTime() - now.getTime();
              const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

              if (batch.status !== 'COMPLETED' && diffDays < 0) {
                   notifs.push({
                      id: `overdue-${batch.id}`,
                      type: 'ERROR',
                      message: `Batch ${batch.clientName} is Overdue by ${Math.abs(diffDays)} days!`,
                      link: `/batches/${batch.id}`,
                      timestamp: new Date().toISOString()
                  });
              } else if (batch.status !== 'COMPLETED' && diffDays <= 3 && diffDays >= 0) {
                   notifs.push({
                      id: `due-${batch.id}`,
                      type: 'WARNING',
                      message: `Batch ${batch.clientName} is due in ${diffDays} days.`,
                      link: `/batches/${batch.id}`,
                      timestamp: new Date().toISOString()
                  });
              }
          });

          resolve(notifs);
      });
  }
};