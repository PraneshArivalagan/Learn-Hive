import jwt
from datetime import datetime, timedelta,timezone
from flask import Flask, request, jsonify, send_file
from flask_sqlalchemy import SQLAlchemy
from sqlalchemy import or_
from flask_cors import CORS
import os
import random
import json
from g4f.client import Client
import json
import time
from fpdf import FPDF
import io
from werkzeug.datastructures import FileStorage
from gpt4all import GPT4All
import g4f
import spacy


app = Flask(__name__)
CORS(app)
CORS(app, methods=["GET","PUT", "POST", "DELETE", "OPTIONS"])




# model = GPT4All("mistral-7b-instruct-v0.1.Q4_0.gguf")


client = Client()

# Secret key for encoding the JWT token
SECRET_KEY = "5809ad8a8a204cd2ed3a611ac53c7c9707ec6706d438187fe2cd99d40d71d707"

# SQLite database
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///elearning.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
db = SQLAlchemy(app)

# File upload config
UPLOAD_FOLDER = os.path.join('static', 'certificates')
if not os.path.exists(UPLOAD_FOLDER):
    os.makedirs(UPLOAD_FOLDER)
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER



# -------------------- MODELS --------------------
class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(80), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password = db.Column(db.String(120), nullable=False)

class Course(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    contents = db.Column(db.Text, nullable=False)
    duration = db.Column(db.String(50), nullable=True)  # Total duration of all videos in the course
    description = db.Column(db.Text)
    thumbnail = db.Column(db.Text)  # base64 string or URL
    category = db.Column(db.String(50))
    difficulty = db.Column(db.String(50))
    views = db.Column(db.Integer, default=0)
    users_completed = db.Column(db.Integer, default=0)

    # Relationship to Video
    videos = db.relationship('Video', backref='course', cascade="all, delete-orphan")

    def serialize(self):
        return {
            "id": self.id,
            "name": self.name,
            "contents": self.contents,
            "duration": self.duration,  # Total duration of the course
            "description": self.description,
            "thumbnail": self.thumbnail,
            "category": self.category,
            "difficulty": self.difficulty,
            "views": self.views,
            "users_completed": self.users_completed,
            "videos": [video.serialize() for video in self.videos]
        }

class Video(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    url = db.Column(db.String(255), nullable=False)
    duration = db.Column(db.String(50))  # Duration of this video in minutes
    title = db.Column(db.String(100), nullable=False)  # Title of the video
    description = db.Column(db.Text)  # Description of the video
    course_id = db.Column(db.Integer, db.ForeignKey('course.id'), nullable=False)

    def serialize(self):
        return {
            "id": self.id,
            "url": self.url,
            "duration": self.duration,  # Duration of the video
            "title": self.title,  # Title of the video
            "description": self.description  # Description of the video
        }



class Completion(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_email = db.Column(db.String(120), nullable=False)
    course_id = db.Column(db.Integer, nullable=False)
    file_path = db.Column(db.String(200), nullable=False)
    issue_date = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)

# -------------------- ROUTES --------------------

# Generate JWT token
def generate_token(user):
    payload = {
        "sub": str(user.id),  # Ensure this is a string
        "email": user.email,
        "name": user.name,
        "exp": datetime.utcnow() + timedelta(hours=1)  # Token expires in 1 hour
    }
    return jwt.encode(payload, SECRET_KEY, algorithm="HS256")


@app.route('/api/register', methods=['POST'])
def register():
    data = request.json
    if User.query.filter_by(email=data['email']).first():
        return jsonify({"message": "Email already registered"}), 409

    new_user = User(name=data['name'], email=data['email'], password=data['password'])
    db.session.add(new_user)
    db.session.commit()
    return jsonify({"message": "Registered successfully"})


@app.route('/api/login', methods=['POST'])
def login():
    data = request.json
    user = User.query.filter_by(email=data['email'], password=data['password']).first()

    if user:
        token = generate_token(user)
        return jsonify({
            "message": "Login successful",
            "user": {
                "id": user.id,
                "name": user.name,
                "email": user.email
            },
            "token": token
        })

    return jsonify({"message": "Invalid credentials"}), 401


# -------------------- ADMIN LOGIN ROUTE --------------------

# Hardcoded admin credentials (you can later improve this by storing in DB)
ADMIN_EMAIL = "admin@gmail.com"
ADMIN_PASSWORD = "admin123"

@app.route('/api/admin_login', methods=['POST'])
def admin_login():
    data = request.json
    email = data.get('email')
    password = data.get('password')

    if email == ADMIN_EMAIL and password == ADMIN_PASSWORD:
        # Create a dummy admin payload
        payload = {
            "sub": "admin",
            "email": ADMIN_EMAIL,
            "role": "admin",
            "exp": datetime.utcnow() + timedelta(hours=1)
        }
        token = jwt.encode(payload, SECRET_KEY, algorithm="HS256")
        return jsonify({
            "message": "Admin login successful",
            "admin": {
                "email": ADMIN_EMAIL,
                "role": "admin"
            },
            "token": token
        })
    else:
        return jsonify({"message": "Invalid admin credentials"}), 401


@app.route('/api/courses', methods=['GET'])
def get_courses():
    token = request.headers.get("Authorization")
    if not token:
        return jsonify({"message": "Authorization header missing or token not provided!"}), 401

    try:
        token = token.split(" ")[1]  # Extract the token from 'Bearer <token>'
        decoded_token = jwt.decode(token, SECRET_KEY, algorithms=["HS256"])

        courses = Course.query.all()
        return jsonify([course.serialize() for course in courses])

    except jwt.ExpiredSignatureError:
        return jsonify({"message": "Token has expired!"}), 401
    except jwt.InvalidTokenError:
        return jsonify({"message": "Invalid token!"}), 401
    
@app.route('/api/courses/<int:course_id>', methods=['DELETE'])
def delete_course(course_id):
    # Verify Token (Ensure Admin Role)
    token = request.headers.get("Authorization")
    if not token:
        return jsonify({"message": "Authorization header missing or token not provided!"}), 401

    try:
        token = token.split(" ")[1]  # Extract the token from 'Bearer <token>'
        decoded_token = jwt.decode(token, SECRET_KEY, algorithms=["HS256"])

        # Ensure the user has an admin role (you can modify this part based on your role management)
        if decoded_token.get("role") != "admin":
            return jsonify({"message": "Access Denied: Admins only"}), 403
    except jwt.ExpiredSignatureError:
        return jsonify({"message": "Token has expired!"}), 401
    except jwt.InvalidTokenError:
        return jsonify({"message": "Invalid token!"}), 401

    # Fetch course to be deleted
    course = Course.query.get(course_id)
    if not course:
        return jsonify({"message": "Course not found"}), 404

    # Try to delete the course
    try:
        db.session.delete(course)
        db.session.commit()
        return jsonify({"message": "Course deleted successfully"}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"message": "Error deleting course", "details": str(e)}), 500



@app.route('/api/add_course', methods=['POST'])
def add_course():
    try:
        data = request.get_json()

        required_fields = ['name', 'contents']
        for field in required_fields:
            if field not in data:
                return jsonify({"error": f"Missing required field: {field}"}), 400

        # Create course
        new_course = Course(
            name=data['name'],
            contents=data['contents'],
            duration="",  # placeholder
            description=data.get('description'),
            thumbnail=data.get('thumbnail'),
            category=data.get('category'),
            difficulty=data.get('difficulty')
        )

        total_minutes = 0
        for entry in data.get('videos', []):
            if isinstance(entry, dict) and 'url' in entry:
                url = entry.get('url')
                title = entry.get('title')
                description = entry.get('description')
                duration_str = str(entry.get('duration'))  # Ensure it's a string


                if duration_str:
                    try:
                        parts = str(duration_str).split(':')
                        if len(parts) == 2:
                            minutes, seconds = map(int, parts)
                            total_minutes += minutes + (seconds // 60)
                        else:
                            total_minutes += int(duration_str)  # assume plain minutes
                    except (ValueError, AttributeError):
                        return jsonify({"error": "Invalid video duration format. Use MM:SS or minutes as integer."}), 400


                video = Video(
                    url=url,
                    title=title,
                    description=description,
                    duration=duration_str,
                    course=new_course  # associate via relationship
                )
                db.session.add(video)
            else:
                return jsonify({"error": "Each video must be a dictionary with at least 'url'"}), 400

        # Update course duration and save all
        new_course.duration = f"{total_minutes} min"
        db.session.add(new_course)
        db.session.commit()

        return jsonify({"message": "Course and videos added successfully", "course": new_course.serialize()}), 201

    except Exception as e:
        db.session.rollback()
        print("Error in /api/add_course:", str(e))
        return jsonify({"error": str(e)}), 500



@app.route('/api/course/<int:course_id>', methods=['GET'])
def get_single_course(course_id):
    token = request.headers.get("Authorization")
    if not token:
        return jsonify({"message": "Authorization header missing or token not provided!"}), 401

    try:
        token = token.split(" ")[1]
        jwt.decode(token, SECRET_KEY, algorithms=["HS256"])

        course = Course.query.get(course_id)
        if not course:
            return jsonify({"message": "Course not found"}), 404

        return jsonify(course.serialize()), 200

    except jwt.ExpiredSignatureError:
        return jsonify({"message": "Token has expired!"}), 401
    except jwt.InvalidTokenError:
        return jsonify({"message": "Invalid token!"}), 401

@app.route('/api/update_course/<int:course_id>', methods=['PUT'])
def update_course(course_id):
    token = request.headers.get("Authorization")
    if not token:
        return jsonify({"message": "Authorization header missing or token not provided!"}), 401

    try:
        token = token.split(" ")[1]
        jwt.decode(token, SECRET_KEY, algorithms=["HS256"])
    except jwt.ExpiredSignatureError:
        return jsonify({"message": "Token has expired!"}), 401
    except jwt.InvalidTokenError:
        return jsonify({"message": "Invalid token!"}), 401

    course = Course.query.get(course_id)
    if not course:
        return jsonify({"message": "Course not found"}), 404

    try:
        data = request.get_json()

        # Log the incoming data for debugging
        app.logger.debug(f"Received data: {data}")

        # Update course fields
        course.name = data.get('name', course.name)
        course.description = data.get('description', course.description)
        course.contents = data.get('contents', course.contents)
        course.difficulty = data.get('difficulty', course.difficulty)
        course.category = data.get('category', course.category)
        course.duration = data.get('duration', course.duration)
        course.thumbnail = data.get('thumbnail', course.thumbnail)

        # Remove old videos
        for old_video in course.videos:
            db.session.delete(old_video)

        # Add updated videos
        for vid_data in data.get('videos', []):
            video = Video(
                title=vid_data.get('title'),
                url=vid_data.get('url'),
                description=vid_data.get('content'),  # 'content' in frontend corresponds to 'description' in backend
                duration=str(vid_data.get('duration')),
                course=course
            )
            db.session.add(video)

        db.session.commit()

        # Log successful update
        app.logger.debug(f"Course updated successfully: {course.name}")

        return jsonify({"message": "Course updated successfully", "course": course.serialize()}), 200

    except Exception as e:
        db.session.rollback()
        app.logger.error(f"Failed to update course: {e}")  # Log error details
        return jsonify({"message": "Failed to update course", "details": str(e)}), 500



import smtplib
from email.mime.multipart import MIMEMultipart
from email.mime.base import MIMEBase
from email.mime.text import MIMEText
from email import encoders

@app.route('/api/complete_course/<int:course_id>', methods=['POST'])
def complete_course(course_id):
    # Step 1: Verify JWT Token
    token = request.headers.get("Authorization")
    if not token:
        return jsonify({"message": "Authorization token missing"}), 401

    try:
        token = token.split(" ")[1]  # Extract token from 'Bearer <token>'
        decoded_token = jwt.decode(token, SECRET_KEY, algorithms=["HS256"])
        user_email = decoded_token["email"]
        user_name = decoded_token.get("name", "Student")
    except Exception as e:
        return jsonify({"message": "Invalid or expired token"}), 401
    
      # Step 0: Get score from request body
    data = request.get_json()
    score = data.get('scorePercentage', 0)

    # Step 2: Fetch the course
    course = db.session.get(Course, course_id)
    if not course:
        return jsonify({"message": "Invalid course ID"}), 404

    # ✅ Step 2.5: Check if already completed
    existing_completion = Completion.query.filter_by(user_email=user_email, course_id=course_id).first()
    if existing_completion:
        # Re-send the existing certificate
        try:
            filepath = os.path.join(app.config['UPLOAD_FOLDER'], existing_completion.file_path)
            sender_email = "naveen21232244@gmail.com"
            sender_password = "kkbk hzcj xbyh abtr"
            smtp_server = "smtp.gmail.com"
            smtp_port = 587

            msg = MIMEMultipart()
            msg['From'] = sender_email
            msg['To'] = user_email
            msg['Subject'] = "Your Course Completion Certificate (Resent)"

            body = "You have already completed this course. Re-sending your certificate."
            msg.attach(MIMEText(body, 'plain'))

            # Attach existing certificate
            with open(filepath, "rb") as attachment:
                part = MIMEBase('application', 'octet-stream')
                part.set_payload(attachment.read())
                encoders.encode_base64(part)
                part.add_header('Content-Disposition', f'attachment; filename={existing_completion.file_path}')
                msg.attach(part)

            server = smtplib.SMTP(smtp_server, smtp_port)
            server.starttls()
            server.login(sender_email, sender_password)
            server.send_message(msg)
            server.quit()

            return jsonify({"message": "Course already completed. Certificate resent via email."}), 200

        except Exception as e:
            return jsonify({"message": "Course already completed, but failed to resend certificate", "details": str(e)}), 500

    # Step 3: Generate the certificate
    try:
        pdf_output = create_certificate_pdf(user_name, course.name, score)
        if not pdf_output or pdf_output.getbuffer().nbytes < 1000:
            return jsonify({"message": "Failed to generate a valid certificate."}), 500
    except Exception as e:
        return jsonify({"message": "Certificate generation error", "details": str(e)}), 500

    # Step 4: Save the certificate file
    try:
        filename = f"{random.randint(1000, 9999)}_{user_name.replace(' ', '_')}_certificate.pdf"
        filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
        with open(filepath, "wb") as f:
            f.write(pdf_output.read())
        pdf_output.seek(0)
    except Exception as e:
        return jsonify({"message": "Error saving certificate file", "details": str(e)}), 500

    # Step 5: Update course completion in DB
    try:
        issue_date = datetime.now(timezone.utc)

        completion = Completion(user_email=user_email, course_id=course_id, file_path=filename,issue_date=issue_date)
        db.session.add(completion)

        course.users_completed += 1
        db.session.commit()
    except Exception as e:
        return jsonify({"message": "Database update error", "details": str(e)}), 500

    # Step 6: Send email with the certificate
    try:
        sender_email = "naveen21232244@gmail.com"
        sender_password = "kkbk hzcj xbyh abtr"
        smtp_server = "smtp.gmail.com"
        smtp_port = 587
        
        msg = MIMEMultipart()
        msg['From'] = sender_email
        msg['To'] = user_email
        msg['Subject'] = "Your Course Completion Certificate"

        body = "Congratulations on completing the course! Please find your certificate attached."
        msg.attach(MIMEText(body, 'plain'))

        with open(filepath, "rb") as attachment:
            part = MIMEBase('application', 'octet-stream')
            part.set_payload(attachment.read())
            encoders.encode_base64(part)
            part.add_header('Content-Disposition', f'attachment; filename={filename}')
            msg.attach(part)

        server = smtplib.SMTP(smtp_server, smtp_port)
        server.starttls()
        server.login(sender_email, sender_password)
        server.send_message(msg)
        server.quit()

    except Exception as e:
        print(f"Email error: {str(e)}")
        return jsonify({"message": "Course completed and certificate saved, but failed to send email."}), 500

    return jsonify({"message": "Course completed, certificate saved, and email sent successfully."})





# @app.route('/api/generate_certificate', methods=['POST'])
# def generate_certificate():
#     data = request.get_json()
#     name = data.get('name')
#     course = data.get('course')

#     if not name or not course:
#         return jsonify({'error': 'Missing name or course'}), 400


#     try:
#         pdf_output = create_certificate_pdf(name, course)
#         return send_file(pdf_output, download_name='certificate.pdf', as_attachment=True, mimetype='application/pdf')
#     except Exception as e:
#         return jsonify({'error': 'Failed to generate certificate', 'details': str(e)}), 500

@app.route('/api/user/certificates', methods=['GET'])
def get_user_certificates():
    token = request.headers.get("Authorization")
    if not token:
        return jsonify({"message": "Authorization token missing"}), 401

    try:
        token = token.split(" ")[1]
        decoded_token = jwt.decode(token, SECRET_KEY, algorithms=["HS256"])
        user_email = decoded_token["email"]
    except Exception:
        return jsonify({"message": "Invalid or expired token"}), 401

    completions = Completion.query.filter_by(user_email=user_email).all()

    result = []
    for comp in completions:
        course = Course.query.get(comp.course_id)
        result.append({
            "courseName": course.name if course else "Unknown",
            "certificatePath": f"/static/certificates/{comp.file_path}",
            "issue_date": comp.issue_date.strftime("%Y-%m-%d") if comp.issue_date else None
        })

    return jsonify(result), 200


from fpdf import FPDF
from datetime import datetime
import io

def create_certificate_pdf(name, course, score):
    pdf = FPDF('L', 'mm', 'A4')
    pdf.add_page()

    # Soft teal background
    pdf.set_fill_color(220, 245, 245)
    pdf.rect(10, 10, 277, 190, 'F')

    # Border with gold color
    pdf.set_draw_color(212, 175, 55)  # gold tone
    pdf.set_line_width(2)
    pdf.rect(10, 10, 277, 190)

    # Header
    pdf.set_font('Arial', '', 12)
    pdf.set_text_color(100, 100, 100)
    pdf.ln(10)
    pdf.cell(0, 10, 'This certificate is proudly presented to', ln=True, align='C')

    # Recipient's name
    pdf.set_font('Arial', 'B', 36)
    pdf.set_text_color(30, 70, 70)
    pdf.cell(0, 20, name, ln=True, align='C')

    # Message line
    pdf.set_font('Arial', '', 16)
    pdf.set_text_color(80, 80, 80)
    pdf.cell(0, 10, 'For successfully completing the course', ln=True, align='C')

    # Course name
    pdf.set_font('Arial', 'B', 24)
    pdf.set_text_color(212, 175, 55)
    pdf.cell(0, 15, course, ln=True, align='C')

    # Score
    pdf.set_font('Arial', 'B', 18)
    pdf.set_text_color(30, 70, 70)
    pdf.cell(0, 15, f'With an outstanding score of', ln=True, align='C')
    
    pdf.set_font('Arial', 'B', 22)
    pdf.set_text_color(0, 102, 204)
    pdf.cell(0, 15, f'{score:.1f}%', ln=True, align='C')

    # Encouragement message
    pdf.set_font('Arial', '', 14)
    pdf.set_text_color(60, 60, 60)
    pdf.ln(5)
    pdf.multi_cell(0, 10,
        "Your dedication and hard work have been recognized.\n"
        "Keep up the excellent work in your future endeavors!",
        align='C'
    )

    # Footer with only Date
    pdf.set_font('Arial', '', 12)
    pdf.ln(15)
    today_date = datetime.now().strftime('%B %d, %Y')
    pdf.cell(0, 10, f'Date of Completion: {today_date}', 0, 1, 'C')

    # Output
    pdf_output = io.BytesIO()
    pdf_bytes = pdf.output(dest='S').encode('latin1')
    pdf_output.write(pdf_bytes)
    pdf_output.seek(0)
    return pdf_output


# Retry logic to handle intermittent issues with the g4f API
def generate_mcq_with_retries(content, retries=3):
    for attempt in range(retries):
        try:
            prompt = (
                f"Generate 3 multiple-choice questions based on the following content:\n\n{content}\n\n"
                "Each question should have 4 options and one correct answer. "
                "Return only a raw JSON array of objects (no markdown, no explanation), where each object contains:\n"
                "'question' (string), 'options' (array of 4 strings), and 'correct_answer' (integer from 0 to 3).\n"
            )
            
            # Make a request to the g4f client for question generation
            response = client.chat.completions.create(
                model="gpt-4o-mini",  # You can change this model if necessary
                messages=[{"role": "user", "content": prompt}],
                web_search=False
            )
            
            raw_response = response.choices[0].message.content
            print("Raw GPT response:", raw_response)
            
            return raw_response  # Return the raw response text
            
        except Exception as e:
            print(f"Attempt {attempt+1} failed: {e}")
            time.sleep(2)  # wait 2 seconds before retrying
    raise Exception("Failed to generate MCQ after multiple attempts.")

def generate_final_mcq_with_retries(content, retries=3):
    for attempt in range(retries):
        try:
            prompt = (
                f"Generate 10 multiple-choice questions based on the following content:\n\n{content}\n\n"
                "Each question should have 4 options and one correct answer. "
                "Return only a raw JSON array of objects (no markdown, no explanation), where each object contains:\n"
                "'question' (string), 'options' (array of 4 strings), and 'correct_answer' (integer from 0 to 3).\n"
            )
            
            # Make a request to the g4f client for question generation
            response = client.chat.completions.create(
                model="gpt-4o-mini",  # You can change this model if necessary
                messages=[{"role": "user", "content": prompt}],
                web_search=False
            )
            
            raw_response = response.choices[0].message.content
            print("Raw GPT response:", raw_response)
            
            return raw_response  # Return the raw response text
            
        except Exception as e:
            print(f"Attempt {attempt+1} failed: {e}")
            time.sleep(2)  # wait 2 seconds before retrying
    raise Exception("Failed to generate MCQ after multiple attempts.")

@app.route('/generate-mcq', methods=['POST'])
def generate_mcq():
    try:
        content = request.json['content']
        
        # Generate MCQs with retry mechanism
        generated_text = generate_mcq_with_retries(content)

        # Assuming the result is a JSON-style formatted string or you want to parse it
        try:
            # Example: "MCQs" format should be like a list of objects
            mcqs = json.loads(generated_text)
            if isinstance(mcqs, list) and all(['question' in mcq and 'options' in mcq and 'correct_answer' in mcq for mcq in mcqs]):
                return jsonify({"mcqs": mcqs}), 200
            else:
                raise ValueError("Generated text is not in expected format.")
        except json.JSONDecodeError:
            return jsonify({"error": "Failed to parse generated text as JSON."}), 500
        except ValueError as e:
            return jsonify({"error": str(e)}), 500

    except Exception as e:
        return jsonify({"error": str(e)}), 500
    
@app.route('/generate-final-mcq', methods=['POST'])
def generate_final_mcq():
    try:
        content = request.json['content']
        
        # Generate MCQs with retry mechanism
        generated_text = generate_final_mcq_with_retries(content)

        # Assuming the result is a JSON-style formatted string or you want to parse it
        try:
            # Example: "MCQs" format should be like a list of objects
            mcqs = json.loads(generated_text)
            if isinstance(mcqs, list) and all(['question' in mcq and 'options' in mcq and 'correct_answer' in mcq for mcq in mcqs]):
                return jsonify({"mcqs": mcqs}), 200
            else:
                raise ValueError("Generated text is not in expected format.")
        except json.JSONDecodeError:
            return jsonify({"error": "Failed to parse generated text as JSON."}), 500
        except ValueError as e:
            return jsonify({"error": str(e)}), 500

    except Exception as e:
        return jsonify({"error": str(e)}), 500
    
@app.route('/api/chatbot', methods=['POST'])
def chatbot():
    try:
        user_input = request.json.get("message", "")
        if not user_input:
            return jsonify({"error": "Message is required"}), 400

        response = g4f.ChatCompletion.create(
            model=g4f.models.gpt_4,  # or gpt_3_5_turbo
            messages=[{"role": "user", "content": user_input}]
        )

        return jsonify({"response": response}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/recommend_courses/<int:course_id>', methods=['GET'])
def recommend_courses(course_id):
    course = Course.query.get(course_id)
    if not course:
        return jsonify({'error': 'Course not found'}), 404

    # Extract keywords using spaCy
    nlp = spacy.load("en_core_web_sm")
    doc = nlp(course.description)
    keywords = [chunk.text.lower() for chunk in doc.noun_chunks if len(chunk.text) > 2]

    # Query similar courses
    recommendations = Course.query.filter(
        Course.id != course_id,
        or_(*[Course.description.ilike(f"%{kw}%") for kw in keywords])
    ).limit(3).all()

    result = []
    for c in recommendations:
        # Get video details for the recommended course
        videos = [{
            'title': v.title,
            'url': v.url
        } for v in c.videos]  # Fetch video details

        result.append({
            'id': c.id,
            'title': c.name,
            'description': c.description,
            'thumbnail': c.thumbnail,
            'videoUrls': videos  # Include the video URLs
        })

    return jsonify({'recommendations': result})


    
for rule in app.url_map.iter_rules():
    print(f"Endpoint: {rule.endpoint}, Route: {rule.rule}")

# -------------------- MAIN --------------------
if __name__ == '__main__':
    with app.app_context():
        db.create_all()
    app.run(debug=True)
