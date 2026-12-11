from fastapi import FastAPI
from pydantic import BaseModel

from backend.command_processor import process_command

app=FastAPI(title="AURA AI APP")
class CommandRequest(BaseModel):
    command:str

@app.get("/")
def home():
    return {"message": "AURA AI API is running!"}

@app.post("/command")
def handle_command(request:CommandRequest):
    response=process_command(request.command)
    return{"response":response}