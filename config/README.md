# Configuration Files

## google-credentials.json

**⚠️ IMPORTANT: This file contains sensitive credentials and must NEVER be committed to Git.**

### Setup Instructions

1. **Download your service account key from Google Cloud Console**
   - Go to [Google Cloud Console](https://console.cloud.google.com/)
   - Navigate to: IAM & Admin → Service Accounts
   - Click on your service account
   - Go to "Keys" tab
   - Click "Add Key" → "Create new key"
   - Choose JSON format
   - Download the file

2. **Place the file in this directory**
   ```bash
   # Rename the downloaded file to google-credentials.json
   mv ~/Downloads/your-project-*.json config/google-credentials.json
   ```

3. **Verify the file structure**
   - See `google-credentials.example.json` for the expected structure
   - Your file should have these fields:
     - `type`: "service_account"
     - `project_id`
     - `private_key_id`
     - `private_key`
     - `client_email`
     - `client_id`
     - etc.

### Security Notes

- ✅ This file is already in `.gitignore`
- ❌ NEVER commit this file to Git
- ❌ NEVER share this file publicly
- ✅ Keep it local to your machine
- ✅ Use environment variables in production (Vercel, AWS, etc.)

### For Production Deployment

Instead of using this file in production, use environment variables:

**Vercel:**
```bash
# Add these in Vercel Dashboard → Settings → Environment Variables
GOOGLE_SERVICE_ACCOUNT_EMAIL=your-email@project.iam.gserviceaccount.com
GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
```

**Then update your code to use env variables instead of the JSON file.**

See `docs/GOOGLE_SHEETS.md` for detailed setup instructions.
