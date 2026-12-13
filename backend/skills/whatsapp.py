def prepare_whatsapp_message(recipient, message):
    if not recipient or not message:
        return {
            "success": False,
            "message": "Recipient and message are required."
        }

    return {
        "success": True,
        "recipient": recipient,
        "message": message,
        "status": "pending_confirmation"
    }