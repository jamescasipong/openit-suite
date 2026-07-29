# TOTP (Two-Factor Authentication) Implementation

This implementation adds Time-based One-Time Password (TOTP) authentication to the IT Management API using apps like Google Authenticator, Authy, or Microsoft Authenticator.

## Features

- **TOTP Setup**: Generate QR codes and manual entry keys for authenticator apps
- **Secure Storage**: TOTP secrets are encrypted before storing in the database
- **Backup Codes**: Generate and verify backup codes for recovery
- **Flexible Authentication**: Support for both TOTP tokens and backup codes during login
- **Complete Management**: Enable, disable, and regenerate TOTP settings

## API Endpoints

### 1. Get TOTP Status
```
GET /api/v1/totp/status
```
Returns whether TOTP is enabled for the authenticated user.

**Response:**
```json
{
  "success": true,
  "data": {
    "isEnabled": true,
    "enabledAt": "2024-08-15T12:00:00Z"
  }
}
```

### 2. Setup TOTP
```
GET /api/v1/totp/setup
```
Generates a new TOTP secret and QR code for setting up an authenticator app.

**Response:**
```json
{
  "success": true,
  "data": {
    "secret": "JBSWY3DPEHPK3PXP",
    "qrCode": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAA...",
    "backupCodes": [
      "A1B2C3D4",
      "E5F6G7H8",
      ...
    ],
    "manualEntryKey": "JBSWY3DPEHPK3PXP"
  }
}
```

### 3. Enable TOTP
```
POST /api/v1/totp/enable
```
Enables TOTP after verifying a token from the authenticator app.

**Request Body:**
```json
{
  "token": "123456"
}
```

**Response:**
```json
{
  "success": true,
  "message": "TOTP has been successfully enabled"
}
```

### 4. Disable TOTP
```
POST /api/v1/totp/disable
```
Disables TOTP after password verification.

**Request Body:**
```json
{
  "password": "user_password"
}
```

**Response:**
```json
{
  "success": true,
  "message": "TOTP has been successfully disabled"
}
```

### 5. Generate New Backup Codes
```
POST /api/v1/totp/backup-codes
```
Generates new backup codes after password verification.

**Request Body:**
```json
{
  "password": "user_password"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "backupCodes": [
      "A1B2C3D4",
      "E5F6G7H8",
      ...
    ],
    "message": "New backup codes generated successfully. Please save them securely."
  }
}
```

## Authentication Flow

### Standard Login (with TOTP enabled)

1. **First Step**: Send email and password
```bash
POST /api/v1/auth/signin
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response when TOTP is required:**
```json
{
  "success": false,
  "requiresTotp": true,
  "message": "TOTP verification required. Please provide your authenticator code."
}
```

2. **Second Step**: Send email, password, and TOTP token
```bash
POST /api/v1/auth/signin
{
  "email": "user@example.com",
  "password": "password123",
  "totpToken": "123456"
}
```

**Successful Response:**
```json
{
  "status": "success",
  "message": "User signed in successfully",
  "data": {
    "token": "jwt_token_here"
  }
}
```

### Using Backup Codes

If the user loses access to their authenticator app, they can use backup codes instead of TOTP tokens:

```bash
POST /api/v1/auth/signin
{
  "email": "user@example.com",
  "password": "password123",
  "totpToken": "A1B2C3D4"  // Using backup code instead of TOTP
}
```

## Setup Process for Users

1. **Check TOTP Status**: Call `GET /totp/status` to see if TOTP is enabled
2. **Generate Setup Data**: Call `GET /totp/setup` to get QR code and backup codes
3. **Configure Authenticator App**: 
   - Scan the QR code with an authenticator app, OR
   - Manually enter the secret key
4. **Verify Setup**: Call `POST /totp/enable` with a code from the authenticator app
5. **Save Backup Codes**: Store the backup codes in a secure location

## Database Schema

The following fields were added to the `User` model:

```prisma
model User {
  // ... existing fields
  totpSecret       String?       // TOTP secret key (encrypted)
  isTotpEnabled    Boolean       @default(false)
  totpBackupCodes  String?       // JSON array of backup codes (encrypted)
  totpEnabledAt    DateTime?     // When TOTP was enabled
}
```

## Security Features

- **Encryption**: TOTP secrets and backup codes are encrypted before storage
- **Time Window**: TOTP tokens are valid for a 30-second window with 2-step tolerance
- **Single Use**: Backup codes can only be used once and are removed after use
- **Password Protection**: Critical operations require password verification

## Environment Variables

Add the following to your `.env` file:

```env
# TOTP Configuration
TOTP_ENCRYPTION_KEY="your_32_byte_hex_key_here"
```

Generate a secure key using:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

## Dependencies

The implementation uses the following packages:

- `speakeasy`: For TOTP generation and verification
- `qrcode`: For generating QR codes
- `crypto`: For encryption/decryption (Node.js built-in)

## Error Handling

The API returns descriptive error messages for various scenarios:

- Invalid TOTP tokens
- Expired backup codes
- TOTP not enabled/disabled states
- Invalid passwords
- Missing authentication

## Migration

Run the following command to apply the database migration:

```bash
npx prisma migrate dev --name add_totp_fields
```

## Testing

To test the TOTP implementation:

1. Set up a test user account
2. Generate TOTP setup data
3. Use a real authenticator app (Google Authenticator, Authy) to scan the QR code
4. Test the complete authentication flow
5. Test backup code functionality
6. Test disable/re-enable scenarios

## Client-Side Integration

The frontend should:

1. Check TOTP status on user profile pages
2. Provide TOTP setup UI with QR code display
3. Handle two-step authentication during login
4. Provide backup code management interface
5. Show TOTP disable/enable options with password confirmation
