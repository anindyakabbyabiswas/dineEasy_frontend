# DineEasy Restaurant Management System

A comprehensive, modern restaurant management system built with Next.js, TypeScript, and Tailwind CSS. Features intuitive interfaces for both customers and restaurant staff with role-based access control.

## 🚀 Features

### Customer Panel
- **Beautiful Glassmorphic UI**: Modern, responsive design with glassmorphic effects
- **Menu Browsing**: Browse menu items with search and category filtering
- **Shopping Cart**: Add/remove items, adjust quantities, view cart summary
- **Order Management**: Track order status, view order history
- **Multiple Order Types**: Support for dine-in, takeaway, and delivery
- **Real-time Updates**: Live order status updates
- **Profile Management**: Personal information and preferences

### Employee Panel (Role-Based Access)

#### 👨‍💼 Admin
- **Full System Access**: Complete control over all features
- **Employee Management**: Add, edit, and manage staff members
- **System Settings**: Configure restaurant-wide settings
- **Analytics & Reports**: Comprehensive business insights
- **Menu Management**: Full control over menu items and categories
- **Table Management**: Add, edit, and configure tables
- **Payment Processing**: Handle all payment operations

#### 👔 Manager
- **Staff Oversight**: View and manage employee information
- **Menu Control**: Manage menu items, pricing, and availability
- **Table Operations**: Monitor table status and manage reservations
- **Payment Management**: Process payments and handle refunds
- **Analytics**: View business performance metrics
- **Order Management**: Oversee all restaurant orders

#### 👨‍🍳 Chef
- **Kitchen Dashboard**: Specialized interface for kitchen operations
- **Order Management**: View assigned orders with priority levels
- **Preparation Tracking**: Real-time order status updates
- **Time Management**: Track preparation time and estimated completion
- **Menu Access**: View and manage menu items
- **Special Instructions**: Handle customer special requests

#### 🧑‍💼 Waiter
- **Service Dashboard**: Optimized for front-of-house operations
- **Order Creation**: Create new orders for customers
- **Table Management**: Monitor table status and manage sessions
- **Payment Collection**: Process customer payments
- **Customer Service**: Handle customer requests and special orders

## 🛠️ Technical Stack

- **Frontend**: Next.js 14, React 18, TypeScript
- **Styling**: Tailwind CSS with custom glassmorphic components
- **UI Components**: Custom component library with shadcn/ui
- **State Management**: React hooks and context
- **API Integration**: RESTful API client with error handling
- **Authentication**: JWT-based authentication system
- **Real-time Updates**: WebSocket-like polling for live data

## 📱 User Interface Features

### Glassmorphic Design
- Translucent, blurred backgrounds
- Subtle borders and shadows
- Smooth animations and transitions
- Responsive design for all devices

### Interactive Elements
- Hover effects and micro-interactions
- Smooth transitions between states
- Loading states and skeleton screens
- Toast notifications for user feedback

## 🔐 Security & Permissions

### Role-Based Access Control
- **Admin**: Full system access
- **Manager**: Operational management access
- **Chef**: Kitchen-specific features
- **Waiter**: Service and order management
- **Customer**: Menu browsing and ordering

### Authentication
- JWT token-based authentication
- Automatic token refresh
- Secure logout functionality
- Role verification on protected routes

## 📊 Dashboard Features

### Customer Dashboard
- Menu browsing with search and filters
- Shopping cart management
- Order tracking and history
- Profile settings and preferences

### Employee Dashboard
- Real-time order monitoring
- Table status overview
- Payment processing
- Staff management (admin/manager)
- Menu management (chef/manager)
- Analytics and reporting

## 🍽️ Menu Management

### Menu Item Features
- Name, description, and pricing
- Category classification
- Image support
- Preparation time estimates
- Calorie information
- Allergen warnings
- Custom tags
- Featured item designation

### Menu Operations
- Add new menu items
- Edit existing items
- Toggle availability
- Category management
- Bulk operations (admin only)

## 🪑 Table Management

### Table Features
- Table numbering and capacity
- Status tracking (available, occupied, reserved, maintenance)
- Location information
- Session management
- Customer count tracking
- Order association

### Table Operations
- Start new table sessions
- End active sessions
- Monitor table status
- Add new tables (admin only)
- Edit table properties (admin only)

## 💳 Payment Processing

### Payment Features
- Multiple payment methods
- Order association
- Status tracking
- Refund processing
- Transaction history
- Customer information

### Payment Operations
- Process payments
- Handle refunds
- View transaction details
- Export payment data
- Payment analytics

## 📈 Analytics & Reporting

### Business Metrics
- Daily, weekly, and monthly revenue
- Order statistics and trends
- Table utilization rates
- Popular menu items
- Customer order patterns
- Staff performance metrics

### Report Types
- Revenue reports
- Order status breakdowns
- Table occupancy reports
- Menu performance analysis
- Customer behavior insights

## 🔄 Real-time Features

### Live Updates
- Order status changes
- Table status updates
- Payment processing
- Menu availability changes
- Staff activity monitoring

### Notifications
- New order alerts
- Payment confirmations
- Table status changes
- System updates
- Error notifications

## 📱 Responsive Design

### Device Support
- Desktop computers
- Tablets
- Mobile phones
- Touch interfaces
- High-resolution displays

### Adaptive Layouts
- Flexible grid systems
- Responsive navigation
- Touch-friendly controls
- Optimized for all screen sizes

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or pnpm
- Modern web browser

### Installation
```bash
# Clone the repository
git clone https://github.com/your-username/dineEasy.git

# Navigate to project directory
cd dineEasy

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.local

# Start development server
npm run dev
```

### Environment Variables
```env
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_APP_NAME=DineEasy
```

## 🏗️ Project Structure

```
dineEasy/
├── app/                    # Next.js app directory
│   ├── customer/          # Customer panel routes
│   ├── employee/          # Employee panel routes
│   └── globals.css        # Global styles
├── components/            # React components
│   ├── customer/          # Customer-specific components
│   ├── employee/          # Employee-specific components
│   ├── ui/               # Reusable UI components
│   └── dashboard/        # Dashboard components
├── lib/                  # Utility libraries
│   ├── api.ts           # API client
│   ├── auth.ts          # Authentication utilities
│   └── utils.ts         # Helper functions
├── hooks/               # Custom React hooks
├── public/              # Static assets
└── styles/              # Additional stylesheets
```

## 🎨 Customization

### Theme Configuration
- Primary and secondary colors
- Typography settings
- Spacing and layout
- Component styling
- Dark/light mode support

### Component Customization
- Modular component architecture
- Props-based customization
- CSS-in-JS support
- Tailwind utility classes

## 🔧 API Integration

### Endpoints
- Authentication endpoints
- Menu management
- Order processing
- Table management
- Payment processing
- Analytics and reporting

### Error Handling
- Graceful error fallbacks
- User-friendly error messages
- Retry mechanisms
- Offline support

## 📱 Mobile Optimization

### Touch Interface
- Touch-friendly buttons
- Swipe gestures
- Responsive touch targets
- Mobile-optimized layouts

### Performance
- Optimized images
- Lazy loading
- Efficient state management
- Minimal bundle size

## 🧪 Testing

### Testing Strategy
- Unit tests for components
- Integration tests for API
- End-to-end testing
- Performance testing
- Accessibility testing

### Quality Assurance
- Code linting
- Type checking
- Performance monitoring
- Error tracking
- User feedback collection

## 🚀 Deployment

### Production Build
```bash
# Build for production
npm run build

# Start production server
npm start
```

### Deployment Options
- Vercel (recommended)
- Netlify
- AWS Amplify
- Docker containers
- Traditional hosting

## 🤝 Contributing

### Development Guidelines
- Follow TypeScript best practices
- Use conventional commit messages
- Maintain component documentation
- Write comprehensive tests
- Follow accessibility guidelines

### Code Standards
- ESLint configuration
- Prettier formatting
- TypeScript strict mode
- Component prop validation
- Error boundary implementation

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Next.js team for the amazing framework
- Tailwind CSS for the utility-first CSS framework
- shadcn/ui for the beautiful component library
- Lucide for the excellent icon set
- All contributors and users of DineEasy

## 📞 Support

For support and questions:
- Create an issue on GitHub
- Contact the development team
- Check the documentation
- Join our community forum

---

**DineEasy** - Making restaurant management easy and efficient! 🍽️✨
