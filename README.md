# Jegan Bakery & Restaurant - Web Application

A fully functional, multi-tab web application for managing bakery and restaurant operations, built with pure HTML, CSS, and JavaScript.

## Features

- **Home Page**: Introduction and information about the business
- **Bakery POS**: Complete point-of-sale system for bakery items
- **Restaurant POS**: Complete point-of-sale system for restaurant items
- **Production Entry**: Track production entries with estimated sales
- **Revenue Tracking**: View and filter revenue from all sources
- **Sales Report**: Daily insights plus flexible range filters
- **Contact Page**: Contact form and business information
- **Admin Panel**: Menu management, QR code updates, backup/restore, and multi-admin control
- **Branch Isolation**: Every branch operates on its own data slice (menus, carts, invoices, production, revenue, QR codes)

## Getting Started

1. Open `index.html` in a modern web browser
2. No installation or backend required - everything runs in the browser
3. All data is stored locally in your browser's localStorage

## Admin Access

Default accounts (you can add/edit/delete more inside Admin Settings → Admin Accounts):

| Username        | Password  | Role        | Branch Access |
|-----------------|-----------|-------------|---------------|
| `admin`         | `jegan123`| superadmin  | All branches  |
| `manaparai_mgr` | `mgr123`  | manager     | Manaparai     |
| `trichy_mgr`    | `mgr123`  | manager     | Trichy        |
| `madurai_mgr`   | `mgr123`  | manager     | Madurai       |

Super admins can manage other admin accounts, while managers can only access their permitted branches.

## Usage

### Bakery/Restaurant POS

1. Browse items in the menu
2. Use search and category filters to find items
3. Click "Add to Cart" to add items
4. View cart and adjust quantities
5. Proceed to payment
6. Choose payment method (Cash or UPI/QR)
7. Complete payment to generate invoice
8. Print invoice or return to menu

### Production Entry

1. Click "Add Entry" to add a new production record
2. Fill in item name, date, quantity, and average price
3. Estimated sales are calculated automatically
4. Edit or delete entries as needed
5. Export data as PDF or Excel

### Revenue Tracking

1. Automatically displays only today's successful payments
2. Breaks totals down by Bakery vs Restaurant
3. Review the itemised list for each bill of the day

### Sales Report

1. Shows daily bakery/restaurant totals by default
2. Use filters to fetch weekly, monthly, yearly, or custom-day totals
3. Choose Bakery, Restaurant, or Both as the source
4. Export the filtered list as PDF/XLS

### Admin Settings

1. Login with admin credentials (branch selection required)
2. Super admins manage menus, QR codes, branch backups, and other admins
3. Managers can only access billing pages plus their daily revenue snapshot
4. Download/restore backups (captures all `jegan_*` localStorage keys)

## Data Storage

Branch-aware data lives inside keys formatted as `jegan_<branch>_<resource>`, for example:

- `jegan_manaparai_bakery_menu`
- `jegan_trichy_revenue_logs`
- `jegan_madurai_admin_qr`

Global/shared keys:
- `jegan_dark_mode` - Dark mode preference
- `jegan_branch` - Selected branch
- `jegan_admin_logged_in` - Admin login state
- `jegan_admin_user` / `jegan_admin_role` - Current admin details
- `jegan_admin_accounts` - All admin account definitions

## Browser Compatibility

Works best on modern browsers:
- Chrome/Edge (recommended)
- Firefox
- Safari
- Opera

## Responsive Design

The application is fully responsive and works on:
- Mobile phones
- Tablets
- Desktop computers

## Dark Mode

Toggle dark mode using the moon/sun icon in the header. Your preference is saved automatically.

## Notes

- All data persists in localStorage until manually cleared
- Invoice numbers are auto-generated and increment automatically
- Charts update automatically based on revenue data
- PDF and Excel exports are generated client-side
- No internet connection required after initial page load (except for CDN libraries)

## Support

For issues or questions, please contact the development team.

