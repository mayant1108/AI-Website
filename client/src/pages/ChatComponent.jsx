// ChatComponent.jsx
import React, { useState } from 'react';
import axios from 'axios'; 

export default function ChatComponent() {
    const [input, setInput] = useState('');
    const [messages, setMessages] = useState([
        { sender: 'ai', text: 'Hello! Main Mayant AI hoon. Main aapki kya madad kar sakta hoon?' }
    ]);
    const [loading, setLoading] = useState(false);

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!input.trim()) return;

        const userMessage = { sender: 'user', text: input };
        setMessages((prev) => [...prev, userMessage]);
        setInput('');
        setLoading(true);

        try {
         
            const response = await axios.post('http://localhost:5000/api/chat', { message: input });
            
           
            setMessages((prev) => [...prev, { sender: 'ai', text: response.data.reply }]);
        } catch (error) {
            setMessages((prev) => [...prev, { sender: 'ai', text: 'Oops! Kuch gadbad ho gayi. Server check karein.' }]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col h-[500px] w-full max-w-lg mx-auto bg-neutral-900 border border-neutral-800 rounded-xl overflow-hidden shadow-2xl">
            {/* Header */}
            <div className="bg-purple-600 p-4 text-white font-bold text-center">
                Mayant AI Chatbot
            </div>

            {/* Chat Messages */}
            <div className="flex-1 p-4 overflow-y-auto space-y-4 custom-scrollbar">
                {messages.map((msg, index) => (
                    <div key={index} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[75%] p-3 rounded-lg text-sm ${
                            msg.sender === 'user' 
                                ? 'bg-purple-600 text-white rounded-tr-none' 
                                : 'bg-neutral-800 text-neutral-200 rounded-tl-none'
                        }`}>
                            {msg.text}
                        </div>
                    </div>
                ))}
                {loading && (
                    <div className="flex justify-start">
                        <div className="bg-neutral-800 text-neutral-400 p-3 rounded-lg text-sm rounded-tl-none animate-pulse">
                            Mayant AI soch raha hai...
                        </div>
                    </div>
                )}
            </div>

            {/* Input Form */}
            <form onSubmit={handleSendMessage} className="p-4 bg-neutral-950 border-t border-neutral-800 flex gap-2">
                <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Ask anything..."
                    className="flex-1 bg-neutral-900 border border-neutral-800 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-purple-500 text-sm"
                />
                <button 
                    type="submit" 
                    className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition"
                >
                    Send
                </button>
            </form>
        </div>
    );
}