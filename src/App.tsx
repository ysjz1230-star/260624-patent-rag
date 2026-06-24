import ChatWindow from "./components/ChatWindow";
import "./App.css";

function App() {
  return (
    <div className="app">
      <header className="app-header">
        <h1>🏛️ Patent Research Agent</h1>
        <span>한국 특허·상표 전문 AI 리서치</span>
      </header>
      <ChatWindow />
    </div>
  );
}

export default App;
