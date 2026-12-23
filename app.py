import os
from flask import Flask, render_template, request, redirect, url_for, session
from flask_sqlalchemy import SQLAlchemy
from dotenv import load_dotenv
from sqlalchemy.engine import URL
from werkzeug.security import generate_password_hash, check_password_hash
from sqlalchemy.exc import IntegrityError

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
@app.route('/dashboard')
def dashboard():

    if not session.get('logged_in'):
        return redirect(url_for('login'))

    user = {
        "name": session.get('user_name', 'Username')
    }

    return render_template(
        "dashboard.html",
        user=user,
        overall_progress=0,
        total_courses=0,
        quizzes_completed=0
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

    return render_template('profile.html')


# =========================
# LOGIN
# =========================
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

    return render_template(
        'login.html',
        success=success
    )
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


@app.route('/course/python')
def python_course():
    if not session.get('logged_in'):
        return redirect(url_for('login'))
    return render_template('course_detail.html')


@app.route('/lesson/python/1')
def python_lesson_1():
    if not session.get('logged_in'):
        return redirect(url_for('login'))
    return render_template('python/lesson.html')


@app.route('/lesson/python/2')
def python_lesson_2():
    if not session.get('logged_in'):
        return redirect(url_for('login'))

    return render_template('python/lesson2.html')

@app.route('/lesson/python/3')
def python_lesson_3():
    if not session.get('logged_in'):
        return redirect(url_for('login'))
    return render_template('python/lesson3.html')

@app.route('/lesson/python/4')
def python_lesson_4():
    if not session.get('logged_in'):
        return redirect(url_for('login'))
    return render_template('python/lesson4.html')

@app.route('/lesson/python/5')
def python_lesson_5():
    if not session.get('logged_in'):
        return redirect(url_for('login'))
    return render_template('python/lesson5.html')

@app.route('/lesson/python/6')
def python_lesson_6():
    if not session.get('logged_in'):
        return redirect(url_for('login'))
    return render_template('python/lesson6.html')

@app.route('/lesson/python/7')
def python_lesson_7():
    if not session.get('logged_in'):
        return redirect(url_for('login'))
    return render_template('python/lesson7.html')



@app.route('/lesson/python/8')
def python_lesson_8():
    if not session.get('logged_in'):
        return redirect(url_for('login'))
    return render_template('python/lesson8.html')


@app.route('/lesson/python/9')
def python_lesson_9():
    if not session.get('logged_in'):
        return redirect(url_for('login'))

    return render_template('python/lesson9.html')

@app.route('/lesson/python/10')
def python_lesson_10():
    if not session.get('logged_in'):
        return redirect(url_for('login'))

    return render_template('python/lesson10.html')

@app.route('/lesson/python/11')
def python_lesson_11():
    if not session.get('logged_in'):
        return redirect(url_for('login'))

    return render_template('python/lesson11.html')

@app.route('/lesson/python/12')
def python_lesson_12():
    if not session.get('logged_in'):
        return redirect(url_for('login'))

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

@app.route('/settings')
def settings():

    if not session.get('logged_in'):
        return redirect(url_for('login'))

    return render_template('settings.html')

# =========================
# RUN APP
# =========================
if __name__ == '__main__':

    with app.app_context():
        db.create_all()
        print("Database tables initialized successfully!")

    app.run(debug=True)