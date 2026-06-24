const app = require('./src/app');

// Render sets the PORT environment variable dynamically
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
