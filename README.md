# Friendship CRM

A simple, elegant CRM (Customer Relationship Management) application designed to help you maintain and nurture your friendships. Track your friends, log interactions, and never forget to stay in touch with the people who matter most.

## Features

- **Friend Management**: Add, edit, and organize your friends with detailed information
- **Contact Information**: Store emails, phone numbers, birthdays, and custom notes
- **Tagging System**: Categorize friends with custom tags (e.g., "college", "work", "family")
- **Interaction Logging**: Keep track of all your interactions with friends
- **Search Functionality**: Quickly find friends by name, email, or tags
- **Last Contact Tracking**: See at a glance when you last connected with each friend
- **Beautiful UI**: Clean, modern interface with responsive design

## Technology Stack

- **Backend**: Node.js + Express
- **Database**: SQLite (better-sqlite3)
- **Frontend**: Vanilla JavaScript, HTML5, CSS3
- **No framework overhead**: Fast, simple, and easy to understand

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd CLAUDEDEMO
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the application**
   ```bash
   npm start
   ```

   For development with auto-reload:
   ```bash
   npm run dev
   ```

4. **Open your browser**
   Navigate to `http://localhost:3000`

## Usage

### Adding a Friend

1. Click the "+ Add Friend" button in the sidebar
2. Fill in the friend's details:
   - Name (required)
   - Email
   - Phone
   - Birthday
   - Tags (comma-separated)
   - Notes
3. Click "Save"

### Logging an Interaction

1. Select a friend from the sidebar
2. Click "Log Interaction" in the detail view
3. Choose the interaction type:
   - Phone Call
   - Text Message
   - Coffee/Meal
   - Hangout
   - Event
   - Other
4. Add notes and set the date/time
5. Click "Log Interaction"

### Editing a Friend

1. Select a friend from the sidebar
2. Click "Edit" in the detail view
3. Update the information
4. Click "Save"

### Searching for Friends

Simply type in the search box at the top of the sidebar to filter friends by name, email, or tags.

## Database Schema

The application uses SQLite with two main tables:

### Friends Table
- `id`: Primary key
- `name`: Friend's name (required)
- `email`: Email address
- `phone`: Phone number
- `birthday`: Birthday date
- `tags`: Comma-separated tags
- `notes`: Free-form notes
- `created_at`: Timestamp of creation
- `last_contact`: Last interaction date

### Interactions Table
- `id`: Primary key
- `friend_id`: Foreign key to friends table
- `type`: Type of interaction (call, text, coffee, etc.)
- `notes`: Notes about the interaction
- `date`: Date and time of interaction

## API Endpoints

### Friends

- `GET /api/friends` - Get all friends
- `GET /api/friends/:id` - Get a specific friend
- `POST /api/friends` - Create a new friend
- `PUT /api/friends/:id` - Update a friend
- `DELETE /api/friends/:id` - Delete a friend
- `GET /api/search?q=query` - Search friends

### Interactions

- `GET /api/friends/:id/interactions` - Get all interactions for a friend
- `POST /api/interactions` - Create a new interaction
- `DELETE /api/interactions/:id` - Delete an interaction

## File Structure

```
CLAUDEDEMO/
├── public/
│   ├── index.html      # Main HTML file
│   ├── styles.css      # Application styles
│   └── app.js          # Frontend JavaScript
├── database.js         # Database operations
├── server.js           # Express server and API routes
├── package.json        # Dependencies and scripts
├── .gitignore          # Git ignore file
└── README.md           # This file
```

## Development

The application is built with simplicity in mind. The codebase is straightforward and easy to extend:

- **Add new interaction types**: Update the `interactionType` select in `public/index.html`
- **Customize the UI**: Modify `public/styles.css`
- **Add new features**: Extend the API in `server.js` and database operations in `database.js`

## Future Enhancements

Potential features for future versions:

- Reminders to reach out to friends
- Birthday notifications
- Data export (CSV, JSON)
- Friend groups
- Statistics and insights
- Email/SMS integration
- Calendar integration
- Photo support
- Mobile app

## License

MIT

## Contributing

Contributions are welcome! Feel free to submit issues and pull requests.
