from fastapi import FastAPI
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware

from backend.command_processor import process_command
from backend.storage.database import initialize_database, save_conversation,get_conversations

app = FastAPI(title="AURA AI APP")
app.add_middleware(
    CORSMiddleware,
   allow_origins=[
    "http://127.0.0.1:5500",
    "https://localhost",
],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

initialize_database()


class CommandRequest(BaseModel):
    command: str


@app.get("/")
def home():
    return {"message": "AURA AI API is running!"}


@app.post("/command")
def handle_command(request: CommandRequest):
    response = process_command(request.command)

    save_conversation(request.command, response)

    return {"response": response}

@app.get("/history")
def conversation_history():
    conversations = get_conversations()

    return {"history": conversations}