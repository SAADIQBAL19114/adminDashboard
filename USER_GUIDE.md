# Pedestrian Psychology Machine — User Guide

This guide covers how to use the website depending on your role.

---

## Table of Contents

1. [Regular User](#1-regular-user)
2. [Moderator](#2-moderator)
3. [Admin](#3-admin)

---

## 1. Regular User

Regular users are members of the public who participate in the survey and/or record videos.

### 1.1 Taking the Survey

1. Open the website homepage.
2. Click **Start Survey**.
3. Read the Privacy Policy and select **I Agree**, then click **Continue**.
4. Fill in the **Demographic Form** — all fields are required:
   - Email address (used to prevent duplicate submissions)
   - Country of Residence and Country of Origin
   - Gender, Age, Education Level, Marital Status, Children, Employment Status, Driver's License
5. Click **Submit Demographics** to proceed to the scenario questions.
6. For each of the 12 scenarios, read the question, view the image or video if provided, and select one of the available answers (e.g. Cross, Wait, Walk, Look).
7. After answering all 12 questions, click **Submit Survey**.
8. You will be taken to a Thank You page. Your responses have been saved.

**Notes:**
- Each email address can only be used once. If you have already submitted, you will be blocked from submitting again.
- You can navigate back to previous questions using the **Back** button.
- The survey takes approximately 10–15 minutes.

---

### 1.2 Using the Video Recorder

The Video Recorder is a separate section of the website where registered users can record videos.

#### Registering / Logging In

1. From the homepage, click **Video Recorder**.
2. Click **Open Camera** or **Pending Videos** — if you are not logged in, a login/signup modal will appear.
3. To register, click **Sign Up** in the modal and fill in your details (First Name, Last Name, Date of Birth, Gender, Email, Password — minimum 6 characters).
4. To log in, enter your Email and Password and click **Login**.

#### Recording a Video

1. Click **Open Camera**.
2. If you have multiple cameras, a list will appear — select the one you want to use.
3. The camera view will open. Click **Start Recording**.
4. Click **Stop Recording** when finished.
5. A prompt will ask whether to save the video. Click **Yes** to upload it to the server, or **No** to discard it.
6. A toast notification will confirm the upload.

#### Viewing Pending / Uploaded Videos

- Click **Pending Videos** to see videos recorded on this device that are queued or uploaded.
- Click **Upload Files** to manually upload a local video file.

#### Viewing Saved Videos

- Navigate to **/video-recorder/videos** (or click the Videos link in the top bar) to see all videos that have been saved to the server.

---

## 2. Moderator

Moderators can access the Admin Dashboard to view survey responses and download data. They **cannot** manage users, edit questions, view logs, or upload videos.

### 2.1 Logging In

1. Go to **/admin/login**.
2. Enter your Email and Password (provided by the Admin).
3. You will be taken to the Admin Dashboard.

### 2.2 Dashboard Tab

- The **Dashboard** tab is visible to all staff (admin and moderator).
- It shows:
  - Total number of survey responses.
  - Charts breaking down answers for each of the 12 scenario questions.
  - A table of all individual responses with demographic details.
- You can filter the charts by question and sort order.
- You can **select responses** using the checkboxes and **delete** them (bulk or individual) — however, only admins can delete responses via the API.
- You can **Download CSV** to export all responses as a spreadsheet.

### 2.3 Logging Out

Click the **Logout** button in the top-right corner of the dashboard.

---

## 3. Admin

The Admin has full access to all features of the dashboard.

### 3.1 Logging In

1. Go to **/admin/login**.
2. Enter the admin email and password (set during deployment via environment variables).
3. You will be taken to the Admin Dashboard.

### 3.2 Dashboard Tab

Same as moderator — see [Section 2.2](#22-dashboard-tab) above. Admins can also delete individual or multiple responses.

### 3.3 Users Tab

The **Users** tab lets the admin manage all registered accounts.

- **View all users**: see name, email, role, and join date.
- **Change role**: use the dropdown in the Role column to switch a user between `user` and `moderator`. The change takes effect immediately.
- **Delete user**: click the trash icon to permanently delete a user account. The admin account itself cannot be deleted or demoted.

> The admin account is protected — it cannot have its role changed or be deleted from the dashboard.

### 3.4 Questions Tab

The **Questions** tab lets the admin customise the survey content.

#### Scenario Questions (Q1–Q12)

- **Edit question text**: click the textarea for any question and type the new text, then click **Save**.
- **Edit answer choices**: each choice is an individual text input — edit and click **Save** on that question card.
- **Upload an image**: click **Upload Image** under a question. Only PNG or JPEG files are accepted, maximum 20 MB.
- **Replace an image**: click **Replace Image** to overwrite the existing one.
- **Remove an image**: click the × button on the image thumbnail.
- **Upload a video**: click **Upload Video**. Only MP4 files are accepted, maximum 20 MB.
- **Remove a video**: click the × on the video thumbnail.

#### Demographic Form Fields

- **Edit a field label**: change the text in the Field Label input and click **Save**.
- **Edit option display names** (for dropdown fields): each option has a fixed internal value (shown greyed out) and an editable display label. Edit the label and click **Save**.

> The internal values of options (e.g. `male`, `female`, `18-24`) cannot be changed — only the label shown to users can be edited.

### 3.5 Logs Tab

The **Logs** tab shows a complete audit trail of all admin and moderator actions.

- Each log entry shows: timestamp, action type, actor email, actor role, details, and IP address.
- **Filter by action type** using the dropdown (e.g. login, logout, update_role, delete_response).
- **Filter by date range** using the From and To date pickers.
- Click **Apply** to run the filter; **Clear** to reset.
- Logs are paginated (50 per page) — use the prev/next buttons to navigate.

Logged actions include:
- `login` / `logout`
- `update_role` — when a user's role is changed
- `delete_user` — when a user account is deleted
- `update_question` — when a question's text or choices are edited
- `upload_media` / `remove_media` — when a question's image or video is changed
- `update_demographic_field` — when a demographic form field is edited
- `delete_response` / `bulk_delete_responses` — when survey responses are deleted

### 3.6 Videos Section

Click the **Videos** button in the top-right of the dashboard to view all recorded videos. This opens the video list at **/video-recorder/videos**, which is admin-only.

### 3.7 Logging Out

Click the **Logout** button in the top-right corner of the dashboard.
