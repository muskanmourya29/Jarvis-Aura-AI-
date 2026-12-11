
import sqlite3
from pathlib import Path
from datetime import datetime


# Database file location
DB_PATH = Path(__file__).resolve().parent / "aura.db"


def get_connection():
    return sqlite3.connect(DB_PATH)


def initialize_database():

    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS conversations (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_command TEXT NOT NULL,
            aura_response TEXT NOT NULL,
            created_at TEXT NOT NULL
        )
    """)

    connection.commit()
    connection.close()


def save_conversation(user_command, aura_response):

    connection = get_connection()
    cursor = connection.cursor()

    current_time = datetime.now().isoformat(timespec="seconds")

    cursor.execute("""
        INSERT INTO conversations
        (user_command, aura_response, created_at)
        VALUES (?, ?, ?)
    """, (user_command, aura_response, current_time))

    connection.commit()
    connection.close()

def get_conversations():
    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute("""
        SELECT id, user_command, aura_response, created_at
        FROM conversations
        ORDER BY id DESC
    """)

    conversations = cursor.fetchall()
    connection.close()

    return conversations 
