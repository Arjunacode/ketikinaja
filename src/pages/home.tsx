import { Link } from "react-router-dom";
import "../styles/home.css";

export default function Home() {
  return (
    <main className="landing-page">
      <h1 className="site-title">Ketik Aja</h1>
      <p>
        Ketik Aja menyediakan AI Tools untuk semua orang. Ketik Aja menggunakan API dari{" "}
        <a href="https://huggingface.co" target="_blank">
          Huggingface
        </a>{" "}
        untuk pembuatan gambar dan{" "}
        <a href="https://deepinfra.com" target="_blank">
          Deepinfra
        </a>{" "}
        untuk ChatAI.
      </p>
      <p>
        Ketik Aja memungkinkan Anda memilih model AI yang ingin digunakan, sehingga Anda dapat menentukan model AI mana yang menurut Anda paling sesuai.
      </p>
      <h2>Try Now</h2>
      <div className="ai-menus">
        <Link to="/chat">Chat AI</Link>
        <Link to="/image">Image Generator</Link>
      </div>
    </main>
  );
}
