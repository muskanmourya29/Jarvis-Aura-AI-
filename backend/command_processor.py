def process_command(command):
    command=command.lower().strip()
    if command=="hello":
        return "Hello! I am Aura AI.How can I help you?"
    elif command=="time":
        from datetime import datetime
        current_time=datetime.now().strftime("%I:%M %p")
        return f"The current time is {current_time}"
    elif command=="exit":
        return "Goodbye! Aura is Shutting down."
    else:
        return "Sorry ,I don't understand that command."