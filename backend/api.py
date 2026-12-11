from fastapi import FastAPI
from pydantic import BaseModel

from backend.command_processor import process_command
from backend.storage.database import initialize_database, save_conversation,get_conversations

app = FastAPI(title="AURA AI APP")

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