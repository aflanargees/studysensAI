import os
from flask import Flask, render_template, request, redirect, url_for, session
from flask_sqlalchemy import SQLAlchemy
from dotenv import load_dotenv
from sqlalchemy.engine import URL
from werkzeug.security import generate_password_hash, check_password_hash
from sqlalchemy.exc import IntegrityError
import secrets
from flask import request, jsonify
from datetime import datetime, timezone, timedelta

load_dotenv()

app = Flask(__name__)

app.secret_key = os.environ["SECRET_KEY"]

# PostgreSQL configuration
app.config["SQLALCHEMY_DATABASE_URI"] = URL.create(
    drivername="postgresql+psycopg2",
    username=os.getenv("DB_USER"),
    password=os.getenv("DB_PASSWORD"),
    host=os.getenv("DB_HOST"),
    port=int(os.getenv("DB_PORT", "5432")),
    database=os.getenv("DB_NAME")
)

app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

db = SQLAlchemy(app)


# =========================
# USER DATABASE MODEL
# =========================

class User(db.Model):

    __tablename__ = "users"

    id = db.Column(db.Integer, primary_key=True)

    name = db.Column(db.String(100), nullable=False)

    phone = db.Column(db.String(20), nullable=True)

    college = db.Column(db.String(150), nullable=True)

    course = db.Column(db.String(100), nullable=True)

    year = db.Column(db.String(30), nullable=True)

    preferred_language = db.Column(
        db.String(30), nullable=True
    )

    skill_level = db.Column(
        db.String(30), nullable=True
    )

    learning_goal = db.Column(
        db.String(50), nullable=True
    )

    # =========================
# USER SETTINGS
# =========================

    notifications_enabled = db.Column(
        db.Boolean, nullable=False, default=True
    )

    learning_reminder = db.Column(
        db.Boolean, nullable=False, default=True
    )

    quiz_notification = db.Column(
    db.Boolean, nullable=False, default=True
    )

    project_notification = db.Column(
        db.Boolean, nullable=False, default=True
    )

    preferred_difficulty = db.Column(
        db.String(20), nullable=False, default="easy"
    )

    response_style = db.Column(
        db.String(20), nullable=False, default="balanced"
    )

    simple_code = db.Column(
        db.Boolean, nullable=False, default=True
    )

    email = db.Column(
        db.String(150),
        unique=True,
        nullable=False
    )

    password_hash = db.Column(
        db.String(255),
        nullable=False
    )

    created_at = db.Column(
        db.DateTime(timezone=True),
        server_default=db.func.now()
    )

    def set_password(self, password):
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        return check_password_hash(
            self.password_hash, password
        )

# =========================
# LESSON PROGRESS MODEL
# =========================

class LessonProgress(db.Model):

    __tablename__ = "lesson_progress"

    id = db.Column(
        db.Integer, primary_key=True
    )

    user_id = db.Column(
        db.Integer,
        db.ForeignKey("users.id"),
        nullable=False
    )

    course_name = db.Column(
        db.String(100),
        nullable=False
    )

    lesson_number = db.Column(
        db.Integer,
        nullable=False
    )

    completed = db.Column(
        db.Boolean,
        nullable=False,
        default=False
    )

    xp_earned = db.Column(
        db.Integer,
        nullable=False,
        default=0
    )

    completed_at = db.Column(
        db.DateTime(timezone=True),
        nullable=True
    )

    __table_args__ = (
        db.UniqueConstraint(
            "user_id",
            "course_name",
            "lesson_number",
            name="unique_user_lesson"
        ),
    )
    
# =========================
# HOME
# =========================

@app.route('/')
def home():
    return render_template('index.html')


# =========================
# COURSES
# =========================

@app.route('/courses')
def courses():

    if not session.get('logged_in'):
        return redirect(url_for('login'))

    return render_template('courses.html')


# =========================
# DASHBOARD
# =========================
# =========================
# DYNAMIC DASHBOARD
# =========================

@app.route('/dashboard')
def dashboard():

    if not session.get('logged_in'):
        return redirect(url_for('login'))

    user_id = session.get('user_id')

    user = db.session.get(User, user_id)

    if not user:
        session.clear()
        return redirect(url_for('login'))

    # Python lesson titles
    python_lessons = [
        "Introduction to Python",
        "Variables",
        "Data Types",
        "Operators",
        "Conditional Statements",
        "Loops",
        "Functions",
        "Lists & Dictionaries",
        "Tuples & Sets",
        "Advanced Functions",
        "Error & File Handling",
        "Python Mini Project"
    ]

    total_lessons = len(python_lessons)

    # Get completed Python lessons
    completed_records = LessonProgress.query.filter_by(
        user_id=user_id,
        course_name="python",
        completed=True
    ).all()

    completed_numbers = {
        record.lesson_number
        for record in completed_records
        if 1 <= record.lesson_number <= total_lessons
    }

    completed_count = len(completed_numbers)

    # Calculate Python course progress
    python_progress = round(
        (completed_count / total_lessons) * 100
    )

    # Find next unfinished lesson
    next_lesson = next(
        (
            number
            for number in range(1, total_lessons + 1)
            if number not in completed_numbers
        ),
        None
    )

    course_completed = next_lesson is None

    if course_completed:

        next_lesson_title = "Course Completed!"

        continue_url = url_for("python_course")

    else:

        next_lesson_title = python_lessons[next_lesson - 1]

        continue_url = url_for(
            f"python_lesson_{next_lesson}"
        )

    # Count courses with recorded progress
    course_count = db.session.query(
        LessonProgress.course_name
    ).filter(
        LessonProgress.user_id == user_id,
        LessonProgress.completed.is_(True)
    ).distinct().count()

    return render_template(
        "dashboard.html",
        user=user,
        overall_progress=python_progress,
        python_progress=python_progress,
        completed_count=completed_count,
        total_lessons=total_lessons,
        course_count=course_count,
        course_completed=course_completed,
        next_lesson=next_lesson,
        next_lesson_title=next_lesson_title,
        continue_url=continue_url
    )
# =========================
# PROJECTS
# =========================

@app.route('/projects')
def projects():

    if not session.get('logged_in'):
        return redirect(url_for('login'))

    return render_template('projects.html')


# =========================
# PROFILE
# =========================


@app.route('/profile')
def profile():

    if not session.get('logged_in'):
        return redirect(url_for('login'))

    user = db.session.get(User, session.get('user_id'))

    if not user:
        session.clear()
        return redirect(url_for('login'))

    return render_template('profile.html', user=user)


@app.route('/update-profile', methods=['POST'])
def update_profile():

    if not session.get('logged_in'):
        return {"success": False,
                "message": "Please log in."}, 401

    user = db.session.get(User, session.get('user_id'))

    if not user:
        return {"success": False,
                "message": "User not found."}, 404

    if not request.is_json:
        return {"success": False,
                "message": "Invalid request."}, 400

    data = request.get_json()

    if not isinstance(data, dict):
        return {"success": False,
                "message": "Invalid data."}, 400

    limits = {
        "name": 100,
        "phone": 20,
        "college": 150,
        "course": 100,
        "year": 30
    }

    values = {}

    for field, limit in limits.items():

        value = data.get(field, "")

        if not isinstance(value, str):
            return {"success": False,
                    "message": "Invalid input."}, 400

        value = value.strip()

        if len(value) > limit:
            return {"success": False,
                    "message": f"{field} is too long."}, 400

        values[field] = value

    if not values["name"]:
        return {"success": False,
                "message": "Name cannot be empty."}, 400

    user.name = values["name"]
    user.phone = values["phone"]
    user.college = values["college"]
    user.course = values["course"]
    user.year = values["year"]

    try:
        db.session.commit()

    except Exception:
        db.session.rollback()
        app.logger.exception("Profile update failed")

        return {"success": False,
                "message": "Unable to save profile."}, 500

    session['user_name'] = user.name

    return {
        "success": True,
        "message": "Profile updated successfully!"
    }



# =========================
# LEARNING PREFERENCES
# =========================

@app.route('/update-preferences', methods=['POST'])
def update_preferences():

    if not session.get('logged_in'):
        return {
            "success": False,
            "message": "Please log in."
        }, 401

    user = db.session.get(User, session.get('user_id'))

    if not user:
        return {
            "success": False,
            "message": "User not found."
        }, 404

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return {
            "success": False,
            "message": "Invalid request."
        }, 400

    language = data.get("preferred_language")
    skill = data.get("skill_level")
    goal = data.get("learning_goal")

    valid_languages = [
    "python", "javascript", "java", "c", "cpp", "sql"
    ]

    valid_skills = [
        "beginner", "intermediate", "advanced"
    ]

    valid_goals = [
        "web", "app", "python", "dsa",
        "ai", "programming", "fullstack"
    ]

    if (
        language not in valid_languages
        or skill not in valid_skills
        or goal not in valid_goals
    ):
        return {
            "success": False,
            "message": "Please select valid preferences."
        }, 400

    user.preferred_language = language
    user.skill_level = skill
    user.learning_goal = goal

    try:
        db.session.commit()

        return {
            "success": True,
            "message": "Preferences saved successfully!"
        }

    except Exception:
        db.session.rollback()
        app.logger.exception("Preferences update failed")

        return {
            "success": False,
            "message": "Unable to save preferences."
        }, 500


# =========================
# LOGIN
# =========================


@app.route('/login', methods=['GET', 'POST'])
def login():

    if request.method == 'POST':

        email = request.form.get('email', '').strip().lower()
        password = request.form.get('password', '')

        # Find registered user in PostgreSQL
        user = User.query.filter_by(email=email).first()

        # Verify password
        if user and user.check_password(password):

            session.clear()

            session['logged_in'] = True
            session['user_id'] = user.id
            session['user_name'] = user.name
            session['email'] = user.email

            session.permanent = bool(
                request.form.get('remember')
            )

            return redirect(url_for('dashboard'))

        return render_template(
            'login.html',
            error="Invalid email or password."
        )

    success = None

    if session.pop('signup_success', False):
        success = "Account created successfully! Please log in."

    elif session.pop('password_changed', False):
        success = "Password changed successfully! Please log in with your new password."

    return render_template(
        'login.html',
        success=success
    )


# =========================
# CHANGE PASSWORD
# =========================

@app.route('/change-password', methods=['GET', 'POST'])
def change_password():

    if not session.get('logged_in'):
        return redirect(url_for('login'))

    user = db.session.get(User, session.get('user_id'))

    if not user:
        session.clear()
        return redirect(url_for('login'))

    if request.method == 'POST':

        current_password = request.form.get(
            'current_password', ''
        )

        new_password = request.form.get(
            'new_password', ''
        )

        confirm_password = request.form.get(
            'confirm_password', ''
        )

        # Check CSRF token
        token = session.get('password_csrf_token', '')

        submitted_token = request.form.get(
            'csrf_token', ''
        )

        if not token or not secrets.compare_digest(
            token, submitted_token
        ):
            return "Invalid request. Refresh and try again.", 400

        # Check empty fields
        if not all([
            current_password,
            new_password,
            confirm_password
        ]):
            return render_template(
                'change_password.html',
                error="Please fill in all fields."
            )

        # Verify current password
        if not user.check_password(current_password):

            return render_template(
                'change_password.html',
                error="Current password is incorrect."
            )

        # Validate new password
        if len(new_password) < 8:

            return render_template(
                'change_password.html',
                error="Password must contain at least 8 characters."
            )

        # Limit password length
        if len(new_password) > 128:

            return render_template(
                'change_password.html',
                error="Password is too long."
            )

        # Check confirmation
        if new_password != confirm_password:

            return render_template(
                'change_password.html',
                error="New passwords do not match."
            )

        # Prevent reuse of current password
        if current_password == new_password:

            return render_template(
                'change_password.html',
                error="New password must be different."
            )

        # Hash and save new password
        try:

            user.set_password(new_password)

            db.session.commit()

        except Exception:

            db.session.rollback()

            app.logger.exception("Password update failed")

            return render_template(
                'change_password.html',
                error="Unable to change password. Try again."
            )

        # Require login with the new password
                # Require login with the new password
        session.clear()

        session['password_changed'] = True

        return redirect(url_for('login'))

    # Display Change Password page
    session['password_csrf_token'] = secrets.token_urlsafe(32)

    return render_template('change_password.html')


# =========================
# LOGOUT
# =========================

@app.route('/logout')
def logout():

    session.clear()

    return redirect(url_for('home'))


# =========================
# SIGNUP
# =========================

@app.route('/signup', methods=['GET', 'POST'])
def signup():

    if request.method == 'POST':

        name = request.form.get('fullname', '').strip()
        email = request.form.get('email', '').strip().lower()
        password = request.form.get('password', '')
        confirm_password = request.form.get('confirm_password', '')
        terms = request.form.get('terms')

        # Check required fields
        if not name or not email or not password or not confirm_password:
            return render_template(
                'signup.html',
                error="Please fill in all fields."
            )

        # Validate input lengths
        if len(name) > 100 or len(email) > 150:
            return render_template(
                'signup.html',
                error="Name or email is too long."
            )

        # Basic email validation
        if '@' not in email:
            return render_template(
                'signup.html',
                error="Please enter a valid email address."
            )

        # Check password length
        if len(password) < 8:
            return render_template(
                'signup.html',
                error="Password must contain at least 8 characters."
            )

        # Check password confirmation
        if password != confirm_password:
            return render_template(
                'signup.html',
                error="Passwords do not match."
            )

        # Check terms
        if not terms:
            return render_template(
                'signup.html',
                error="Please accept the Terms and Conditions."
            )

        # Check existing email
        existing_user = User.query.filter_by(email=email).first()

        if existing_user:
            return render_template(
                'signup.html',
                error="An account with this email already exists."
            )

        # Create new user
        new_user = User(
            name=name,
            email=email
        )

        # Hash password
        new_user.set_password(password)

        # Save user to PostgreSQL
        try:
            db.session.add(new_user)
            db.session.commit()

        except IntegrityError:
            db.session.rollback()

            return render_template(
                'signup.html',
                error="Unable to register. This email may already exist."
            )

        session['signup_success'] = True

        return redirect(url_for('login'))

    return render_template('signup.html')

# ==========================================
# CHECK PYTHON LESSON ACCESS
# ==========================================

def can_access_python_lesson(lesson_number):

    user_id = session.get("user_id")

    if not user_id:
        return False

    # Lesson 1 is always accessible
    if lesson_number == 1:
        return True

    # Retrieve completed lessons
    completed_records = LessonProgress.query.filter_by(
        user_id=user_id,
        course_name="python",
        completed=True
    ).all()

    completed_lessons = {
        record.lesson_number
        for record in completed_records
    }

    # Allow revision of completed lessons
    if lesson_number in completed_lessons:
        return True

    # Check whether all previous lessons are completed
    return all(
        number in completed_lessons
        for number in range(1, lesson_number)
    )

@app.route('/course/python')
def python_course():

    if not session.get('logged_in'):
        return redirect(url_for('login'))

    user_id = session.get('user_id')

    # Total Python lessons
    total_lessons = 12

    # Retrieve completed lessons from database
    completed_records = LessonProgress.query.filter_by(
        user_id=user_id,
        course_name="python",
        completed=True
    ).all()

    # Get completed lesson numbers
    completed_lessons = {
        record.lesson_number
        for record in completed_records
        if 1 <= record.lesson_number <= total_lessons
    }

    completed_count = len(completed_lessons)

    # Calculate course progress
    python_progress = round(
        (completed_count / total_lessons) * 100
    )

    # Find next unfinished lesson
    next_lesson = next(
        (
            number
            for number in range(1, total_lessons + 1)
            if number not in completed_lessons
        ),
        None
    )

    return render_template(
        'course_detail.html',
        completed_lessons=completed_lessons,
        completed_count=completed_count,
        total_lessons=total_lessons,
        python_progress=python_progress,
        next_lesson=next_lesson,
        course_completed=next_lesson is None
    )


@app.route('/lesson/python/1')
def python_lesson_1():
    if not session.get('logged_in'):
        return redirect(url_for('login'))
    return render_template('python/lesson.html')

# ==========================================
# PYTHON LESSON 2
# ==========================================

@app.route('/lesson/python/2')
def python_lesson_2():
    if not session.get('logged_in'):
        return redirect(url_for('login'))

    if not can_access_python_lesson(2):
        return redirect(url_for('python_course'))

    return render_template('python/lesson2.html')


# ==========================================
# PYTHON LESSON 3
# ==========================================

@app.route('/lesson/python/3')
def python_lesson_3():
    if not session.get('logged_in'):
        return redirect(url_for('login'))

    if not can_access_python_lesson(3):
        return redirect(url_for('python_course'))

    return render_template('python/lesson3.html')


# ==========================================
# PYTHON LESSON 4
# ==========================================

@app.route('/lesson/python/4')
def python_lesson_4():
    if not session.get('logged_in'):
        return redirect(url_for('login'))

    if not can_access_python_lesson(4):
        return redirect(url_for('python_course'))

    return render_template('python/lesson4.html')


# ==========================================
# PYTHON LESSON 5
# ==========================================

@app.route('/lesson/python/5')
def python_lesson_5():
    if not session.get('logged_in'):
        return redirect(url_for('login'))

    if not can_access_python_lesson(5):
        return redirect(url_for('python_course'))

    return render_template('python/lesson5.html')


# ==========================================
# PYTHON LESSON 6
# ==========================================

@app.route('/lesson/python/6')
def python_lesson_6():
    if not session.get('logged_in'):
        return redirect(url_for('login'))

    if not can_access_python_lesson(6):
        return redirect(url_for('python_course'))

    return render_template('python/lesson6.html')


# ==========================================
# PYTHON LESSON 7
# ==========================================

@app.route('/lesson/python/7')
def python_lesson_7():
    if not session.get('logged_in'):
        return redirect(url_for('login'))

    if not can_access_python_lesson(7):
        return redirect(url_for('python_course'))

    return render_template('python/lesson7.html')


# ==========================================
# PYTHON LESSON 8
# ==========================================

@app.route('/lesson/python/8')
def python_lesson_8():
    if not session.get('logged_in'):
        return redirect(url_for('login'))

    if not can_access_python_lesson(8):
        return redirect(url_for('python_course'))

    return render_template('python/lesson8.html')


# ==========================================
# PYTHON LESSON 9
# ==========================================

@app.route('/lesson/python/9')
def python_lesson_9():
    if not session.get('logged_in'):
        return redirect(url_for('login'))

    if not can_access_python_lesson(9):
        return redirect(url_for('python_course'))

    return render_template('python/lesson9.html')


# ==========================================
# PYTHON LESSON 10
# ==========================================

@app.route('/lesson/python/10')
def python_lesson_10():
    if not session.get('logged_in'):
        return redirect(url_for('login'))

    if not can_access_python_lesson(10):
        return redirect(url_for('python_course'))

    return render_template('python/lesson10.html')


# ==========================================
# PYTHON LESSON 11
# ==========================================

@app.route('/lesson/python/11')
def python_lesson_11():
    if not session.get('logged_in'):
        return redirect(url_for('login'))

    if not can_access_python_lesson(11):
        return redirect(url_for('python_course'))

    return render_template('python/lesson11.html')


# ==========================================
# PYTHON LESSON 12
# ==========================================

@app.route('/lesson/python/12')
def python_lesson_12():
    if not session.get('logged_in'):
        return redirect(url_for('login'))

    if not can_access_python_lesson(12):
        return redirect(url_for('python_course'))

    return render_template('python/lesson12.html')


@app.route("/ai-tutor")
def ai_tutor():
    return render_template("ai_tutor.html")


@app.route('/quiz')
def quiz():
    return render_template('quiz.html')


# =========================
# SETTINGS
# =========================
# =========================
# SETTINGS
# =========================

@app.route('/settings')
def settings():

    if not session.get('logged_in'):
        return redirect(url_for('login'))

    # Get current user from PostgreSQL
    user = db.session.get(User, session.get('user_id'))

    # Check whether user exists
    if not user:
        session.clear()
        return redirect(url_for('login'))

    # Pass user settings to the template
    return render_template(
        'settings.html',
        user=user
    )


@app.route('/update-settings', methods=['POST'])
def update_settings():

    if not session.get('logged_in'):
        return {
            "success": False,
            "message": "Please log in."
        }, 401

    user = db.session.get(User, session.get('user_id'))

    if not user:
        return {
            "success": False,
            "message": "User not found."
        }, 404

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return {
            "success": False,
            "message": "Invalid request."
        }, 400

    # Boolean settings
    boolean_fields = [
        "notifications_enabled",
        "learning_reminder",
        "quiz_notification",
        "project_notification",
        "simple_code"
    ]

    # Dropdown settings
    allowed_values = {
    "preferred_language": [
        "python", "javascript", "java", "c", "cpp", "sql"
    ],
    "preferred_difficulty": [
        "easy", "medium", "hard"
    ],
    "response_style": [
        "simple", "balanced", "detailed"
    ]
}

    updates = {}

    # Validate boolean settings
    for field in boolean_fields:

        if field in data:

            if not isinstance(data[field], bool):
                return {
                    "success": False,
                    "message": f"Invalid value for {field}."
                }, 400

            updates[field] = data[field]

    # Validate dropdown settings
    for field, options in allowed_values.items():

        if field in data:

            if data[field] not in options:
                return {
                    "success": False,
                    "message": f"Invalid value for {field}."
                }, 400

            updates[field] = data[field]

    if not updates:
        return {
            "success": False,
            "message": "No settings provided."
        }, 400

    try:

        for field, value in updates.items():
            setattr(user, field, value)

        db.session.commit()

        return {
            "success": True,
            "message": "Settings saved successfully!"
        }

    except Exception:

        db.session.rollback()

        app.logger.exception("Settings update failed")

        return {
            "success": False,
            "message": "Unable to save settings."
        }, 500

@app.route("/api/python/check-syntax", methods=["POST"])
def check_python_syntax():
    data = request.get_json(silent=True) or {}
    code = data.get("code", "")

    if not isinstance(code, str) or not code.strip():
        return jsonify({
            "valid": False,
            "error": "Please enter Python code."
        })

    if len(code) > 20000:
        return jsonify({
            "valid": False,
            "error": "Code is too long."
        })

    try:
        compile(code, "<student_code>", "exec")

        return jsonify({
            "valid": True
        })

    except SyntaxError as e:
        return jsonify({
            "valid": False,
            "error": f"SyntaxError on line {e.lineno}: {e.msg}"
        })

    except (ValueError, RecursionError):
        return jsonify({
            "valid": False,
            "error": "Invalid or overly complex Python code."
        })


# =========================
# LESSON COMPLETION API
# =========================

@app.route('/api/lesson/complete', methods=['POST'])
def complete_lesson():

    # Check login
    if not session.get('logged_in'):
        return jsonify({
            "success": False,
            "message": "Please log in."
        }), 401

    user_id = session.get('user_id')

    if not db.session.get(User, user_id):
        return jsonify({
            "success": False,
            "message": "User not found."
        }), 404

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({
            "success": False,
            "message": "Invalid request."
        }), 400

    course_name = data.get("course_name")
    lesson_number = data.get("lesson_number")

    # Validate course and lesson
    if (
        course_name != "python"
        or type(lesson_number) is not int
        or not 1 <= lesson_number <= 12
    ):
        return jsonify({
            "success": False,
            "message": "Invalid lesson."
        }), 400

    # ==========================================
    # CHECK LESSON ACCESS
    # ==========================================

    if not can_access_python_lesson(lesson_number):
        return jsonify({
            "success": False,
            "message": "Complete the previous lessons first."
        }), 403

    # XP determined by backend
    xp = 200 if lesson_number == 12 else 100

    # Check existing progress
    progress = LessonProgress.query.filter_by(
        user_id=user_id,
        course_name=course_name,
        lesson_number=lesson_number
    ).first()

    # Prevent duplicate XP
    if progress and progress.completed:
        return jsonify({
            "success": True,
            "already_completed": True,
            "xp_earned": 0,
            "message": "Lesson already completed!"
        })

    if not progress:
        progress = LessonProgress(
            user_id=user_id,
            course_name=course_name,
            lesson_number=lesson_number
        )

        db.session.add(progress)

    progress.completed = True
    progress.xp_earned = xp
    progress.completed_at = datetime.now(timezone.utc)

    try:
        db.session.commit()

    except IntegrityError:
        db.session.rollback()

        return jsonify({
            "success": False,
            "message": "Progress already exists. Please retry."
        }), 409

    except Exception:
        db.session.rollback()
        app.logger.exception("Lesson completion failed")

        return jsonify({
            "success": False,
            "message": "Unable to save progress."
        }), 500

    return jsonify({
        "success": True,
        "already_completed": False,
        "xp_earned": xp,
        "message": "Lesson completed successfully!"
    })

# ==========================================
# GLOBAL XP AND LEARNING STREAK
# ==========================================

@app.context_processor
def inject_learning_stats():

    total_xp = 0
    current_streak = 0
    longest_streak = 0
    active_days = []

    # Indian Standard Time
    IST = timezone(timedelta(hours=5, minutes=30))

    today = datetime.now(IST).date()

    if session.get("logged_in"):

        user_id = session.get("user_id")

        # ==================================
        # TOTAL XP
        # ==================================

        total_xp = db.session.query(
            db.func.sum(LessonProgress.xp_earned)
        ).filter(
            LessonProgress.user_id == user_id,
            LessonProgress.completed.is_(True)
        ).scalar() or 0

        # ==================================
        # LEARNING HISTORY
        # ==================================

        completed_records = LessonProgress.query.filter(
            LessonProgress.user_id == user_id,
            LessonProgress.completed.is_(True),
            LessonProgress.completed_at.isnot(None)
        ).all()

        learning_dates = set()

        for record in completed_records:

            completed_time = record.completed_at

            if completed_time.tzinfo is None:
                completed_time = completed_time.replace(
                    tzinfo=timezone.utc
                )

            learning_date = completed_time.astimezone(IST).date()

            learning_dates.add(learning_date)

        # ==================================
        # CURRENT STREAK
        # ==================================

        check_date = today

        # Keep yesterday's streak until today ends
        if check_date not in learning_dates:
            check_date -= timedelta(days=1)

        while check_date in learning_dates:

            current_streak += 1

            check_date -= timedelta(days=1)

        # ==================================
        # LONGEST STREAK
        # ==================================

        sorted_dates = sorted(learning_dates)

        streak = 0
        previous_date = None

        for learning_date in sorted_dates:

            if (
                previous_date is not None
                and learning_date ==
                previous_date + timedelta(days=1)
            ):

                streak += 1

            else:

                streak = 1

            longest_streak = max(
                longest_streak,
                streak
            )

            previous_date = learning_date

        # ==================================
        # WEEKLY ACTIVE DAYS
        # ==================================

        week_start = today - timedelta(
            days=today.weekday()
        )

        day_names = [
            "Mon", "Tue", "Wed", "Thu",
            "Fri", "Sat", "Sun"
        ]

        for index in range(7):

            day_date = week_start + timedelta(days=index)

            if day_date in learning_dates:

                active_days.append(day_names[index])

    return {
        "total_xp": total_xp,
        "current_streak": current_streak,
        "longest_streak": longest_streak,
        "active_days": active_days
    }

# =========================
# LESSON STATUS API
# =========================

@app.route('/api/lesson/status/<int:lesson_number>')
def lesson_status(lesson_number):

    if not session.get("logged_in"):
        return jsonify({
            "success": False,
            "message": "Please log in."
        }), 401

    if not 1 <= lesson_number <= 12:
        return jsonify({
            "success": False,
            "message": "Invalid lesson."
        }), 400

    user_id = session.get("user_id")

    progress = LessonProgress.query.filter_by(
        user_id=user_id,
        course_name="python",
        lesson_number=lesson_number,
        completed=True
    ).first()

    return jsonify({
        "success": True,
        "completed": progress is not None,
        "xp_earned": progress.xp_earned if progress else 0
    })

# =========================
# RUN APP
# =========================
if __name__ == '__main__':

    with app.app_context():
        db.create_all()
        print("Database tables initialized successfully!")

    app.run(debug=True)