from flask import Flask, render_template, request, redirect, url_for, abort, Response
from dotenv import load_dotenv
import hmac
import os
import shutil
import uuid

load_dotenv()

UPLOAD_FOLDER = 'user_uploads'
REELS_FOLDER = 'static/reels'
ALLOWED_EXTENSIONS = {'.png', '.jpg', '.jpeg'}

os.makedirs(UPLOAD_FOLDER, exist_ok=True)
os.makedirs(REELS_FOLDER, exist_ok=True)

app = Flask(__name__)
app.config['MAX_CONTENT_LENGTH'] = 50 * 1024 * 1024  # 50 MB per upload


@app.before_request
def require_password():
    # only asks for a password when APP_PASSWORD is set
    password = os.getenv("APP_PASSWORD")
    auth = request.authorization
    if password and not (auth and hmac.compare_digest((auth.password or "").encode(), password.encode())):
        return Response("Login required", 401, {"WWW-Authenticate": 'Basic realm="Vyro"'})


@app.route("/")
def home():
    return render_template("index.html")


def save_upload():
    """Save the photos and text. Returns an error message, or None on success."""
    text = request.form.get("text", "").strip()
    photos = [(f, os.path.splitext(f.filename)[1].lower()) for f in request.files.getlist("files")]
    photos = [(f, ext) for f, ext in photos if ext in ALLOWED_EXTENSIONS]
    if not photos or not text:
        return "Add at least one PNG or JPG photo and some text."
    try:
        # only a real UUID may become a folder name
        rec_id = str(uuid.UUID(request.form.get("myid", "")))
        folder = os.path.join(UPLOAD_FOLDER, rec_id)
        os.mkdir(folder)
    except (ValueError, FileExistsError):
        return "This form expired. Please try again."

    lines = []
    for number, (photo, ext) in enumerate(photos, 1):
        name = f"{number}{ext}"
        photo.save(os.path.join(folder, name))
        lines.append(f"file '{name}'\nduration 1\n")
    with open(os.path.join(folder, "input.txt"), "w") as f:
        f.write("".join(lines))
    with open(os.path.join(folder, "description.txt"), "w", encoding="utf-8") as f:
        f.write(text)
    # written last, so the worker never picks up a half-saved folder
    open(os.path.join(folder, "ready.txt"), "w").close()


@app.route("/create", methods=["GET", "POST"])
def create():
    error = None
    if request.method == "POST":
        error = save_upload()
        if not error:
            return redirect(url_for("create", submitted=1))
    return render_template("create.html", myid=uuid.uuid4(), error=error,
                           text=request.form.get("text"), submitted=request.args.get("submitted"))


@app.route("/gallery")
def gallery():
    reels = [r for r in os.listdir(REELS_FOLDER) if r.endswith(".mp4")]
    reels.sort(key=lambda r: os.path.getmtime(os.path.join(REELS_FOLDER, r)), reverse=True)
    return render_template("gallery.html", reels=reels)


@app.route("/delete/<name>", methods=["POST"])
def delete(name):
    # refuse requests sent from other websites
    if request.headers.get("Sec-Fetch-Site") == "cross-site":
        abort(403)
    # only a file that is really in the reels folder can be removed
    if not name.endswith(".mp4") or name not in os.listdir(REELS_FOLDER):
        abort(404)
    os.remove(os.path.join(REELS_FOLDER, name))
    folder = name[:-4]
    if folder not in ("", ".", ".."):
        shutil.rmtree(os.path.join(UPLOAD_FOLDER, folder), ignore_errors=True)
    return redirect(url_for("gallery"))


if __name__ == "__main__":
    app.run(debug=os.getenv("FLASK_DEBUG") == "1")