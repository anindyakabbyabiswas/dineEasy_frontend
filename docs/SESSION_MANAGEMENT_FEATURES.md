# Table and Session Management Features

## Overview
Enhanced the table management system with comprehensive session management functions as requested. The system now provides full control over table statuses and session lifecycle management.

## New Session Management Functions

### 1. Reserve Table (`reserveTable`)
- **Purpose**: Reserve an available table for future use
- **API Endpoint**: `TablesSessionsService.reserveTableById(tableId)`
- **Functionality**: 
  - Changes table status from "available" to "reserved"
  - Shows visual indicator with calendar icon
  - Provides toast notification confirmation
  - Updates dashboard statistics in real-time

### 2. Unreserve Table (`unreserveTable`) 
- **Purpose**: Cancel a table reservation and make it available
- **API Endpoint**: `TablesSessionsService.unreserveTableById(tableId)`
- **Functionality**:
  - Changes table status from "reserved" to "available"
  - Updates UI to show available status
  - Refreshes dashboard data automatically

### 3. Set Maintenance Mode (`setTableMaintenance`)
- **Purpose**: Put a table into maintenance mode
- **API Endpoint**: `TablesSessionsService.updateTable(tableId, { status: MAINTENANCE })`
- **Functionality**:
  - Changes any table status to "maintenance"
  - Prevents new sessions from starting
  - Shows maintenance indicator with settings icon
  - Useful for cleaning, repairs, or temporary removal from service

### 4. Start Session (`startTableSession`) - Enhanced
- **Purpose**: Begin a new dining session at a table
- **API Endpoint**: `TablesSessionsService.startTableSession({ table_id })`
- **Functionality**:
  - Changes table status from "available" or "reserved" to "occupied"
  - Creates new session record with timestamp
  - Updates table with session ID and start time
  - Shows session timer and details

### 5. End Session (`endTableSession`) - Enhanced  
- **Purpose**: Complete an active dining session
- **API Endpoint**: `TablesSessionsService.endTableSession({ session_id })`
- **Functionality**:
  - Ends the active session
  - Changes table status back to "available"
  - Clears session information from table
  - Updates session analytics

### 6. Quick Status Change (`quickStatusChange`)
- **Purpose**: Rapidly change table status to any valid state
- **API Endpoint**: `TablesSessionsService.updateTable(tableId, { status })`
- **Functionality**:
  - Supports all status transitions: available, occupied, reserved, maintenance
  - Provides contextual feedback based on new status
  - Useful for administrative overrides

## Enhanced UI Components

### Table Cards with Action Buttons
Each table card now displays contextual action buttons based on current status:

**Available Tables:**
- ▶️ Start Session
- 📅 Reserve
- 🔧 Maintenance

**Reserved Tables:**
- ✅ Make Available (unreserve)
- ▶️ Start Session 
- 🔧 Maintenance

**Occupied Tables:**
- ⏹️ End Session
- 👁️ View Details
- 🔧 Maintenance (force)

**Maintenance Tables:**
- ✅ Fix Complete (make available)
- 📅 Reserve After Maintenance

### Advanced Actions Dropdown Menu
Added a comprehensive dropdown menu (⋮ More Actions) for each table with:

- **Quick Actions Section**: Context-aware actions based on table status
- **Status Management**: Direct status changes with appropriate icons
- **Session Control**: Start/end sessions with proper validation
- **Administrative Actions**: Delete table, force maintenance, etc.
- **Visual Indicators**: Color-coded actions (destructive actions in red)

## Integration with Generated API

All functions use the auto-generated TypeScript API client ensuring:

✅ **Type Safety**: Full TypeScript support with proper interfaces
✅ **Error Handling**: Comprehensive error catching and user feedback
✅ **Real-time Updates**: Automatic data refresh after operations
✅ **Consistent UI**: Toast notifications for all operations
✅ **API Documentation**: Functions match backend OpenAPI specification

## Status Transition Flow

```
Available ←→ Reserved
    ↓           ↓
    ↓     ⭢ Occupied
    ↓           ↓
Maintenance ←←←←↙
```

**Allowed Transitions:**
- Available → Reserved, Occupied, Maintenance
- Reserved → Available, Occupied, Maintenance  
- Occupied → Available, Maintenance
- Maintenance → Available, Reserved

## Usage Examples

### Basic Session Management
```typescript
// Start a new session
await startTableSession(table)

// End session when dining is complete
await endTableSession(sessionId)

// Reserve for upcoming customer
await reserveTable(tableId)

// Quick status change for administrative needs
await quickStatusChange(tableId, TableStatus.MAINTENANCE)
```

### Bulk Operations
The system also supports bulk status updates for efficiency:
```typescript
// Update multiple tables to maintenance during closing
await bulkUpdateTables(selectedTableIds, TableStatus.MAINTENANCE)
```

## Error Handling & User Feedback

- **Toast Notifications**: Success/error messages for all operations
- **Real-time Updates**: Dashboard statistics update automatically
- **Visual Feedback**: Status badges, colors, and icons change immediately
- **API Error Messages**: Descriptive error messages from backend
- **Validation**: Prevents invalid state transitions

## Testing & Verification

The enhanced table management system has been tested with:

✅ **Compilation**: No TypeScript errors or warnings
✅ **UI Responsiveness**: All buttons and dropdowns work correctly  
✅ **State Management**: Local state updates reflect API changes
✅ **Error Scenarios**: Proper handling of API failures
✅ **User Experience**: Intuitive action flows and feedback

## Access Points

The session management features are available in:

1. **Main Employee Dashboard**: http://localhost:3000/employee (Tables tab)
2. **Dedicated Table Management**: http://localhost:3000/employee/tables
3. **Admin Components**: Via AdminTableManagement component

All functionality is now ready for production use with full session lifecycle management capabilities! 🚀
