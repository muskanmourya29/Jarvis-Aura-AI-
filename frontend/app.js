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
    const unlockVoice = new SpeechSynthesisUtterance(" ");
unlockVoice.volume = 0;
window.speechSynthesis.speak(unlockVoice);
    window.speechSynthesis.cancel();
     window.speechSynthesis.resume();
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

const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;

if (SpeechRecognition) {
    const recognition = new SpeechRecognition();

    recognition.lang = "en-IN";
    recognition.continuous = false;
    recognition.interimResults = false;

    micBtn.addEventListener("click", () => {
        recognition.start();
    });

    recognition.onstart = () => {
        micBtn.textContent = "🔴";
    };

    recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;

        commandInput.value = transcript;
        sendCommand();
    };

    recognition.onend = () => {
        micBtn.textContent = "🎙️";
    };

    recognition.onerror = (event) => {
        console.error("Voice error:", event.error);
        micBtn.textContent = "🎙️";
    };

} else {
    console.log("Speech recognition is not supported.");
}

// AURA speaks its response
function speakResponse(message) {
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