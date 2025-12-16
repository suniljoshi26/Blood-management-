import { getData, saveData, generateId } from '../utils/storage';

// Local storage keys
const STORAGE_KEYS = {
  DONORS: 'bloodBank_donors',
  INVENTORY: 'bloodBank_inventory',
  REQUESTS: 'bloodBank_requests',
};

// Initialize default data if not exists
const initializeData = () => {
  // Initialize donors if not exists
  if (!localStorage.getItem(STORAGE_KEYS.DONORS)) {
    const defaultDonors = [
      {
        id: generateId(),
        firstName: 'John',
        lastName: 'Doe',
        bloodType: 'A+',
        email: 'john.doe@example.com',
        phone: '+1234567890',
        address: '123 Main St',
        city: 'New York',
        state: 'NY',
        zipCode: '10001',
        lastDonationDate: '2023-10-15',
        isAvailable: true,
        createdAt: new Date().toISOString(),
      },
    ];
    saveData(STORAGE_KEYS.DONORS, defaultDonors);
  }

  // Initialize inventory if not exists
  if (!localStorage.getItem(STORAGE_KEYS.INVENTORY)) {
    const bloodTypes = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
    const defaultInventory = bloodTypes.map((type) => ({
      id: generateId(),
      bloodType: type,
      quantity: Math.floor(Math.random() * 50) + 10, // 10-60 units
      criticalLevel: 10,
      location: 'Main Blood Bank',
      lastUpdated: new Date().toISOString(),
    }));
    saveData(STORAGE_KEYS.INVENTORY, defaultInventory);
  }

  // Initialize requests if not exists
  if (!localStorage.getItem(STORAGE_KEYS.REQUESTS)) {
    const defaultRequests = [
      {
        id: `REQ-${generateId()}`,
        patientName: 'Jane Smith',
        bloodType: 'A+',
        units: 2,
        hospital: 'City General Hospital',
        doctorName: 'Dr. Johnson',
        urgency: 'normal',
        status: 'PENDING',
        requestDate: new Date().toISOString(),
        requiredDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        notes: 'Routine surgery',
      },
    ];
    saveData(STORAGE_KEYS.REQUESTS, defaultRequests);
  }
};

// Initialize data on module load
initializeData();

// Donor operations
const getDonors = () => getData(STORAGE_KEYS.DONORS);

const getDonor = (id) => {
  const donors = getDonors();
  return donors.find((donor) => donor.id === id);
};

const addDonor = (donorData) => {
  const donors = getDonors();
  const newDonor = {
    id: generateId(),
    ...donorData,
    createdAt: new Date().toISOString(),
  };
  const updatedDonors = [...donors, newDonor];
  saveData(STORAGE_KEYS.DONORS, updatedDonors);
  return newDonor;
};

const updateDonor = (id, updates) => {
  const donors = getDonors();
  const updatedDonors = donors.map((donor) =>
    donor.id === id ? { ...donor, ...updates } : donor
  );
  saveData(STORAGE_KEYS.DONORS, updatedDonors);
  return updatedDonors.find((donor) => donor.id === id);
};

const deleteDonor = (id) => {
  const donors = getDonors();
  const updatedDonors = donors.filter((donor) => donor.id !== id);
  saveData(STORAGE_KEYS.DONORS, updatedDonors);
  return true;
};

// Inventory operations
const getInventory = () => getData(STORAGE_KEYS.INVENTORY);

const updateInventory = (bloodType, change) => {
  const inventory = getInventory();
  const updatedInventory = inventory.map((item) =>
    item.bloodType === bloodType
      ? { ...item, quantity: Math.max(0, item.quantity + change) }
      : item
  );
  saveData(STORAGE_KEYS.INVENTORY, updatedInventory);
  return updatedInventory;
};

// Request operations
const getRequests = () => getData(STORAGE_KEYS.REQUESTS);

const getRequest = (id) => {
  const requests = getRequests();
  return requests.find((request) => request.id === id);
};

const addRequest = (requestData) => {
  const requests = getRequests();
  const newRequest = {
    id: `REQ-${generateId()}`,
    ...requestData,
    requestDate: new Date().toISOString(),
    status: 'PENDING',
  };
  const updatedRequests = [...requests, newRequest];
  saveData(STORAGE_KEYS.REQUESTS, updatedRequests);
  return newRequest;
};

const updateRequest = (id, updates) => {
  const requests = getRequests();
  const updatedRequests = requests.map((request) =>
    request.id === id ? { ...request, ...updates } : request
  );
  saveData(STORAGE_KEYS.REQUESTS, updatedRequests);
  return updatedRequests.find((request) => request.id === id);
};

const deleteRequest = (id) => {
  const requests = getRequests();
  const updatedRequests = requests.filter((request) => request.id !== id);
  saveData(STORAGE_KEYS.REQUESTS, updatedRequests);
  return true;
};

export {
  // Donors
  getDonors,
  getDonor,
  addDonor,
  updateDonor,
  deleteDonor,
  
  // Inventory
  getInventory,
  updateInventory,
  
  // Requests
  getRequests,
  getRequest,
  addRequest,
  updateRequest,
  deleteRequest,
};
