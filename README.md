# HealthMate: AI-Powered Fitness and Nutrition Management System

HealthMate is a full-stack web application designed to help users achieve their health and fitness goals through intelligent and personalized recommendations. The platform combines BMI assessment, personalized diet planning, workout recommendations, progress monitoring, and an AI-powered health assistant into a single integrated system.

The goal of HealthMate is to provide users with a convenient and intelligent digital health companion that supports healthier lifestyle choices through data-driven recommendations and interactive assistance.

---

## Features

### Personalized Health Assessment

* BMI calculation and assessment
* Health goal selection and management
* User health profile management

### AI-Powered Nutrition Planning

* Personalized diet recommendations
* Goal-based nutrition planning
* Dynamic diet generation based on user information

### Personalized Workout Planning

* Customized workout recommendations
* Goal-oriented exercise planning
* Fitness-level-based workout suggestions

### Progress Tracking

* Monitor fitness progress over time
* Track BMI and health-related metrics
* Visual representation of user progress

### QuickMate AI Assistant

* AI-powered conversational health assistant
* Health and fitness related guidance
* Interactive user support experience
* Powered by **Llama 3.1 8B Instant**

### Secure Authentication

* User registration and login
* JWT-based authentication and authorization
* Protected routes and user-specific data access

---

## Technology Stack

### Frontend

* React.js
* JavaScript
* HTML5
* CSS3

### Backend

* Django
* Django REST Framework (DRF)

### Database

* SQLite3

### Authentication

* JWT (JSON Web Token)

### AI Integration

* Llama 3.1 8B Instant

### Version Control

* Git
* GitHub

---

## Project Screenshots

### Home Page

![Home Page](screenshots/home.png)

### Login Page

![Login Page](screenshots/login.png)

### Registration Page

![Registration Page](screenshots/register.png)

### Dashboard

![Dashboard](screenshots/dashboard.png)

### User Information

![User Information](screenshots/userinfo.png)

### BMI Assessment

![BMI Assessment](screenshots/bmi.png)

### Diet Recommendation

![Diet Recommendation](screenshots/diet.png)

### Workout Recommendation

![Workout Recommendation](screenshots/workout.png)

### Progress Tracking

![Progress Tracking](screenshots/progress.png)

### User Profile

![User Profile](screenshots/profile.png)

### QuickMate AI Assistant

![QuickMate AI Assistant](screenshots/quickmate.png)

---

## Project Structure

```text
HealthMate/
│
├── backend/
│   ├── accounts/
│   ├── ai_assistant/
│   ├── health/
│   ├── plans/
│   ├── profiles/
│   └── manage.py
│
├── frontend/
│   ├── public/
│   ├── src/
│   └── package.json
│
├── screenshots/
│
├── README.md
└── .gitignore
```

---

## Installation Guide

### Clone Repository

```bash
git clone https://github.com/KY0415/HealthMate.git
cd HealthMate
```

### Backend Setup

```bash
cd backend

python -m venv venv

venv\Scripts\activate

pip install -r requirements.txt

python manage.py migrate

python manage.py runserver
```

### Frontend Setup

```bash
cd frontend

npm install

npm start
```

---

## Future Enhancements

* Advanced AI-based health analytics
* Meal calorie tracking
* Fitness challenge system
* Mobile application support
* Real-time notifications
* Enhanced progress visualization
* Multi-language support

---

## Academic Project Information

This project was developed as a Final Year Project focusing on the integration of Artificial Intelligence, Fitness Management, and Personalized Nutrition Planning into a unified web-based platform.

---

## Author

**Yeasin Arafat**

**Sajid Jahan**

ICT Undergraduate Student
Mawlana Bhashani Science and Technology University (MBSTU)

GitHub: https://github.com/KY0415

---

## License

This project is developed for educational and academic purposes.
