import { registerPlugin } from "@capacitor/core";
import { SpeechRecognition } from "@capacitor-community/speech-recognition";

const Contacts = registerPlugin("Contacts");

console.log("AURA platform:", window.Capacitor.getPlatform());
console.log("Contacts plugin available:", window.Capacitor.isPluginAvailable("Contacts"));

const micBtn = document.getElementById("mic-btn");
const commandInput = document.getElementById("command-input");
const sendBtn = document.getElementById("send-btn");
const chatBox = document.getElementById("chat-box");

// Display messages in chat
function addMessage(message, className) {
    const messageDiv = document.createElement("div");

    messageDiv.classList.add("message", className);
    messageDiv.textContent = message;

    chatBox.appendChild(messageDiv);

    chatBox.scrollTop = chatBox.scrollHeight;
}

// Send command to AURA backend
async function sendCommand() {
   
    const command = commandInput.value.trim();

    if (command === "") {
        return;
    }

    addMessage("You: " + command, "user-message");

    commandInput.value = "";

    try {
        const response = await fetch("http://127.0.0.1:8000/command", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                command: command
            })
        });

        if (!response.ok) {
            throw new Error("Server error: " + response.status);
        }

        const data = await response.json();

        addMessage("AURA: " + data.response, "aura-message");
        speakResponse(data.response);

    } catch (error) {
        addMessage("AURA: Unable to connect to server.", "aura-message");
        console.error(error);
    }
}

// Send button click
sendBtn.addEventListener("click", sendCommand);

// Enter key support
commandInput.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        sendCommand();
    }
});
// Load previous conversations from database
async function loadHistory() {
    try {
        const response = await fetch("http://127.0.0.1:8000/history");

        if (!response.ok) {
            throw new Error("Unable to load history");
        }

        const data = await response.json();

        // Remove temporary welcome message
        chatBox.innerHTML = "";

        // Display old conversations in chronological order
        data.history.reverse().forEach(item => {
            addMessage("You: " + item[1], "user-message");
            addMessage("AURA: " + item[2], "aura-message");
        });

    } catch (error) {
        console.error("History error:", error);
    }
}

// Load history when webpage opens
loadHistory();

// Native Android speech recognition
micBtn.addEventListener("click", async () => {
    try {
        // Check microphone permission
        let permission = await SpeechRecognition.checkPermissions();

        if (permission.speechRecognition !== "granted") {
            permission = await SpeechRecognition.requestPermissions();

            if (permission.speechRecognition !== "granted") {
                addMessage("AURA: Microphone permission is required.", "aura-message");
                return;
            }
        }

        // Check whether speech recognition is available
        const availability = await SpeechRecognition.available();

        if (!availability.available) {
            addMessage("AURA: Speech recognition is not available.", "aura-message");
            return;
        }

        micBtn.textContent = "🔴";

        // Open Android's speech recognition dialog
        const result = await SpeechRecognition.start({
            language: "en-IN",
            maxResults: 1,
            prompt: "Speak your command",
            popup: true
        });

        const transcript = result.matches?.[0];

        if (transcript) {
            commandInput.value = transcript;
            await sendCommand();
        } else {
            addMessage("AURA: I didn't catch that. Please try again.", "aura-message");
        }

    } catch (error) {
        console.error("Speech recognition error:", error);
        addMessage("AURA: Voice recognition failed. Please try again.", "aura-message");
    } finally {
        micBtn.textContent = "🎙️";
    }
});

// AURA speaks its response
function speakResponse(message) {
    if (
    !("speechSynthesis" in window) ||
    typeof SpeechSynthesisUtterance === "undefined"
) {
    console.log("Speech output is not supported.");
    return;
}
    const speech = new SpeechSynthesisUtterance(message);

    speech.lang = "en-IN";

    speech.onstart = () => {
        console.log("VOICE STARTED");
    };

    speech.onerror = (event) => {
        console.log("VOICE ERROR:", event.error);
    };

    speech.onend = () => {
        console.log("VOICE FINISHED");
    };

    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(speech);
}