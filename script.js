// Smart Garage System - Frontend JavaScript
class SmartGarageSystem {
    constructor() {
        this.currentUser = null;
        this.parkingSlots = [];
        this.bookings = [];
        this.autoRefreshInterval = null;
        this.isLoggedIn = false;
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadUserData();
        this.initializeParkingMap();
        this.startAutoRefresh();
        this.showLoginPage();
    }

    setupEventListeners() {
        // Navigation
        document.querySelectorAll('.menu-item').forEach(item => {
            item.addEventListener('click', (e) => {
                const page = e.currentTarget.dataset.page;
                this.showPage(page);
            });
        });

        // Login form
        document.getElementById('loginForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleLogin(e);
        });

        // Logout
        document.getElementById('logoutBtn').addEventListener('click', () => {
            this.handleLogout();
        });

        // Modal
        document.getElementById('closeModal').addEventListener('click', () => {
            this.closeModal();
        });

        // Refresh map
        document.getElementById('refreshMap').addEventListener('click', () => {
            this.refreshParkingMap();
        });

        // Auto refresh toggle
        document.getElementById('autoRefresh').addEventListener('change', (e) => {
            if (e.target.checked) {
                this.startAutoRefresh();
            } else {
                this.stopAutoRefresh();
            }
        });

        // Profile form
        document.getElementById('profileForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.updateProfile(e);
        });

        // New booking button
        document.getElementById('newBookingBtn').addEventListener('click', () => {
            this.showNewBookingModal();
        });

        // Report period change
        document.getElementById('reportPeriod').addEventListener('change', (e) => {
            this.updateReports(e.target.value);
        });

        // Close modal when clicking outside
        document.getElementById('slotModal').addEventListener('click', (e) => {
            if (e.target.id === 'slotModal') {
                this.closeModal();
            }
        });

        // Keyboard navigation
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeModal();
            }
        });
    }

    // Authentication
    async handleLogin(e) {
        const formData = new FormData(e.target);
        const email = formData.get('email');
        const password = formData.get('password');

        // Validate email format
        if (!this.validateEmail(email)) {
            this.showToast('Please enter a valid email address', 'error');
            return;
        }

        // Validate password length
        if (password.length < 6) {
            this.showToast('Password must be at least 6 characters', 'error');
            return;
        }

        this.showLoading(true);

        try {
            // Simulate API call
            await this.simulateApiCall(1000);
            
            // Mock user data
            this.currentUser = {
                id: 1,
                name: 'John Doe',
                email: email,
                phone: '+1234567890',
                role: 'user'
            };

            this.isLoggedIn = true;
            this.saveUserData();
            this.showDashboard();
            this.showToast('Login successful!', 'success');
            
        } catch (error) {
            this.handleError(error, 'Login');
        } finally {
            this.showLoading(false);
        }
    }

    handleLogout() {
        this.currentUser = null;
        this.isLoggedIn = false;
        this.clearUserData();
        this.showLoginPage();
        this.showToast('Logged out successfully', 'info');
    }

    // Page Navigation
    showPage(pageName) {
        // Hide all pages
        document.querySelectorAll('.page').forEach(page => {
            page.style.display = 'none';
        });

        // Remove active class from menu items
        document.querySelectorAll('.menu-item').forEach(item => {
            item.classList.remove('active');
        });

        // Show selected page
        const targetPage = document.getElementById(pageName + 'Page');
        if (targetPage) {
            targetPage.style.display = 'block';
        }

        // Add active class to menu item
        const menuItem = document.querySelector(`[data-page="${pageName}"]`);
        if (menuItem) {
            menuItem.classList.add('active');
        }

        // Load page-specific data
        this.loadPageData(pageName);
    }

    showLoginPage() {
        document.getElementById('loginPage').style.display = 'block';
        document.getElementById('dashboardPage').style.display = 'none';
        document.getElementById('bookingsPage').style.display = 'none';
        document.getElementById('reportsPage').style.display = 'none';
        document.getElementById('settingsPage').style.display = 'none';
        
        document.getElementById('userName').textContent = 'Guest User';
        document.getElementById('logoutBtn').style.display = 'none';
    }

    showDashboard() {
        document.getElementById('loginPage').style.display = 'none';
        this.showPage('dashboard');
        this.updateUserInterface();
    }

    loadPageData(pageName) {
        switch (pageName) {
            case 'dashboard':
                this.refreshParkingMap();
                break;
            case 'bookings':
                this.loadBookings();
                break;
            case 'reports':
                this.loadReports();
                break;
            case 'settings':
                this.loadProfileSettings();
                break;
        }
    }

    // Parking Map
    initializeParkingMap() {
        // Generate mock parking slots
        this.parkingSlots = [];
        const totalSlots = 50;
        
        for (let i = 1; i <= totalSlots; i++) {
            const statuses = ['available', 'occupied', 'reserved', 'maintenance'];
            const randomStatus = statuses[Math.floor(Math.random() * statuses.length)];
            
            this.parkingSlots.push({
                id: i,
                number: i.toString().padStart(2, '0'),
                status: randomStatus,
                type: 'standard',
                price: 2.50,
                location: `Level ${Math.ceil(i / 25)}`,
                lastUpdated: new Date()
            });
        }
        
        this.renderParkingMap();
        this.updateStats();
    }

    renderParkingMap() {
        const mapContainer = document.getElementById('parkingMap');
        mapContainer.innerHTML = '';

        this.parkingSlots.forEach(slot => {
            const slotElement = document.createElement('div');
            slotElement.className = `parking-slot ${slot.status}`;
            slotElement.textContent = slot.number;
            slotElement.dataset.slotId = slot.id;
            
            slotElement.addEventListener('click', () => {
                this.showSlotDetails(slot);
            });

            mapContainer.appendChild(slotElement);
        });
    }

    showSlotDetails(slot) {
        const modal = document.getElementById('slotModal');
        const modalTitle = document.getElementById('modalTitle');
        const modalBody = document.getElementById('modalBody');
        const modalFooter = document.getElementById('modalFooter');

        modalTitle.textContent = `Slot ${slot.number}`;
        
        modalBody.innerHTML = `
            <div class="slot-details">
                <div class="detail-row">
                    <strong>Status:</strong>
                    <span class="status-badge ${slot.status}">${slot.status.charAt(0).toUpperCase() + slot.status.slice(1)}</span>
                </div>
                <div class="detail-row">
                    <strong>Location:</strong>
                    <span>${slot.location}</span>
                </div>
                <div class="detail-row">
                    <strong>Type:</strong>
                    <span>${slot.type.charAt(0).toUpperCase() + slot.type.slice(1)}</span>
                </div>
                <div class="detail-row">
                    <strong>Price:</strong>
                    <span>$${slot.price}/hour</span>
                </div>
                <div class="detail-row">
                    <strong>Last Updated:</strong>
                    <span>${slot.lastUpdated.toLocaleString()}</span>
                </div>
            </div>
        `;

        // Set up action buttons based on slot status
        modalFooter.innerHTML = '';
        if (slot.status === 'available') {
            const bookBtn = document.createElement('button');
            bookBtn.className = 'btn btn-success';
            bookBtn.textContent = 'Book Slot';
            bookBtn.addEventListener('click', () => {
                this.bookSlot(slot);
                this.closeModal();
            });
            modalFooter.appendChild(bookBtn);
        } else if (slot.status === 'reserved' && this.isLoggedIn) {
            const cancelBtn = document.createElement('button');
            cancelBtn.className = 'btn btn-danger';
            cancelBtn.textContent = 'Cancel Booking';
            cancelBtn.addEventListener('click', () => {
                this.cancelBooking(slot);
                this.closeModal();
            });
            modalFooter.appendChild(cancelBtn);
        }

        const closeBtn = document.createElement('button');
        closeBtn.className = 'btn btn-primary';
        closeBtn.textContent = 'Close';
        closeBtn.addEventListener('click', () => this.closeModal());
        modalFooter.appendChild(closeBtn);

        modal.classList.add('show');
    }

    closeModal() {
        document.getElementById('slotModal').classList.remove('show');
    }

    // Booking Management
    bookSlot(slot) {
        if (!this.isLoggedIn) {
            this.showToast('Please login to book a slot', 'warning');
            return;
        }

        const booking = {
            id: Date.now(),
            slotId: slot.id,
            slotNumber: slot.number,
            userId: this.currentUser.id,
            startTime: new Date(),
            endTime: new Date(Date.now() + 2 * 60 * 60 * 1000), // 2 hours from now
            status: 'active',
            price: slot.price
        };

        this.bookings.push(booking);
        slot.status = 'reserved';
        
        this.renderParkingMap();
        this.updateStats();
        this.showToast(`Slot ${slot.number} booked successfully!`, 'success');
    }

    cancelBooking(slot) {
        const booking = this.bookings.find(b => b.slotId === slot.id && b.status === 'active');
        if (booking) {
            booking.status = 'cancelled';
            slot.status = 'available';
            
            this.renderParkingMap();
            this.updateStats();
            this.showToast(`Booking for slot ${slot.number} cancelled`, 'info');
        }
    }

    loadBookings() {
        const bookingsList = document.getElementById('bookingsList');
        bookingsList.innerHTML = '';

        if (this.bookings.length === 0) {
            bookingsList.innerHTML = `
                <div class="no-bookings">
                    <i class="fas fa-calendar-times"></i>
                    <h3>No bookings found</h3>
                    <p>You haven't made any bookings yet.</p>
                </div>
            `;
            return;
        }

        this.bookings.forEach(booking => {
            const bookingElement = document.createElement('div');
            bookingElement.className = 'booking-item';
            
            bookingElement.innerHTML = `
                <div class="booking-info">
                    <div class="booking-slot">Slot ${booking.slotNumber}</div>
                    <div class="booking-time">
                        ${booking.startTime.toLocaleString()} - ${booking.endTime.toLocaleString()}
                    </div>
                </div>
                <div class="booking-status ${booking.status}">${booking.status}</div>
                <div class="booking-actions">
                    ${booking.status === 'active' ? 
                        `<button class="btn btn-danger" onclick="app.cancelBookingById(${booking.id})">Cancel</button>` : 
                        ''
                    }
                </div>
            `;
            
            bookingsList.appendChild(bookingElement);
        });
    }

    cancelBookingById(bookingId) {
        const booking = this.bookings.find(b => b.id === bookingId);
        if (booking) {
            const slot = this.parkingSlots.find(s => s.id === booking.slotId);
            if (slot) {
                this.cancelBooking(slot);
                this.loadBookings();
            }
        }
    }

    // Reports
    loadReports() {
        this.updateReports('today');
    }

    updateReports(period) {
        // Mock report data
        const reportData = {
            today: { revenue: 1250, utilization: 78, peakTime: '9:00 AM - 5:00 PM' },
            week: { revenue: 8750, utilization: 82, peakTime: '8:00 AM - 6:00 PM' },
            month: { revenue: 35000, utilization: 75, peakTime: '9:00 AM - 5:00 PM' },
            year: { revenue: 420000, utilization: 80, peakTime: '9:00 AM - 5:00 PM' }
        };

        const data = reportData[period] || reportData.today;
        
        document.getElementById('totalRevenue').textContent = data.revenue.toLocaleString();
        document.getElementById('utilizationRate').textContent = data.utilization + '%';
        document.getElementById('peakTime').textContent = data.peakTime;
    }

    // Profile Settings
    loadProfileSettings() {
        if (this.currentUser) {
            document.getElementById('profileName').value = this.currentUser.name;
            document.getElementById('profileEmail').value = this.currentUser.email;
            document.getElementById('profilePhone').value = this.currentUser.phone || '';
        }
    }

    updateProfile(e) {
        const formData = new FormData(e.target);
        const name = formData.get('name');
        const email = formData.get('email');
        const phone = formData.get('phone');
        
        // Validate inputs
        if (!name || name.trim().length < 2) {
            this.showToast('Name must be at least 2 characters', 'error');
            return;
        }
        
        if (!this.validateEmail(email)) {
            this.showToast('Please enter a valid email address', 'error');
            return;
        }
        
        if (phone && !this.validatePhone(phone)) {
            this.showToast('Please enter a valid phone number', 'error');
            return;
        }
        
        if (this.currentUser) {
            this.currentUser.name = name.trim();
            this.currentUser.email = email;
            this.currentUser.phone = phone;
            
            this.saveUserData();
            this.updateUserInterface();
            this.showToast('Profile updated successfully!', 'success');
        }
    }

    // Auto Refresh
    startAutoRefresh() {
        this.stopAutoRefresh();
        this.autoRefreshInterval = setInterval(() => {
            this.refreshParkingMap();
        }, 30000); // 30 seconds
    }

    stopAutoRefresh() {
        if (this.autoRefreshInterval) {
            clearInterval(this.autoRefreshInterval);
            this.autoRefreshInterval = null;
        }
    }

    refreshParkingMap() {
        // Simulate real-time updates with throttling
        const throttledUpdate = this.throttle(() => {
            this.parkingSlots.forEach(slot => {
                if (Math.random() < 0.1) { // 10% chance of status change
                    const statuses = ['available', 'occupied', 'reserved'];
                    slot.status = statuses[Math.floor(Math.random() * statuses.length)];
                    slot.lastUpdated = new Date();
                }
            });
            
            this.renderParkingMap();
            this.updateStats();
        }, 1000); // Throttle to max once per second
        
        throttledUpdate();
    }

    updateStats() {
        const total = this.parkingSlots.length;
        const available = this.parkingSlots.filter(s => s.status === 'available').length;
        const occupied = this.parkingSlots.filter(s => s.status === 'occupied').length;
        const reserved = this.parkingSlots.filter(s => s.status === 'reserved').length;

        document.getElementById('totalSlots').textContent = total;
        document.getElementById('availableSlots').textContent = available;
        document.getElementById('occupiedSlots').textContent = occupied;
        document.getElementById('reservedSlots').textContent = reserved;
    }

    // User Interface
    updateUserInterface() {
        if (this.currentUser) {
            document.getElementById('userName').textContent = this.currentUser.name;
            document.getElementById('logoutBtn').style.display = 'block';
        }
    }

    // Data Persistence
    saveUserData() {
        localStorage.setItem('smartGarageUser', JSON.stringify(this.currentUser));
        localStorage.setItem('smartGarageBookings', JSON.stringify(this.bookings));
    }

    loadUserData() {
        const savedUser = localStorage.getItem('smartGarageUser');
        const savedBookings = localStorage.getItem('smartGarageBookings');
        
        if (savedUser) {
            this.currentUser = JSON.parse(savedUser);
            this.isLoggedIn = true;
            this.updateUserInterface();
        }
        
        if (savedBookings) {
            this.bookings = JSON.parse(savedBookings);
        }
    }

    clearUserData() {
        localStorage.removeItem('smartGarageUser');
        localStorage.removeItem('smartGarageBookings');
    }

    // Utility Functions
    showLoading(show) {
        const overlay = document.getElementById('loadingOverlay');
        if (show) {
            overlay.classList.add('show');
        } else {
            overlay.classList.remove('show');
        }
    }

    // Performance optimizations
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    throttle(func, limit) {
        let inThrottle;
        return function() {
            const args = arguments;
            const context = this;
            if (!inThrottle) {
                func.apply(context, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    }

    // Enhanced error handling
    handleError(error, context = 'Unknown') {
        console.error(`Error in ${context}:`, error);
        this.showToast(`An error occurred: ${error.message || 'Unknown error'}`, 'error');
    }

    // Data validation
    validateEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    }

    validatePhone(phone) {
        const re = /^[\+]?[1-9][\d]{0,15}$/;
        return re.test(phone.replace(/\s/g, ''));
    }

    showToast(message, type = 'info') {
        const container = document.getElementById('toastContainer');
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        
        const icon = {
            success: 'fas fa-check-circle',
            error: 'fas fa-exclamation-circle',
            warning: 'fas fa-exclamation-triangle',
            info: 'fas fa-info-circle'
        }[type];

        toast.innerHTML = `
            <i class="${icon}"></i>
            <span>${message}</span>
            <button class="toast-close" onclick="this.parentElement.remove()">
                <i class="fas fa-times"></i>
            </button>
        `;
        
        container.appendChild(toast);
        
        // Auto remove after 5 seconds
        setTimeout(() => {
            if (toast.parentElement) {
                toast.remove();
            }
        }, 5000);
    }

    async simulateApiCall(delay = 1000) {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                if (Math.random() < 0.95) { // 95% success rate
                    resolve();
                } else {
                    reject(new Error('API call failed'));
                }
            }, delay);
        });
    }

    showNewBookingModal() {
        if (!this.isLoggedIn) {
            this.showToast('Please login to make a booking', 'warning');
            return;
        }
        
        // Show available slots for booking
        const availableSlots = this.parkingSlots.filter(s => s.status === 'available');
        
        if (availableSlots.length === 0) {
            this.showToast('No available slots at the moment', 'warning');
            return;
        }
        
        // For demo purposes, book the first available slot
        this.bookSlot(availableSlots[0]);
    }
}

// Initialize the application
const app = new SmartGarageSystem();

// Add some CSS for slot details modal
const style = document.createElement('style');
style.textContent = `
    .slot-details {
        display: flex;
        flex-direction: column;
        gap: 1rem;
    }
    
    .detail-row {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 0.5rem 0;
        border-bottom: 1px solid #e0e0e0;
    }
    
    .detail-row:last-child {
        border-bottom: none;
    }
    
    .status-badge {
        padding: 0.25rem 0.75rem;
        border-radius: 20px;
        font-size: 0.8rem;
        font-weight: 600;
        text-transform: uppercase;
    }
    
    .status-badge.available {
        background: #e8f5e8;
        color: #4caf50;
    }
    
    .status-badge.occupied {
        background: #ffebee;
        color: #f44336;
    }
    
    .status-badge.reserved {
        background: #fff3e0;
        color: #ff9800;
    }
    
    .status-badge.maintenance {
        background: #f5f5f5;
        color: #757575;
    }
    
    .no-bookings {
        text-align: center;
        padding: 3rem;
        color: #666;
    }
    
    .no-bookings i {
        font-size: 4rem;
        margin-bottom: 1rem;
        color: #ccc;
    }
    
    .no-bookings h3 {
        margin-bottom: 0.5rem;
        color: #333;
    }
`;
document.head.appendChild(style);
