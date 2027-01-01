"""Flask application for Ashwini A's personal portfolio."""

from pathlib import Path

from flask import Flask, abort, render_template, send_from_directory

BASE_DIR = Path(__file__).resolve().parent
RESUME_DIR = BASE_DIR / "static" / "files"
RESUME_NAME = "Ashwini_A_Resume.pdf"

app = Flask(__name__, static_folder=str(BASE_DIR / "static"), template_folder=str(BASE_DIR / "templates"))


def find_resume() -> str | None:
    """Return the resume filename to serve, preferring the canonical name."""
    if not RESUME_DIR.is_dir():
        return None
    if (RESUME_DIR / RESUME_NAME).is_file():
        return RESUME_NAME
    pdfs = sorted(p.name for p in RESUME_DIR.glob("*.pdf"))
    return pdfs[0] if pdfs else None


@app.route("/")
def index():
    """Render the single-page portfolio."""
    return render_template("index.html", resume_available=find_resume() is not None)


@app.route("/resume")
@app.route("/download/resume")
def download_resume():
    """Download the resume PDF (placeholder until the real file is added)."""
    filename = find_resume()
    if filename is None:
        abort(404, description="Resume file not found.")
    return send_from_directory(
        RESUME_DIR,
        filename,
        as_attachment=True,
        download_name=RESUME_NAME,
        mimetype="application/pdf",
    )


@app.errorhandler(404)
def page_not_found(error):
    """Keep unknown routes graceful."""
    return render_template("index.html", resume_available=find_resume() is not None), 404


if __name__ == "__main__":
    app.run(debug=True, host="0.0.0.0", port=5000)
