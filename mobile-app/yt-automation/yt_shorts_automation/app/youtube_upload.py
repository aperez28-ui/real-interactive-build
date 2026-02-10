import os
from datetime import datetime

from google_auth_oauthlib.flow import InstalledAppFlow
from googleapiclient.discovery import build
from googleapiclient.http import MediaFileUpload
from google.oauth2.credentials import Credentials

from app.utils import Config

SCOPES = ["https://www.googleapis.com/auth/youtube.upload"]


def _get_credentials(cfg: Config):
    token_path = cfg.raw["paths"]["token"]
    client_secret = cfg.raw["paths"]["client_secret"]

    creds = None
    if os.path.exists(token_path):
        creds = Credentials.from_authorized_user_file(token_path, SCOPES)

    if not creds or not creds.valid:
        flow = InstalledAppFlow.from_client_secrets_file(client_secret, SCOPES)
        creds = flow.run_local_server(port=0)
        with open(token_path, "w", encoding="utf-8") as f:
            f.write(creds.to_json())
    return creds


def get_service(cfg: Config):
    creds = _get_credentials(cfg)
    return build("youtube", "v3", credentials=creds)


def upload_video(cfg: Config, video_path: str, title: str, description: str, tags: list, publish_at: datetime):
    service = get_service(cfg)

    body = {
        "snippet": {
            "title": title,
            "description": description,
            "tags": tags,
            "categoryId": cfg.raw["project"]["category_id"],
        },
        "status": {
            "privacyStatus": "private",
            "publishAt": publish_at.isoformat(),
            "selfDeclaredMadeForKids": cfg.raw["project"].get("made_for_kids", False),
        },
    }

    media = MediaFileUpload(video_path, chunksize=-1, resumable=True)
    request = service.videos().insert(part="snippet,status", body=body, media_body=media)

    response = None
    while response is None:
        status, response = request.next_chunk()
    return response
