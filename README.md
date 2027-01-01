# Ashwini A — Personal Portfolio

A responsive single-page developer portfolio built with Python Flask, HTML5, CSS3 and JavaScript. The visual design closely follows [Ashwini's updated Framer portfolio](https://ashwinia-portfolio.framer.website/): cream paper background, ink typography, cobalt / yellow / orange / pink colour blocks, Bricolage Grotesque + Bodoni Moda + DM Mono typography, tilted capsule photo and sticker collage, large scrolling skills marquees, tall project cards with hover stickers, stacked quote cards, and a dark footer.

## Project structure

```
Ashwini-Portfolio/
├── app.py                          # Flask app, routes and resume download
├── requirements.txt                # Python dependencies
├── Procfile                        # Deployment entry point (gunicorn)
├── README.md
├── templates/
│   └── index.html                  # All portfolio sections + project data
└── static/
    ├── css/style.css               # Design system, layout, animations
    ├── js/script.js                # Menu, scroll reveal, project modal, lightbox
    ├── images/                     # Portfolio and project screenshots
    └── files/
        └── Ashwini_A_Resume.pdf    # Placeholder resume — replace with the real PDF
```

## Run locally

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python app.py
```

Open <http://127.0.0.1:5000> in your browser.

## Sections

1. Home / Hero
2. About Me
3. Education
4. Technical Skills
5. Projects (Auto Code Review, Digital Auction System / Digibid)
6. Internship Experience (NeST Cyber Campus)
7. Certifications (Deloitte Australia Technology Job Simulation – Forage; IBM AI Fundamentals – IBM SkillsBuild)
8. Resume download
9. Contact (email, LinkedIn, GitHub)

## Replacing the placeholder resume

Replace `static/files/Ashwini_A_Resume.pdf` with the actual resume PDF (keeping the same filename). The `/resume` and `/download/resume` routes will serve it automatically as a download. If another `.pdf` is placed in `static/files/` instead, the app will serve that file under the download name `Ashwini_A_Resume.pdf`.

## Deployment note

`Procfile` uses `gunicorn app:app`; install `gunicorn` in the deployment environment if deploying to a platform that reads `Procfile`. Local development only needs Flask.
