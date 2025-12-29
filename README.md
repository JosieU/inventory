# Inventory Management Web Application

A full-stack web application for daily inventory tracking. Track products at the start of the day, record remaining items at the end of the day, and automatically calculate sales and revenue.

## Features

1. **Start of Day Entry**: Enter products with quantities and prices at the beginning of the day
2. **End of Day Entry**: Record remaining items, automatically calculating sold quantities and revenue
3. **View Output**: View all transactions and sales summaries
4. **Edit/Delete**: Edit or delete any entry with admin password verification (popup)
5. **Reports**: Filter and view sales reports by specific date ranges
6. **Admin Settings**: Manage users and change passwords (requires admin password)

## Tech Stack

- **Backend**: Node.js, Express.js, SQLite
- **Frontend**: React, Vite
- **Authentication**: JWT tokens
- **Database**: SQLite (no setup required)

## Installation

1. **Install dependencies**:
   ```bash
   npm run install-all
   ```

2. **Start the development servers**:
   ```bash
   npm run dev
   ```

   This will start:
   - Backend server on `http://localhost:5000`
   - Frontend development server on `http://localhost:3000`

## Login & Access

### Login Credentials
- **Username**: `umukozi` (default)
- **Password**: `umukozi` (default)
- **Everyone uses the same login** - both employees and store owners use these credentials to access the application
- All users can view data, enter products, record transactions, and view reports

### Admin Tab (Store Owner Access)
- **Default umuyobozi**: `nyirubwoba` (separate from login password)
- Admin password is required to:
  - Access the Admin tab
  - Change the admin password
  - Change login credentials
  - Edit or delete entries (when clicking Edit/Delete buttons)
- **Note**: The admin password is separate from login credentials. Only store owners should know this password. If an employee figures it out, the store owner can change it in the Admin tab.

## Usage

1. **Start of Day**:
   - Navigate to "Start of Day" tab
   - Enter product name, quantity, unit price, and date
   - Total price is automatically calculated (quantity × unit price)
   - View all products entered for the day
   - Click "Edit" or "Delete" to modify entries (admin password required)

2. **End of Day**:
   - Navigate to "End of Day" tab
   - Select a product and enter remaining quantity
   - System automatically calculates:
     - Sold quantity = Initial quantity - Remaining quantity
     - Revenue = Sold quantity × Unit price
   - View sales summary with totals
   - Click "Edit" or "Delete" to modify transactions (admin password required)

3. **Reports**:
   - Navigate to "Reports" tab
   - Select date range to filter
   - View detailed sales report with totals

4. **Admin Tab** (Store Owner Access):
   - Navigate to "Admin" tab
   - **Password required**: Enter admin password to access
   - Change the admin password (used for Admin tab access and edit/delete operations)
   - If an employee figures out the admin password, you can change it here

### Editing/Deleting Entries:

- Click "Edit" or "Delete" button on any product or transaction
- A popup will ask for admin password (Store Owner access required)
- After verification, you can edit or delete the entry

### Admin Tab (Store Owner):

- Click "Admin" tab in navigation
- Enter admin password (Store Owner access)
- Once verified, you can:
  - View all employee accounts
  - Change any employee's password
  - Create new employee accounts

## Project Structure

```
inventory/
├── server/
│   └── index.js          # Express backend server
├── client/
│   ├── src/
│   │   ├── components/   # React components
│   │   ├── utils/        # API and auth utilities
│   │   └── App.jsx       # Main app component
│   └── package.json
├── package.json
└── README.md
```

## API Endpoints

- `POST /api/auth/login` - User login
- `POST /api/products` - Create product (start of day)
- `GET /api/products` - Get products (with optional date filter)
- `POST /api/transactions` - Create transaction (end of day)
- `GET /api/transactions` - Get transactions (with optional date filter)
- `GET /api/reports` - Get sales report (with date range)
- `POST /api/auth/verify-admin` - Verify admin password
- `PUT /api/admin/password` - Change admin password (requires current admin password)
- `PUT /api/products/:id` - Update product (requires admin password in body)
- `DELETE /api/products/:id` - Delete product (requires admin password in body)
- `PUT /api/transactions/:id` - Update transaction (requires admin password in body)
- `DELETE /api/transactions/:id` - Delete transaction (requires admin password in body)

## Database

The application uses SQLite database (`server/inventory.db`) which is automatically created on first run. The database includes:

- **users**: User accounts (admin/employee roles)
- **products**: Products entered at start of day
- **transactions**: End of day transactions with sales data

## Security

- JWT-based authentication
- Password hashing with bcrypt
- Admin password verification required for edit/delete operations
- All users can view data, but modifications require admin password

## Production Deployment

For production:

1. Set `JWT_SECRET` environment variable
2. Use a production database (PostgreSQL, MySQL, etc.)
3. Build the frontend: `npm run build`
4. Serve the built files with a production server

## License

ISC

