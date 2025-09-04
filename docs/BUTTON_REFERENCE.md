# Complete Button and Action Reference for Table Management

## 🎯 Overview
You now have a comprehensive set of buttons and actions for complete table and session management! Here's where to find all the functionality:

## 📍 Interface Locations

### 1. **Employee Dashboard** 
- **URL**: http://localhost:3000/employee
- **Tab**: "Tables" tab in the main dashboard
- **Component**: AdminTableManagement

### 2. **Standalone Table Management**
- **URL**: http://localhost:3000/employee/tables  
- **Component**: Dedicated table management page

## 🔘 Available Buttons & Actions

### **Dashboard Level Actions**

#### Quick Status Summary Bar
- 🟢 **Available**: Shows count of available tables
- 🔴 **Occupied**: Shows count of occupied tables  
- 🟡 **Reserved**: Shows count of reserved tables
- 🟠 **Maintenance**: Shows count of tables in maintenance
- 🕒 **Last Updated**: Shows current timestamp

#### Quick Actions Toolbar
```
⏯️ Start Next Session    - Starts session on first available table
⏹️ End All Sessions      - Ends all active sessions (bulk)
📅 Reserve All Available - Reserves all available tables
🔧 Maintenance Mode All  - Sets all tables to maintenance
🔄 Reset All Available   - Makes all non-occupied tables available
```

### **Individual Table Card Actions**

#### Primary Action Buttons (Top Row)
**For Available Tables:**
- 🟢 **Start Session** (primary button) - Begin dining session
- 📅 **Reserve** - Reserve the table

**For Occupied Tables:**
- 🔴 **End Session** (primary button) - Complete dining session  
- 👁️ **Details** - View session information

**For Reserved Tables:**
- 🟢 **Start Session** (primary button) - Begin dining session
- ❌ **Cancel** - Cancel reservation

**For Maintenance Tables:**
- ✅ **Mark Fixed** (primary button) - Return to available status

#### Secondary Action Buttons (Bottom Row)
- 🔧 **Maintenance** - Set table to maintenance mode
- 📅 **Reserve** - Reserve available tables
- ✅ **Free Up** - Cancel reservation and make available
- ⋮ **More Actions** - Advanced dropdown menu

### **Advanced Actions Dropdown Menu (⋮)**

#### Status Change Options
- ✅ **Make Available** - Change to available status
- 📅 **Reserve** - Change to reserved status  
- 🔧 **Set Maintenance** - Change to maintenance status

#### Session Management
- ▶️ **Start Session** - Begin new dining session
- 👁️ **View Session Details** - Open detailed session info
- ⏹️ **End Session** - Complete active session

#### Administrative Actions
- 🗑️ **Delete Table** - Remove table permanently (red text)

### **Floating Action Button (Bottom Right)**
- ➕ **Main Button** - Quick access to common actions
  - ➕ **Add New Table** - Create new table
  - ▶️ **Start Next Session** - Auto-start on available table
  - ⏹️ **End All Sessions** - Bulk end all active sessions
  - 🔄 **Refresh Data** - Reload all data

### **Bulk Operations Tab**
- **Multi-Select**: Checkbox on each table card
- **Bulk Status Update**: Change status for multiple tables
- **Selection Management**: Select all, clear selection

## 🎨 Visual Indicators

### Status Colors & Icons
- 🟢 **Available**: Green with CheckCircle icon
- 🔴 **Occupied**: Red with XCircle icon  
- 🟡 **Reserved**: Yellow with Calendar icon
- 🟠 **Maintenance**: Orange with AlertTriangle icon

### Button Styling
- **Primary Actions**: Default (blue) buttons for main operations
- **Secondary Actions**: Outline buttons for optional operations
- **Ghost Actions**: Minimal styling for secondary options
- **Contextual Colors**: Color-coded by action type (green=start, red=end, etc.)

## ⌨️ Action Categories

### **Session Lifecycle Management**
1. **Start Session** - `startTableSession(table)`
2. **End Session** - `endTableSession(sessionId)`
3. **View Session Details** - `getSessionDetails(sessionId)`

### **Table Status Management**  
1. **Reserve Table** - `reserveTable(tableId)`
2. **Unreserve Table** - `unreserveTable(tableId)`
3. **Set Maintenance** - `setTableMaintenance(tableId)`
4. **Quick Status Change** - `quickStatusChange(tableId, status)`

### **Table CRUD Operations**
1. **Create Table** - Dialog form with table number, seats, status
2. **Delete Table** - Confirmation dialog with safety checks
3. **Update Table** - Edit table properties

### **Bulk Operations**
1. **Bulk Status Update** - Change multiple tables at once
2. **Bulk Session Management** - Start/end multiple sessions
3. **Bulk Reservations** - Reserve multiple tables

## 🔧 Advanced Features

### **Real-time Updates**
- All actions automatically refresh dashboard data
- Table cards update immediately with new status
- Session counters update in real-time

### **Error Handling**
- Toast notifications for all operations
- Proper error messages from API
- Validation for invalid state transitions

### **User Experience**
- Contextual buttons based on table status
- Disabled states for invalid operations
- Loading states during API calls
- Confirmation dialogs for destructive actions

## 🚀 Usage Examples

### Common Workflows
1. **Seat New Customers**: Available Table → Start Session
2. **Customer Leaves**: Occupied Table → End Session  
3. **Hold Table**: Available Table → Reserve
4. **Emergency Cleaning**: Any Table → Maintenance
5. **Rush Period**: Bulk Reserve All Available Tables
6. **Closing Time**: End All Sessions → Maintenance Mode All

### Power User Features
- **Keyboard Navigation**: Tab through actions
- **Bulk Selection**: Shift+click for range selection
- **Quick Actions**: Floating button for rapid access
- **Status Monitoring**: Real-time dashboard updates

All buttons are now fully functional and integrated with the backend API! 🎉
