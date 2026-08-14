Auth header for protected APIs:

```http
Authorization: Bearer <access_token>
```

---

### 1. Admin login
`POST /api/login/login` — no token

**Payload**
```json
{
  "user_name": "admin",
  "password": "yourpassword"
}
```

**Success**
```json
{
  "status": "200",
  "successcode": "101",
  "message": "Logged in Successfully!",
  "data": {
    "UserInfo": {
      "user_id": 1,
      "user_name": "admin",
      "access_token": "eyJhbGciOi...",
      "refresh_token": "eyJhbGciOi...",
      "csrf_Token": ""
    }
  }
}
```

**Fail**
```json
{ "status": "200", "successcode": "102", "message": "Invalid User ID or Password!" }
```

---

### 2. Refresh token
`POST /api/login/refreshToken` — no token

**Payload**
```json
{
  "token": "<refresh_token>",
  "user": "admin"
}
```

**Success**
```json
{
  "tokenResult": {
    "message": "Success",
    "status": "200",
    "successcode": "200",
    "access_token": "eyJhbGciOi...",
    "refresh_token": "eyJhbGciOi..."
  },
  "successcode": "200",
  "status": "200"
}
```

**Fail (expired / missing)**
```json
{
  "tokenResult": { "message": "Token Expired", "status": "498", "successcode": "498" },
  "successcode": "498",
  "status": "498"
}
```

---

### 3. Insert registration (public)
`POST /api/registration/setRegistration` — no token

**Payload**
```json
{
  "reg_user_name": "John",
  "reg_mobile_no": "9876543210"
}
```

**Success**
```json
{
  "status": "200",
  "successcode": "201",
  "message": "Saved Successfully!",
  "data": {
    "sno": 1,
    "reg_code": 1,
    "reg_id": 1,
    "reg_user_name": "John",
    "reg_mobile_no": "9876543210",
    "status_code": 1,
    "created_at": "2026-08-14T05:40:00.000Z",
    "lucky_draw_date": null
  }
}
```

**Already exists**
```json
{ "status": "200", "successcode": "204", "message": "This mobile number is already registered!" }
```

---

### 4. Generate OTP
`POST /api/otp/generateOtp` — Bearer required  
OTP valid for **5 minutes** (`constants.SETTINGS.OTP.VALIDITY_MINUTES`)  
`otp_send_type`: `1` = SMS (skipped for now), `2` = WhatsApp (sends OTP via template)

**Payload**
```json
{
  "user_id": 1,
  "user_name": "admin",
  "reg_id": 1,
  "otp_send_type": 2
}
```

**Success**
```json
{
  "status": "200",
  "successcode": "211",
  "message": "OTP Generated Successfully!",
  "data": {
    "otp_code": 10,
    "reg_id": 1,
    "status_code": 1,
    "created_at": "2026-08-14T05:41:00.000Z",
    "valid_minutes": 5,
    "otp_send_type": 2,
    "otp_sent": true,
    "reg_user_name": "John",
    "reg_mobile_no": "9876543210"
  }
}
```

**No record / unauthorized**
```json
{ "status": "200", "successcode": "208", "message": "No record found!" }
```
```json
{ "status": "401", "successcode": "103", "message": "Unauthorized User!" }
```
```json
{ "status": "402", "successcode": "403", "message": "User Not Found!" }
```

---

### 5. Update status (OTP required)
`POST /api/registration/updateStatus` — Bearer required  
Sets `lucky_draw_date = CURRENT_TIMESTAMP`

**Payload**
```json
{
  "user_id": 1,
  "user_name": "admin",
  "reg_id": 1,
  "status_code": 2,
  "otp": 4821
}
```

**Success**
```json
{
  "status": "200",
  "successcode": "202",
  "message": "Updated Successfully!",
  "data": {
    "sno": 1,
    "reg_code": 1,
    "reg_id": 1,
    "reg_user_name": "John",
    "reg_mobile_no": "9876543210",
    "status_code": 2,
    "created_at": "2026-08-14T05:40:00.000Z",
    "lucky_draw_date": "2026-08-14T05:42:00.000Z"
  }
}
```

**Invalid / expired OTP / no record**
```json
{ "status": "200", "successcode": "212", "message": "Invalid OTP!" }
```
```json
{ "status": "200", "successcode": "213", "message": "OTP Expired!" }
```
```json
{ "status": "200", "successcode": "208", "message": "No record found!" }
```

---

### 6. List registrations
`POST /api/registration/getRegistrationList` — Bearer required

**Payload (filter by status)**
```json
{
  "user_id": 1,
  "user_name": "admin",
  "status_code": 1
}
```

**Payload (all)**
```json
{
  "user_id": 1,
  "user_name": "admin"
}
```

**Success**
```json
{
  "status": "200",
  "successcode": "206",
  "message": "Data Retrieved!",
  "data": [
    {
      "sno": 1,
      "reg_code": 1,
      "reg_id": 1,
      "reg_user_name": "John",
      "reg_mobile_no": "9876543210",
      "status_code": 1,
      "created_at": "2026-08-14T05:40:00.000Z",
      "lucky_draw_date": null
    }
  ]
}
```

**No records**
```json
{ "status": "200", "successcode": "208", "message": "No record found!" }
```

---

### 7. Error log
`POST /api/error/errorLog`

**Payload**
```json
{
  "platform": "API",
  "Module": "Registration",
  "error": "sample error",
  "functionality": "setRegistration"
}
```

**Response**
```json
{
  "status": 200,
  "body": { "message": "Updated" }
}
```

---

### 8. Error log info
`POST /api/error/errorLogInfo`

**Payload**
```json
{
  "user_id": 1,
  "user_name": "admin",
  "platform": "API",
  "Module": "Registration",
  "error": "info message",
  "functionality": "updateStatus"
}
```

---

### Validation error (any API)
HTTP `400`
```json
{
  "status": 400,
  "message": "Invalid fields",
  "body": [
    { "error": "\"reg_id\" is required", "path": ["reg_id"] }
  ]
}
```

### Typical flow
1. Login → get `access_token`, `user_id`, `user_name`  
2. `setRegistration` (public)  
3. `generateOtp` → use `otp` within 5 min  
4. `updateStatus` with that `otp`  
5. `getRegistrationList` as needed