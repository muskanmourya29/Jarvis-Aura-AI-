from datetime import datetime

def process_command(command):
    command=command.lower().strip()
    if command in ["hello", "hello aura", "hi", "hi aura", "hey aura"]:
        return "Hello! I am Aura AI.How can I help you?"
    
    elif command=="time":
        current_time=datetime.now().strftime("%I:%M %p")
        return f"The current time is {current_time}"

    elif command=="date":
        current_date=datetime.now().strftime("%d-%m-%Y")
        return f"Today's date is {current_date}"
    
    elif command=="help":
        return """
        Available AURA commands:

1. hello - Greet the user
2. time  - Show current time
3. help  - Show available commands
4. date - Show today's date
5. exit  - Close AURA
"""

    elif command=="exit":
        return "Goodbye! Aura is Shutting down."
    
    else:
        return "Sorry ,I don't understand that command."