
# ☁️ CloudTask

A cloud-based task management application with secure user authentication and personalized task dashboards.

## 🚀 Features

- User registration and login
- Email verification using custom SMTP
- Secure user authentication
- Create, view, complete and delete tasks
- Task priority management
- Personal task dashboard
- User-specific data isolation
- Persistent cloud database storage
- Automatic deployment through GitHub

## 📸 Application Screenshots

### Login and Registration

![CloudTask Login](login.png)

### Task Management Dashboard

![CloudTask Dashboard](dashboard.png)


## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| HTML5 | Frontend structure |
| CSS3 | User interface styling |
| JavaScript | Application logic |
| Supabase | Backend as a Service |
| PostgreSQL | Cloud database |
| Supabase Auth | User authentication |
| Gmail SMTP | Email verification |
| GitHub | Version control |
| Vercel | Cloud hosting and deployment |

## 🏗️ System Architecture

```mermaid
flowchart TD
    A[User Browser] --> B[CloudTask Frontend]
    B --> C[Supabase Authentication]
    C --> D[Email Verification]
    B --> E[Supabase API]
    E --> F[Row Level Security]
    F --> G[PostgreSQL Database]
    H[GitHub] --> I[Vercel Deployment]
    I --> B
```

## 🔐 Security

- Email-based account verification
- Authenticated database access
- PostgreSQL Row Level Security (RLS)
- User-specific task ownership
- Restricted anonymous database access

## 📂 Project Structure

```text
Cloud-task/
├── index.html
├── style.css
├── script.js
└── README.md
```

## 📚 Learning Outcomes

Through this project, I gained practical experience in:

- Cloud computing
- Backend as a Service (BaaS)
- Database management
- REST API integration
- Authentication and authorization
- CRUD operations
- Cloud deployment
- Git and GitHub version control
- Troubleshooting SMTP authentication

## 🔮 Future Improvements

- Task deadlines and reminders
- Search and filtering
- Dark mode
- Password recovery
- Enhanced mobile interface

## 👨‍💻 Developer

Harshit Bhatnagar

BCA – Cloud Computing

Built as a practical cloud computing and web development portfolio project.
