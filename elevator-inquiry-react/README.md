# Elevator Inquiry React App

A modern, responsive React application for elevator inquiry and pricing calculations.

## Features

- **Multi-step Form**: 7-step wizard interface
- **Real-time Calculations**: Automatic cable length and weight calculations
- **Responsive Design**: Works on desktop, tablet, and mobile
- **Persian/Farsi Support**: RTL layout and Persian language
- **Modern UI**: Beautiful gradient design with smooth animations
- **Data Validation**: Form validation and error handling
- **API Integration**: Connects to backend API or WordPress

## Steps

1. **Basic Information**: Building details and contact information
2. **Door & Rail**: Door type and rail specifications
3. **Mechanical**: Motor type and mechanical specifications
4. **System**: Elevator system type and drive specifications
5. **Accessories**: Optional accessories and equipment
6. **Parts Selection**: Motor, sheave, rope, and other parts selection
7. **Summary**: Final review and submission

## Installation

```bash
# Install dependencies
npm install

# Start development server
npm start

# Build for production
npm run build
```

## Configuration

### API Configuration

The app tries to connect to APIs in this order:
1. Backend API (http://localhost:3001/api)
2. WordPress API (/wp-json/eiw/v1/)
3. Sample data (fallback)

### Environment Variables

Create a `.env` file:
```
REACT_APP_API_URL=http://localhost:3001/api
REACT_APP_WORDPRESS_URL=https://your-wordpress-site.com
```

## Usage

### Standalone
```bash
npm start
```
Open http://localhost:3000

### WordPress Integration
Use the shortcode in WordPress:
```
[elevator_inquiry_react url="http://localhost:3000"]
```

### Iframe Integration
```html
<iframe 
  src="http://localhost:3000" 
  width="100%" 
  height="800px"
  frameborder="0">
</iframe>
```

## Components

### Main Components
- `ElevatorInquiryForm`: Main form container
- `StepIndicator`: Progress indicator
- `BasicInfoStep`: Building and contact information
- `DoorRailStep`: Door and rail specifications
- `MechanicalStep`: Mechanical system details
- `SystemStep`: System type and specifications
- `AccessoriesStep`: Optional accessories
- `PartsSelectionStep`: Parts selection with compatibility
- `SummaryStep`: Final review and submission

### Hooks
- `useElevatorData`: Data fetching and API integration

### Utils
- `calculations.js`: Elevator calculation formulas
- `formatPrice`: Price formatting utilities

## Calculations

The app includes comprehensive elevator calculations:

### Cable Lengths
- Travel cable: `10 + (avgHeightPerFloor * stops)`
- Wire 4: `50m`
- Telephone wire: `10 + (avgHeightPerFloor * stops)`
- Call wire 6: `(2 * 2) + avgHeightPerFloor + stops`
- Wire 75 loops: Based on door type
- Cable 10/8/11: Based on sheave and system ratio
- Duct: `(2 * 10) + (avgHeightPerFloor * stops)`

### Weight Calculations
- People weight: `capacity * 75kg`
- Cabin weight: Estimated based on capacity
- Total weight: `peopleWeight + cabinWeight`
- Counter weight: `totalWeight * 1.02` (2% safety factor)

## Styling

- **Styled Components**: CSS-in-JS styling
- **Global Styles**: Consistent design system
- **Responsive**: Mobile-first design
- **Animations**: Smooth transitions and hover effects
- **RTL Support**: Right-to-left layout for Persian

## Browser Support

- Chrome 60+
- Firefox 60+
- Safari 12+
- Edge 79+

## Development

### Project Structure
```
src/
├── components/
│   ├── steps/
│   ├── ElevatorInquiryForm.js
│   └── StepIndicator.js
├── hooks/
│   └── useElevatorData.js
├── styles/
│   └── GlobalStyle.js
├── utils/
│   └── calculations.js
└── App.js
```

### Adding New Steps
1. Create component in `src/components/steps/`
2. Add to `STEPS` array in `ElevatorInquiryForm.js`
3. Update form data structure if needed

### Adding New Calculations
1. Add function to `src/utils/calculations.js`
2. Import and use in components
3. Update summary display

## Production Deployment

### Build
```bash
npm run build
```

### Deploy to Static Hosting
- Netlify
- Vercel
- GitHub Pages
- AWS S3

### Deploy to Server
```bash
# Build the app
npm run build

# Serve with nginx or Apache
# Point document root to build/ directory
```

## Integration with WordPress

1. Install the WordPress plugin
2. Use the shortcode: `[elevator_inquiry_react]`
3. Configure the React app URL
4. The iframe will load the React app

## Troubleshooting

### Common Issues

**API Connection Failed**
- Check if backend server is running
- Verify API URLs in configuration
- Check CORS settings

**Form Not Loading**
- Check browser console for errors
- Verify all dependencies are installed
- Check if all step components exist

**Calculations Not Working**
- Verify form data is being passed correctly
- Check calculation functions in utils
- Ensure all required fields are filled

### Debug Mode
Enable debug mode by setting:
```javascript
localStorage.setItem('debug', 'true');
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - see LICENSE file for details.