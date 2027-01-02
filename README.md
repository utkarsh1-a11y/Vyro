# Vyro

Vyro turns your photos and a short script into a narrated vertical reel. It is a **learning project** built with Flask, ElevenLabs and FFmpeg.

## Live demo

**Link:** https://vyro-ulvs.onrender.com

**Username:** anything
**Password:** `Utkarsh1`

This demo is for free, personal try-outs only. It runs on limited free resources and voice credits, so **please don't send a large number of requests**. Keep your text short, and don't upload private photos, because everyone shares the same gallery. Please don't delete other people's reels.

The app may take about a minute to wake up on the first visit.

## Screenshots

### Home

Create a reel or view the gallery.

![Home page](docs/home.png)

### Create

Add photos ("The evidence") and write the narration ("The testimony"). Click a photo to remove it before submitting.

![Create page](docs/create.png)

### Gallery

Play, download or delete reels. Deleting also removes the uploaded photos.

![Gallery page](docs/reel.png)

## Features

- Multiple PNG or JPG uploads with previews
- Text-to-speech narration with ElevenLabs
- 720×1280 MP4 reels made with FFmpeg
- Download and delete from the gallery
- Animated pixel-art night sky
- Optional password protection

## How it works

```
Browser → main.py → user_uploads/<id>/ → generate_process.py → static/reels/<id>.mp4 → Gallery
```

1. `main.py` saves your photos and text in a folder with a unique ID, then writes `ready.txt`.
2. `generate_process.py` checks for new folders every 10 seconds.
3. `text_to_audio.py` sends the text to ElevenLabs and saves `audio.mp3`.
4. FFmpeg joins the photos and audio into a video.
5. The folder name is added to `done.txt`, so it isn't processed twice.

The web app and worker are separate, so the page responds at once while the video is made in the background.

## Tech stack

| Part       | Tool                     | Job                         |
| ---------- | ------------------------ | --------------------------- |
| Web app    | Flask                    | Pages, uploads, delete      |
| Voice      | ElevenLabs               | Text to speech              |
| Video      | FFmpeg                   | Builds the reel             |
| Front end  | HTML, CSS, JavaScript    | Design, previews, animation |
| Deployment | Docker, Gunicorn, Render | Runs it online              |

## Run it locally

You need Python 3.9+, [FFmpeg](https://ffmpeg.org/download.html) on your PATH and an [ElevenLabs](https://elevenlabs.io) API key.

```bash
git clone https://github.com/utkarsh1-a11y/Vyro.git
cd Vyro
python -m venv .venv
source .venv/bin/activate      # Windows: .venv\Scripts\activate
pip install -r requirements.txt
```

Create a `.env` file:

```
ELEVENLABS_API_KEY=your_key_here
APP_PASSWORD=
```

Leave `APP_PASSWORD` empty to skip the login. Run each command in its own terminal:

```bash
python main.py
python generate_process.py
```

Open http://127.0.0.1:5000

## Deploy on Render

The `Dockerfile` installs FFmpeg, which `pip` can't do, and starts both the worker and the website.

1. Push the project to GitHub.
2. On Render, choose **New → Web Service** and select the repository.
3. Choose **Docker** and an instance type.
4. Add the environment variables `ELEVENLABS_API_KEY` and `APP_PASSWORD`.
5. Deploy. At the login prompt, enter any username and your password.

On the free plan the app sleeps when idle, and uploads and reels are lost on restart or redeploy.

## When things go wrong

This is a learning project, so treat each problem as a lesson. Start with the logs: your terminal locally, or **Logs** and **Events** on Render.

| Problem                        | Likely cause and fix                                                           | What you learn                        |
| ------------------------------ | ------------------------------------------------------------------------------ | ------------------------------------- |
| 502 while a reel is being made | FFmpeg probably ran out of memory. Lower the resolution or use smaller photos. | Servers have resource limits          |
| Reel never appears             | The worker isn't running, or it printed `FAILED:`. Read that log line.         | Background jobs and logging           |
| Voice generation fails         | Check the API key and your ElevenLabs credits.                                 | Environment variables and API errors  |
| `ffmpeg` not found             | Install FFmpeg and add it to PATH.                                             | System and Python dependencies differ |
| Old design still shows         | Restart the app, then press Ctrl + F5.                                         | Caching                               |
| Reels disappeared              | Free hosting doesn't keep local files.                                         | Temporary and permanent storage       |
| A key was pushed to GitHub     | Revoke it at once. Deleting the file doesn't remove it from history.           | Secret management                     |

## Known limitations and next steps

- Each photo shows for 1 second and the video ends with the last one, so long narration is cut off. **Next:** set photo duration from the audio length.
- Mixing PNG and JPG may fail. **Next:** convert all photos to one format.
- Everyone shares one gallery. **Next:** add user accounts.
- Files live on the server disk. **Next:** use cloud storage.

## Security

Never commit `.env`, API keys or passwords. This project is for learning and isn't hardened for production use.
